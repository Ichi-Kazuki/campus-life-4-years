import { minatoAround } from '../cast';
import type { GameEvent } from '../../types/content';
import { CERTIFICATIONS } from '../careers';
import { getCourse } from '../courses';
import { abandonTask } from '../../game/tasks';
import { addLog } from '../../game/history';
import { toeflScore } from '../../game/stats';
import { examSeason, gpa, notAbroad, taskCount } from './helpers';

function nextCert(s: Parameters<NonNullable<GameEvent['when']>>[0]) {
  return CERTIFICATIONS.find((c) => s.flags[`cert_${c.id}`] !== true);
}

export const ACADEMIC_EVENTS: GameEvent[] = [
  {
    id: 'deadline_crunch',
    title: '締切が重なった',
    category: 'academic',
    icon: 'Hourglass',
    scene: 'room',
    when: (s) => taskCount(s) >= 2,
    cooldown: 6,
    weight: (s) => 6 + taskCount(s) * 3,
    abroad: 'ok',
    text: (s) =>
      minatoAround(s)
        ? '気づけば、締切の近い課題が三つ重なっていた。カレンダーを見て血の気が引く。そこへ湊からLINE。「お前もレポート死んでる？ 俺は死んでる」'
        : '気づけば、締切の近い課題が三つ重なっていた。カレンダーを見て血の気が引く。どれから手をつけても、全部は間に合いそうにない。',
    choices: [
      {
        label: '徹夜で全部片付ける',
        risk: 'safe',
        preview: { stamina: -1, stress: 1 },
        outcomes: [{ text: '夜明けとともに最後の提出ボタンを押した。', tone: 'neutral', effects: { taskEffort: 4, stats: { stamina: -20, stress: 8 } } }],
      },
      {
        label: '教員に締切の延長をお願いする',
        risk: 'luck',
        preview: { reputation: -1 },
        outcomes: [
          { weight: (s) => s.stats.reputation + 10, text: '「今回だけですよ」 普段の真面目さが効いた。', tone: 'good', effects: { taskEffort: 2, stats: { stress: -3 } } },
          { weight: 50, text: '「締切は締切です」 にべもなく断られた。', tone: 'bad', effects: { stats: { reputation: -2, stress: 5 } } },
        ],
      },
      {
        label: 'ひとつ諦めて他に集中する',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [
          {
            text: '割り切りも大事だ。',
            tone: 'neutral',
            effects: {
              taskEffort: 2,
              stats: { stress: -4 },
              run: (s) => {
                const dropped = abandonTask(s);
                return dropped ? `${dropped}は提出しなかった。` : undefined;
              },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'oversleep',
    title: '寝坊した',
    category: 'life',
    icon: 'Clock',
    scene: 'room',
    when: (s) => s.active.length > 0,
    cooldown: 5,
    weight: (s) => (s.stats.stamina < 45 ? 14 : 5),
    abroad: 'ok',
    text: (s) =>
      minatoAround(s)
        ? 'スマホの通知音で目が覚めた。湊から「おーい、出席とってるぞ」。時計を見ると、1限開始の10分前。今日は出席が成績に響く授業だ。'
        : 'カーテンの隙間から差し込む光が、やけに明るい。時計を見ると、1限開始の10分前。今日は出席が成績に響く授業だ。',
    choices: [
      {
        label: 'タクシーで駆け込む',
        risk: 'safe',
        preview: { money: -1 },
        outcomes: [{ text: 'ギリギリ間に合った。財布が軽くなった。', tone: 'neutral', effects: { stats: { money: -2800, stress: 3 } } }],
      },
      {
        label: '諦めて二度寝する',
        risk: 'safe',
        preview: { stamina: 1 },
        outcomes: [
          {
            text: '布団の誘惑には勝てなかった。',
            tone: 'neutral',
            effects: {
              stats: { stamina: 8 },
              run: (s, rng) => {
                const target = rng.pick(s.active);
                target.held += 1;
                return `${getCourse(target.courseId).name}を1回欠席した。`;
              },
            },
          },
        ],
      },
      {
        label: '友人に代返を頼む',
        risk: 'risky',
        preview: { reputation: -1 },
        outcomes: [
          { weight: 60, text: '友人が上手くやってくれた。借りがひとつできた。', tone: 'good', effects: { stats: { stamina: 6 } } },
          { weight: 40, text: '代返がバレた。教員の名簿に赤い印がついた。', tone: 'bad', effects: { stats: { reputation: -6, stress: 6 } } },
        ],
      },
    ],
  },
  {
    id: 'research_invite',
    title: '研究室への誘い',
    category: 'academic',
    icon: 'Microscope',
    when: (s) =>
      notAbroad(s) &&
      s.time.year >= 2 &&
      s.flags.researchAssistant !== true &&
      ((s.counters.officeHours ?? 0) >= 4 || s.stats.reputation >= 55 || gpa(s) >= 3.2),
    cooldown: 20,
    weight: 12,
    text: 'オフィスアワーの帰り際、教授に呼び止められた。「君、研究に興味はない？ うちのプロジェクトで研究助手を探していてね」',
    choices: [
      {
        label: '研究助手になる',
        hint: '「研究する」が解放。院進・学会への道が開ける',
        risk: 'safe',
        preview: { research: 1, reputation: 1 },
        outcomes: [
          {
            text: '研究室の鍵を渡された。データの山と、少しのアルバイト代。',
            tone: 'good',
            effects: { flags: { researchAssistant: true }, progress: { research: 10 }, stats: { reputation: 5, money: 10000 }, log: '教授の研究助手になった' },
          },
        ],
      },
      {
        label: '今は他のことに集中したい',
        risk: 'safe',
        outcomes: [{ text: '「気が変わったらいつでも」 教授は笑ってくれた。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'ta_offer',
    title: 'TA募集',
    category: 'academic',
    icon: 'Presentation',
    when: (s) => notAbroad(s) && s.time.year >= 3 && gpa(s) >= 3.0 && s.flags.ta !== true,
    once: true,
    weight: 10,
    text: '1年生向け必修科目のティーチング・アシスタントを探しているという。時給は良いが、毎週の採点作業がある。',
    choices: [
      {
        label: '引き受ける',
        risk: 'safe',
        preview: { money: 1, reputation: 1, stamina: -1 },
        outcomes: [{ text: '後輩に「先輩」と呼ばれる日々が始まった。', tone: 'good', effects: { flags: { ta: true }, stats: { money: 40000, reputation: 6, academic: 2, stamina: -8 }, log: 'TAを務めた' } }],
      },
      {
        label: '断る',
        risk: 'safe',
        outcomes: [{ text: '自分の勉強を優先した。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'presentation',
    title: '授業での発表',
    category: 'academic',
    icon: 'Presentation',
    when: (s) => s.active.length > 0 && s.time.week >= 3,
    cooldown: 10,
    abroad: 'ok',
    text: '「来週の発表、君の担当ね」 ゼミ形式の授業で、15分の発表が回ってきた。質疑応答では、あの厳しい教授が必ず鋭い質問を投げてくるらしい。',
    choices: [
      {
        label: '入念に準備する',
        risk: 'safe',
        preview: { reputation: 1, stress: 1 },
        outcomes: [{ text: '質疑応答まで完璧にこなした。教員が「いい発表でした」と一言。', tone: 'good', effects: { stats: { reputation: 5, academic: 2, stress: 6, stamina: -6 }, understanding: 3 } }],
      },
      {
        label: 'アドリブで乗り切る',
        risk: 'risky',
        preview: { reputation: 1 },
        outcomes: [
          { weight: (s) => s.stats.social + s.stats.academic * 0.5, text: '話しながら考えが整理されていった。意外と好評。', tone: 'good', effects: { stats: { reputation: 3, social: 2 } } },
          { weight: 50, text: '質問に何も答えられず、教室が静まり返った。', tone: 'bad', effects: { stats: { reputation: -4, stress: 8, happiness: -4 } } },
        ],
      },
      {
        label: '発表担当を代わってもらう',
        risk: 'safe',
        preview: { social: -1 },
        outcomes: [{ text: '貸しをひとつ作られた。', tone: 'neutral', effects: { stats: { social: -2, reputation: -1 } } }],
      },
    ],
  },
  {
    id: 'cheating',
    title: '危ない誘い',
    category: 'academic',
    icon: 'Eye',
    when: (s) => examSeason(s) && notAbroad(s) && s.flags.cheated !== true,
    cooldown: 30,
    text: '学食の隅で、サークルの知り合いがスマホをこちらに向けた。「期末の問題、手に入ったんだけど…いる？ 誰にも言わないからさ」 画面には、見覚えのある科目名が映っている。',
    choices: [
      {
        label: 'きっぱり断る',
        risk: 'safe',
        outcomes: [{ text: 'その日の夜、少しだけ自分を誇らしく思った。', tone: 'good', effects: { stats: { happiness: 2 } } }],
      },
      {
        label: 'こっそり見てしまう',
        hint: 'バレたら終わり',
        risk: 'risky',
        preview: { reputation: -1 },
        outcomes: [
          { weight: 55, text: '問題は本物だった。罪悪感が胸の奥に残った。', tone: 'neutral', effects: { understanding: 10, stats: { stress: 6, happiness: -3 }, flags: { cheated: true } } },
          {
            weight: 45,
            text: '流出が発覚し、閲覧した学生として呼び出された。今学期の単位はすべて取り消し、と告げられた。',
            tone: 'bad',
            effects: {
              stats: { reputation: -25, stress: 25, happiness: -15 },
              flags: { cheated: true },
              log: '不正行為で今学期の単位を失った',
              run: (s) => {
                for (const a of s.active) a.understanding = 0;
                s.flags.voidTerm = true;
              },
            },
          },
        ],
      },
      {
        label: '教員に報告する',
        risk: 'luck',
        preview: { reputation: 1, social: -1 },
        outcomes: [
          { weight: 60, text: '問題は差し替えられた。誰が報告したかは伏せられている…はずだ。', tone: 'good', effects: { stats: { reputation: 6 } } },
          { weight: 40, text: '報告したのが自分だと噂になり、サークルで浮いてしまった。', tone: 'bad', effects: { stats: { reputation: 4, social: -8 } } },
        ],
      },
    ],
  },
  {
    id: 'scholarship',
    title: '給付型奨学金の募集',
    category: 'money',
    icon: 'Gift',
    when: (s) => notAbroad(s) && s.flags.scholarship !== true && s.time.year >= 2 && (gpa(s) >= 3.0 || s.stats.money < 50000),
    cooldown: 20,
    weight: 10,
    text: '返済不要の奨学金の募集が出た。月々の給付で、生活がかなり楽になる。選考は成績と面接だ。',
    choices: [
      {
        label: '申し込む',
        risk: 'luck',
        preview: { money: 1 },
        outcomes: [
          {
            weight: (s) => Math.max(5, gpa(s) * 25 - 30 + s.stats.reputation * 0.3),
            text: '採用通知が届いた。毎週の生活費の一部が支給される。',
            tone: 'good',
            effects: { flags: { scholarship: true }, stats: { happiness: 6, stress: -6 }, log: '給付型奨学金に採用された' },
          },
          { weight: 50, text: '不採用だった。倍率は10倍を超えていたらしい。', tone: 'bad', effects: { stats: { happiness: -3 } } },
        ],
      },
      {
        label: '今回は見送る',
        risk: 'safe',
        outcomes: [{ text: '書類の多さに尻込みした。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'conference_chance',
    title: '学会発表のチャンス',
    category: 'academic',
    icon: 'Presentation',
    when: (s) => notAbroad(s) && s.progress.research >= 45 && s.flags.conference !== true,
    cooldown: 12,
    weight: 14,
    text: '指導教員から「今の研究、学会の学生セッションで発表してみないか」と提案された。採択されれば履歴書に書ける実績になる。',
    choices: [
      {
        label: '挑戦する',
        risk: 'luck',
        preview: { research: 1, reputation: 1, stress: 1 },
        outcomes: [
          {
            weight: (s) => s.progress.research + s.stats.english * 0.3,
            text: '採択された。満員の会場で、震える声で最後まで発表しきった。',
            tone: 'good',
            effects: { flags: { conference: true }, progress: { research: 12 }, stats: { reputation: 10, academic: 4, career: 3, stress: 8 }, log: '学会で研究を発表した' },
          },
          { weight: 40, text: '今回は不採択。査読コメントは厳しかったが、次につながる。', tone: 'neutral', effects: { progress: { research: 5 }, stats: { stress: 5 } } },
        ],
      },
      {
        label: 'まだ準備不足だと断る',
        risk: 'safe',
        outcomes: [{ text: '「次の機会にね」と教授は言った。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'study_group',
    title: '試験前の勉強会',
    category: 'academic',
    icon: 'Library',
    when: (s) => examSeason(s) && s.active.length > 0,
    cooldown: 8,
    abroad: 'ok',
    text: '図書館のグループ学習室で、同じ授業の学生たちが勉強会を開くらしい。',
    choices: [
      {
        label: '参加する',
        risk: 'safe',
        preview: { social: 1, academic: 1 },
        outcomes: [{ text: '分からなかった箇所を教え合い、理解が一気に進んだ。', tone: 'good', effects: { understanding: 5, stats: { social: 3, stamina: -4 } } }],
      },
      {
        label: '一人で集中したい',
        risk: 'safe',
        outcomes: [{ text: '自分のペースで黙々と進めた。', tone: 'neutral', effects: { understanding: 2 } }],
      },
    ],
  },
  {
    id: 'past_exams',
    title: '過去問の噂',
    category: 'academic',
    icon: 'FileText',
    when: (s) => examSeason(s) && notAbroad(s) && s.active.length > 0,
    cooldown: 10,
    text: (s) =>
      minatoAround(s)
        ? '「なあ、あの授業の過去問、先輩たちの間で出回ってるらしいぜ」 湊が声をひそめた。「去年とほぼ同じ問題だったって噂。どうする？」'
        : '「あの授業、先輩たちの間で過去問が出回ってるらしいよ。去年とほぼ同じ問題だったって」 隣の席の学生が、声をひそめて教えてくれた。',
    choices: [
      {
        label: '先輩に頼み込む',
        risk: 'luck',
        preview: { social: 1 },
        outcomes: [
          { weight: (s) => s.stats.social + 10, text: '先輩が10年分の過去問をくれた。傾向が丸わかりだ。', tone: 'good', effects: { understanding: 6, stats: { social: 2 } } },
          { weight: 40, text: '「知り合いじゃないし…」と断られた。', tone: 'bad', effects: { stats: { stress: 3 } } },
        ],
      },
      {
        label: '自力で勝負する',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [{ text: '教科書を最初から解き直した。地力がついた気がする。', tone: 'neutral', effects: { stats: { academic: 2 }, understanding: 2 } }],
      },
    ],
  },
  {
    id: 'surprise_quiz',
    title: '抜き打ち小テスト',
    category: 'academic',
    icon: 'PenLine',
    when: (s) => s.active.length > 0 && s.time.week >= 2,
    cooldown: 8,
    abroad: 'ok',
    text: 'チャイムと同時に、教授がプリントの束を教卓に置いた。「今日は小テストをします。成績に入れますよ」 教室中から、悲鳴に近いどよめきが上がった。',
    choices: [
      {
        label: '実力で解く',
        risk: 'luck',
        outcomes: [
          {
            weight: (s) => s.active.reduce((sum, a) => sum + a.understanding, 0) / Math.max(1, s.active.length) + 10,
            text: '予習していた範囲がそのまま出た。',
            tone: 'good',
            effects: { stats: { academic: 2, happiness: 2 }, understanding: 2 },
          },
          { weight: 40, text: '半分も分からなかった。復習しなければ。', tone: 'bad', effects: { stats: { stress: 5 } } },
        ],
      },
      {
        label: '白紙で出して寝る',
        risk: 'safe',
        outcomes: [{ text: 'すがすがしいほどの白紙。', tone: 'bad', effects: { stats: { stamina: 4, reputation: -2 } } }],
      },
    ],
  },
  {
    id: 'lecture_cancel',
    title: '突然の休講',
    category: 'academic',
    icon: 'Calendar',
    scene: 'campus',
    when: (s) => s.active.length > 0,
    cooldown: 8,
    abroad: 'ok',
    text: (s) =>
      minatoAround(s)
        ? '教室の扉に貼り紙。「本日休講」。ぽっかり3時間空いた。後ろから湊が肩を組んでくる。「よっしゃ、カラオケ行こうぜ！ …いや、図書館って顔してんな」'
        : '教室の扉に貼り紙。「本日休講」。ぽっかり3時間空いた。窓の外は気持ちのいい天気だ。',
    choices: [
      {
        label: '図書館で予習する',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [{ text: '先の範囲まで読み進めた。', tone: 'good', effects: { understanding: 3, stats: { academic: 1 } } }],
      },
      {
        label: '友人とカフェへ',
        risk: 'safe',
        preview: { happiness: 1, social: 1 },
        outcomes: [{ text: '新しくできたカフェでだらだら話した。', tone: 'good', effects: { stats: { happiness: 4, social: 2, money: -1200, stress: -4 } } }],
      },
      {
        label: '家に帰って寝る',
        risk: 'safe',
        preview: { stamina: 1 },
        outcomes: [{ text: '昼寝ほど贅沢なものはない。', tone: 'neutral', effects: { stats: { stamina: 10, stress: -3 } } }],
      },
    ],
  },
  {
    id: 'toefl_exam',
    title: 'TOEFL受験',
    category: 'academic',
    icon: 'Languages',
    when: (s) => s.stats.english >= 40 && (s.counters.toeflTaken ?? 0) < 4,
    cooldown: 14,
    weight: (s) => (s.flags.abroadApplicant || s.career.path === 'gradAbroad' ? 14 : 6),
    abroad: 'ok',
    text: '来月のTOEFL iBTに空きがあるという通知が来た。受験料は約3万円。留学や外資系の選考で使えるスコアになる。',
    choices: [
      {
        label: '受験する',
        risk: 'luck',
        preview: { english: 1, money: -1 },
        outcomes: [
          {
            text: '4時間のテストを終え、ヘトヘトで会場を出た。',
            effects: {
              stats: { money: -30000, stamina: -8, english: 1 },
              counters: { toeflTaken: 1 },
              run: (s, rng) => {
                const score = Math.max(0, Math.min(120, toeflScore(s.stats.english) + Math.round(rng.normal(0, 4))));
                const best = Math.max(score, (s.flags.toeflScore as number | undefined) ?? 0);
                s.flags.toeflScore = best;
                if (score >= 100) addLog(s, `TOEFL iBTで${score}点を取った`, 'academic');
                s.progress.abroadPrep = Math.min(100, s.progress.abroadPrep + 8);
                return `スコアは${score}点。${score >= 100 ? '一流大学院の基準を超えた！' : score >= 80 ? '交換留学には十分なスコアだ。' : 'まだ伸びしろがある。'}`;
              },
            },
          },
        ],
      },
      {
        label: '今回は見送る',
        risk: 'safe',
        outcomes: [{ text: 'もう少し力をつけてからにしよう。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'cert_exam',
    title: '資格試験の日',
    category: 'academic',
    icon: 'BadgeCheck',
    when: (s) => {
      const cert = nextCert(s);
      return !!cert && s.progress.certProgress >= cert.threshold;
    },
    cooldown: 3,
    weight: 40,
    abroad: 'ok',
    text: (s) => `積み上げてきた勉強の成果を試す日が来た。今回受けるのは「${nextCert(s)?.name ?? '資格試験'}」だ。`,
    choices: [
      {
        label: '試験に臨む',
        risk: 'luck',
        preview: { skill: 1, career: 1 },
        outcomes: [
          {
            text: '試験会場の空気は張り詰めていた。',
            effects: {
              run: (s, rng) => {
                const cert = nextCert(s);
                if (!cert) return;
                const ability = s.stats[cert.stat] * 0.6 + s.progress.certProgress * 0.4;
                const passed = ability + rng.normal(0, 8) >= cert.difficulty;
                s.progress.certProgress = Math.max(0, s.progress.certProgress - (passed ? cert.threshold : cert.threshold * 0.4));
                if (passed) {
                  s.flags[`cert_${cert.id}`] = true;
                  for (const [k, v] of Object.entries(cert.reward)) {
                    const key = k as keyof typeof s.stats;
                    s.stats[key] = Math.min(100, s.stats[key] + (v ?? 0));
                  }
                  addLog(s, `${cert.name}に合格した`, 'academic');
                  return `${cert.name}、合格！ 履歴書に書ける資格が増えた。`;
                }
                return `${cert.name}は不合格だった。勉強を続ければ次こそは。`;
              },
            },
          },
        ],
      },
      {
        label: '次回に延期する',
        risk: 'safe',
        outcomes: [{ text: 'もう少し仕上げてから受けることにした。', tone: 'neutral', effects: { progress: { certProgress: -5 } } }],
      },
    ],
  },
  {
    id: 'office_hours_chat',
    title: '教授の雑談',
    category: 'academic',
    icon: 'Coffee',
    scene: 'room',
    when: (s) => notAbroad(s) && (s.counters.officeHours ?? 0) >= 2,
    cooldown: 14,
    text: '質問を持って研究室を訪ねると、教授は本の山をどけて椅子を勧め、コーヒーを淹れてくれた。一通り質問に答えたあと、ふとカップを置いた。「ところで、君は将来、何をしたいの？」',
    choices: [
      {
        label: '将来の夢を語る',
        risk: 'safe',
        preview: { career: 1, reputation: 1 },
        outcomes: [{ text: '教授は真剣に聞いてくれ、OBを紹介してくれると言った。', tone: 'good', effects: { stats: { career: 3, reputation: 3 } } }],
      },
      {
        label: '研究の話を深掘りする',
        risk: 'safe',
        preview: { research: 1, academic: 1 },
        outcomes: [{ text: '気づけば2時間。研究の面白さが少し分かった気がする。', tone: 'good', effects: { stats: { academic: 2 }, progress: { research: 4 } } }],
      },
    ],
  },
  {
    id: 'thesis_slump',
    title: '卒論が書けない',
    category: 'academic',
    icon: 'ScrollText',
    when: (s) => s.time.year === 4 && s.flags.seminar !== undefined && s.progress.thesis < 50 && s.time.term === 'fall',
    cooldown: 6,
    weight: 12,
    abroad: 'ok',
    text: '画面には書きかけの第2章。カーソルが点滅するだけで、1行も進まない夜が続いている。',
    choices: [
      {
        label: 'ゼミ仲間と執筆合宿',
        risk: 'safe',
        preview: { thesis: 1, social: 1 },
        outcomes: [{ text: '互いに監視し合いながら、一気に2万字書き進めた。', tone: 'good', effects: { progress: { thesis: 12 }, stats: { social: 3, stamina: -10 } } }],
      },
      {
        label: '一度離れて気分転換',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [{ text: '散歩の途中で、構成のアイデアが降ってきた。', tone: 'good', effects: { progress: { thesis: 4 }, stats: { stress: -8 } } }],
      },
    ],
  },
];
