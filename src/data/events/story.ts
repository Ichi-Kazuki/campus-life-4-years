import type { GameEvent } from '../../types/content';
import { BALANCE } from '../../config/balance';
import { CAREER_PATHS } from '../careers';
import {
  evaluateOffers,
  rollCivilFinal,
  rollCivilFirst,
  rollGradAbroad,
  rollGradExam,
  rollStartup,
  setCareerPath,
} from '../../game/career';
import { addLog } from '../../game/history';
import { gpa, hasCircle, notAbroad } from './helpers';

/** Fixed-date events that shape the 4-year arc. */
export const STORY_EVENTS: GameEvent[] = [
  {
    id: 'welcome_circle',
    title: '新歓の嵐',
    category: 'story',
    icon: 'PartyPopper',
    fixed: { year: 1, term: 'spring', week: 1 },
    text: 'キャンパスの並木道は、チラシを配る上級生で埋め尽くされている。「新入生？ 今日の新歓、タダでご飯食べられるよ！」 どこに顔を出してみようか。',
    choices: [
      {
        label: 'テニスサークルの新歓へ',
        hint: '大所帯で華やか。飲み会も多い',
        risk: 'safe',
        preview: { social: 1, happiness: 1, money: -1 },
        outcomes: [
          {
            text: '100人規模のサークルに入った。顔と名前を覚えるだけで春が終わりそうだ。',
            tone: 'good',
            effects: { stats: { social: 8, happiness: 5, money: -15000 }, flags: { circle: 'tennis' }, log: 'テニスサークルに入った' },
          },
        ],
      },
      {
        label: '軽音楽部の部室をのぞく',
        hint: '少人数で濃い仲間ができる',
        risk: 'safe',
        preview: { social: 1, stress: -1, money: -1 },
        outcomes: [
          {
            text: '先輩のライブに圧倒されて入部。中古のベースを買った。',
            tone: 'good',
            effects: { stats: { social: 5, happiness: 6, stress: -4, money: -30000 }, flags: { circle: 'band' }, log: '軽音楽部に入部した' },
          },
        ],
      },
      {
        label: '学術系サークルの説明会へ',
        hint: '勉強会やコンテストに出る真面目な団体',
        risk: 'safe',
        preview: { academic: 1, skill: 1, social: 1 },
        outcomes: [
          {
            text: '週1の勉強会と、秋のコンテスト出場が目標の団体に入った。先輩たちの議論のレベルが高い。',
            tone: 'good',
            effects: { stats: { social: 3, academic: 3, skill: 3, career: 2 }, flags: { circle: 'study' }, log: '学術系サークルに入った' },
          },
        ],
      },
      {
        label: 'どこにも入らない',
        hint: '時間は自由。ただし友人は自力で作ることに',
        risk: 'safe',
        preview: { social: -1 },
        outcomes: [
          {
            text: 'チラシを丁寧に断り続けた。自由な時間は手に入ったが、昼休みに一人でいることが少し増えた。',
            tone: 'neutral',
            effects: { stats: { social: -3, happiness: -2 } },
          },
        ],
      },
    ],
  },
  {
    id: 'festival',
    title: '学園祭',
    category: 'story',
    icon: 'PartyPopper',
    fixed: { term: 'fall', week: 6 },
    when: notAbroad,
    text: '年に一度の翠嶺祭。模擬店の煙と、ステージの音響がキャンパス中に響いている。',
    choices: [
      {
        label: 'サークルの模擬店を手伝う',
        hint: '一日中立ちっぱなし。打ち上げが楽しみ',
        risk: 'safe',
        preview: { social: 1, happiness: 1, stamina: -1 },
        requires: hasCircle,
        requiresText: 'サークル所属者のみ',
        outcomes: [
          {
            text: '焼きそばを400食売り切った。打ち上げで先輩が泣いていた。',
            tone: 'good',
            effects: { stats: { social: 9, happiness: 8, stamina: -14, reputation: 2 }, counters: { festival: 1 } },
          },
        ],
      },
      {
        label: '友人と模擬店を回る',
        hint: 'お祭りを純粋に楽しむ',
        risk: 'safe',
        preview: { happiness: 1, money: -1 },
        outcomes: [
          {
            text: '食べ歩いて、お化け屋敷で叫んで、後夜祭の花火を見上げた。',
            tone: 'good',
            effects: { stats: { happiness: 9, social: 4, stress: -10, money: -6000 }, counters: { festival: 1 } },
          },
        ],
      },
      {
        label: '飛び入りでステージに立つ',
        hint: '一生の思い出か、一生の黒歴史か',
        risk: 'risky',
        preview: { reputation: 1, happiness: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.social + 20,
            text: '即興の漫談がまさかの大ウケ。翌週、知らない学生に声をかけられるようになった。',
            tone: 'good',
            effects: { stats: { reputation: 8, happiness: 12, social: 8 }, counters: { festival: 1 }, log: '学園祭のステージで喝采を浴びた' },
          },
          {
            weight: 45,
            text: 'マイクの前で頭が真っ白になった。客席の沈黙が永遠に感じた。',
            tone: 'bad',
            effects: { stats: { happiness: -6, stress: 10, reputation: -2 } },
          },
        ],
      },
      {
        label: '休講日として勉強に充てる',
        hint: '静かな図書館を独り占め',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '遠くの歓声を聞きながら、溜まっていた課題を片付けた。',
            tone: 'neutral',
            effects: { stats: { academic: 3, happiness: -3 }, taskEffort: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'exchange_call',
    title: '交換留学の募集',
    category: 'story',
    icon: 'Plane',
    fixed: { year: 2, term: 'spring', week: 3 },
    text: '国際センターの掲示板に、来年度の交換留学（3年秋学期・半年間）の募集が出た。選考は英語力とGPA、そして準備の熱意で決まるらしい。',
    choices: [
      {
        label: '応募する',
        hint: '選考は6週間後。それまでに準備を進めたい',
        risk: 'luck',
        preview: { english: 1, abroadPrep: 1 },
        outcomes: [
          {
            text: '志望理由書を書き上げて提出した。「留学準備」の行動が解放された。',
            tone: 'neutral',
            effects: {
              flags: { abroadApplicant: true },
              progress: { abroadPrep: 10 },
              schedule: [{ eventId: 'exchange_result', inWeeks: 6 }],
              log: '交換留学に応募した',
            },
          },
        ],
      },
      {
        label: '今回は見送る',
        hint: '国内での4年間に集中する',
        risk: 'safe',
        outcomes: [{ text: '掲示板の前を通り過ぎた。少しだけ、遠くの空を想像した。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'exchange_result',
    title: '留学選考の結果',
    category: 'story',
    icon: 'Plane',
    chainOnly: true,
    text: '国際センターからメールが届いた。件名は「交換留学派遣者選考結果のお知らせ」。',
    choices: [
      {
        label: 'メールを開く',
        risk: 'luck',
        outcomes: [
          {
            text: '結果を確認した。',
            effects: {
              run: (s, rng) => {
                const score =
                  s.stats.english * 0.45 +
                  s.progress.abroadPrep * 0.25 +
                  (gpa(s) / 4) * 100 * 0.2 +
                  (s.player.departmentId === 'intl' ? 8 : 0) +
                  rng.normal(0, 6);
                if (score >= 48) {
                  s.flags.abroadTerm = 5; // 3年秋学期
                  s.ceremonies.push({ kind: 'abroad', title: '交換留学 決定', subtitle: '3年秋学期・提携校へ派遣' });
                  addLog(s, '交換留学の派遣が決まった', 'milestone');
                  return '派遣決定。3年秋学期は海外の提携校で学ぶことになる。費用の一部は奨学金で賄われる。';
                }
                s.flags.abroadApplicant = false;
                addLog(s, '交換留学の選考に落ちた', 'event');
                return '不合格だった。英語力か準備が、あと一歩足りなかった。';
              },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'seminar_selection',
    title: 'ゼミ選考',
    category: 'story',
    icon: 'Users',
    fixed: { year: 2, term: 'fall', week: 4 },
    text: '3年から所属するゼミを決める時期が来た。ゼミは卒論まで2年間を共にする場所だ。説明会を回って、候補は3つに絞った。',
    choices: [
      {
        label: '人気の厳しいゼミに挑戦',
        hint: '倍率3倍。GPAと評判で選考される。就活でも強い',
        risk: 'risky',
        preview: { career: 1, research: 1, stress: 1 },
        outcomes: [
          {
            weight: (s) => gpa(s) * 22 + s.stats.reputation * 0.6,
            text: '面接を突破した。毎週の発表は厳しいが、OBのネットワークは学内随一だ。',
            tone: 'good',
            effects: { flags: { seminar: 'hard' }, stats: { reputation: 4, career: 4, stress: 6 }, log: '人気ゼミの選考を突破した' },
          },
          {
            weight: 55,
            text: '選考に落ちた。二次募集で、まだ枠の残っていたゼミに滑り込んだ。',
            tone: 'bad',
            effects: { flags: { seminar: 'easy' }, stats: { happiness: -5, stress: 4 } },
          },
        ],
      },
      {
        label: '研究重視のゼミを選ぶ',
        hint: '少人数で教授との距離が近い。院進・学会向き',
        risk: 'safe',
        preview: { research: 1, academic: 1 },
        outcomes: [
          {
            text: '教授は「研究は楽しいよ」と笑った。ゼミ生は5人。濃い2年間になりそうだ。',
            tone: 'good',
            effects: { flags: { seminar: 'research' }, progress: { research: 8 }, stats: { academic: 2 }, log: '研究重視のゼミに入った' },
          },
        ],
      },
      {
        label: '自由な雰囲気のゼミを選ぶ',
        hint: '課題は少なめ。自分の時間を確保できる',
        risk: 'safe',
        preview: { happiness: 1, stress: -1 },
        outcomes: [
          {
            text: '「好きなテーマでいいよ」が口癖の教授。ゼミ合宿は温泉らしい。',
            tone: 'neutral',
            effects: { flags: { seminar: 'easy' }, stats: { happiness: 3 } },
          },
        ],
      },
    ],
  },
  {
    id: 'career_survey',
    title: '進路希望調査',
    category: 'story',
    icon: 'Compass',
    fixed: { year: 3, term: 'spring', week: 1 },
    text: 'キャリアセンターから進路希望調査が届いた。周りでは早くもインターンや院試の話が飛び交っている。この選択で、これから解放される行動が変わる。（あとからキャリア画面で変更もできる）',
    choices: CAREER_PATHS.filter((p) => p.id !== 'gradAbroad').map((p) => ({
      label: p.name,
      hint: p.focus.slice(0, 3).join('・'),
      risk: 'safe' as const,
      outcomes: [
        {
          text:
            p.id === 'grad'
              ? '大学院進学を目指すことにした。英語力に自信があるなら、キャリア画面から海外大学院に切り替えることもできる。'
              : `「${p.name}」を第一志望として提出した。`,
          tone: 'neutral' as const,
          effects: {
            run: (s) => {
              setCareerPath(s, p.id);
              addLog(s, `進路を「${p.name}」に決めた`, 'career');
            },
          },
        },
      ],
    })),
  },
  {
    id: 'job_info_session',
    title: '合同企業説明会',
    category: 'career',
    icon: 'Building2',
    fixed: { year: 3, term: 'fall', week: 2 },
    when: (s) => s.career.path === 'job' && notAbroad(s),
    text: '幕張の巨大な会場に、数百社のブースが並ぶ。リクルートスーツの波に、自分も飲み込まれていく。',
    choices: [
      {
        label: '大手のブースを回る',
        hint: '業界の全体像をつかむ',
        risk: 'safe',
        preview: { jobHunt: 1, career: 1 },
        outcomes: [{ text: '有名企業の話を一通り聞いた。どこも同じに見えるのが逆に不安だ。', tone: 'neutral', effects: { progress: { jobHunt: 8 }, stats: { career: 2, stamina: -6 } } }],
      },
      {
        label: '気になる中小・ベンチャーを深掘り',
        hint: '人事と直接話せるチャンス',
        risk: 'luck',
        preview: { jobHunt: 1, social: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.social,
            text: '人事部長と話し込み、名刺をもらった。「ぜひ選考に来てください」',
            tone: 'good',
            effects: { progress: { jobHunt: 12 }, stats: { career: 3 }, run: (s) => void (s.career.interviewBonus += 2) },
          },
          { weight: 40, text: '緊張でうまく質問できなかった。それでも雰囲気はつかめた。', tone: 'neutral', effects: { progress: { jobHunt: 6 } } },
        ],
      },
      {
        label: '今日は行かない',
        risk: 'safe',
        outcomes: [{ text: '会場の写真がSNSに次々上がる。少し焦る。', tone: 'bad', effects: { stats: { stress: 4 } } }],
      },
    ],
  },
  {
    id: 'interview1',
    title: '一次面接',
    category: 'career',
    icon: 'MessageCircle',
    fixed: { year: 4, term: 'spring', week: 2 },
    when: (s) => s.career.path === 'job',
    text: '「学生時代に力を入れたことを教えてください」 面接官がペンを構える。何を話そう。',
    choices: [
      {
        label: 'サークル幹部としての経験',
        risk: 'safe',
        requires: (s) => s.flags.circleLeader === true,
        requiresText: 'サークル幹部の経験が必要',
        outcomes: [{ text: '組織をまとめた苦労話に、面接官が何度も頷いた。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 4) } }],
      },
      {
        label: '留学での挑戦',
        risk: 'safe',
        requires: (s) => s.flags.exchangeDone === true || s.flags.shortAbroad === true,
        requiresText: '留学経験が必要',
        outcomes: [{ text: '異文化の中で成果を出した話は、具体的で説得力があった。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 4) } }],
      },
      {
        label: 'インターンでの成果',
        risk: 'safe',
        requires: (s) => (s.counters.internships ?? 0) > 0,
        requiresText: 'インターン経験が必要',
        outcomes: [{ text: '「うちの社員みたいな話し方をするね」と笑われた。好感触だ。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 5) } }],
      },
      {
        label: 'アルバイトや学業の話',
        risk: 'luck',
        outcomes: [
          {
            weight: (s) => s.progress.jobHunt,
            text: '何度も練習した話を、自分の言葉で語れた。',
            tone: 'good',
            effects: { run: (s) => void (s.career.interviewBonus += 2) },
          },
          { weight: 40, text: '「他の学生と何が違うの？」と突っ込まれ、言葉に詰まった。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 2), stats: { stress: 5 } } },
        ],
      },
    ],
  },
  {
    id: 'interview2',
    title: 'グループディスカッション',
    category: 'career',
    icon: 'Users',
    fixed: { year: 4, term: 'spring', week: 4 },
    when: (s) => s.career.path === 'job',
    text: '6人1組、テーマは「地方の商店街を活性化する施策」。制限時間は30分。開始の合図と同時に、誰かが口を開こうとしている。',
    choices: [
      {
        label: '司会を買って出る',
        hint: '目立てるが、まとめきれないと逆効果',
        risk: 'risky',
        preview: { social: 1 },
        outcomes: [
          { weight: (s) => s.stats.social + s.stats.career * 0.5, text: '議論を整理し、時間内に結論までまとめ上げた。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 4) } },
          { weight: 45, text: '議論が発散し、最後は時間切れ。面接官の表情は読めなかった。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 3), stats: { stress: 6 } } },
        ],
      },
      {
        label: '書記で議論を支える',
        hint: '堅実だが、印象には残りにくい',
        risk: 'safe',
        outcomes: [{ text: 'ホワイトボードを丁寧にまとめた。可もなく不可もなく。', tone: 'neutral', effects: { run: (s) => void (s.career.interviewBonus += 1) } }],
      },
      {
        label: 'データに基づく鋭い提案をする',
        hint: '学力と分析力の見せどころ',
        risk: 'luck',
        preview: { academic: 1 },
        outcomes: [
          { weight: (s) => s.stats.academic + s.stats.skill * 0.4, text: '人口動態から逆算した提案に、他の学生も乗ってきた。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 3) } },
          { weight: 40, text: '数字にこだわりすぎて、議論の流れから浮いてしまった。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 1) } },
        ],
      },
    ],
  },
  {
    id: 'interview_final',
    title: '最終面接',
    category: 'career',
    icon: 'Handshake',
    fixed: { year: 4, term: 'spring', week: 6 },
    when: (s) => s.career.path === 'job',
    text: '役員室の革張りの椅子。「最後に、なぜ当社なのか教えてください」 ここが正念場だ。',
    choices: [
      {
        label: '準備した志望動機を熱く語る',
        risk: 'luck',
        preview: { career: 1 },
        outcomes: [
          { weight: (s) => s.progress.jobHunt + s.stats.career * 0.5, text: '企業研究の深さに、役員が身を乗り出した。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 4) } },
          { weight: 35, text: '用意した言葉が上滑りしているのが自分でも分かった。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 2) } },
        ],
      },
      {
        label: '迷いも含めて正直に話す',
        hint: '誠実さが刺さるかどうかは相手次第',
        risk: 'risky',
        outcomes: [
          { weight: 50, text: '「正直でいいね。一緒に悩もう」 役員が笑った。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 5) } },
          { weight: 50, text: '「覚悟が足りないのでは」と言われてしまった。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 4), stats: { stress: 8 } } },
        ],
      },
      {
        label: '逆質問で事業への理解を示す',
        risk: 'luck',
        preview: { academic: 1 },
        outcomes: [
          { weight: (s) => s.stats.academic + s.progress.jobHunt * 0.5, text: '中期経営計画を踏まえた質問に、面接官の目の色が変わった。', tone: 'good', effects: { run: (s) => void (s.career.interviewBonus += 3) } },
          { weight: 30, text: '質問がHPに書いてある内容だった。気まずい沈黙。', tone: 'bad', effects: { run: (s) => void (s.career.interviewBonus -= 2) } },
        ],
      },
    ],
  },
  {
    id: 'job_offers',
    title: '選考結果の通知',
    category: 'career',
    icon: 'Handshake',
    fixed: { year: 4, term: 'spring', week: 7 },
    when: (s) => s.career.path === 'job',
    text: '本選考の結果が、メールと電話で次々と届き始めた。スマホを握る手が汗ばむ。',
    choices: [
      {
        label: '結果を確認する',
        risk: 'luck',
        outcomes: [{ text: '一通ずつ、メールを開いていった。', effects: { run: (s, rng) => evaluateOffers(s, rng, 1) } }],
      },
    ],
  },
  {
    id: 'autumn_hiring',
    title: '秋採用',
    category: 'career',
    icon: 'Leaf',
    fixed: { year: 4, term: 'fall', week: 3 },
    when: (s) => s.career.path === 'job' && s.career.accepted === null && s.career.offers.length === 0,
    text: 'まだ内定はない。だが、通年採用や秋採用を行う企業はまだある。キャリアセンターの職員は「ここからが本番だよ」と言った。',
    choices: [
      {
        label: 'もう一度挑戦する',
        hint: '優良企業とスタートアップに一斉エントリー',
        risk: 'luck',
        preview: { jobHunt: 1, stress: 1 },
        outcomes: [{ text: '面接を何社も受けた。', effects: { stats: { stress: 8 }, run: (s, rng) => evaluateOffers(s, rng, 2) } }],
      },
      {
        label: '就職以外の道を考える',
        risk: 'safe',
        outcomes: [
          {
            text: 'スーツをクローゼットにしまった。焦らず、自分のペースで考えることにした。',
            tone: 'neutral',
            effects: { stats: { stress: -10 }, run: (s) => setCareerPath(s, 'undecided') },
          },
        ],
      },
    ],
  },
  {
    id: 'grad_info',
    title: '大学院説明会',
    category: 'career',
    icon: 'GraduationCap',
    fixed: { year: 3, term: 'spring', week: 6 },
    when: (s) => notAbroad(s) && (s.career.path === 'grad' || s.career.path === 'gradAbroad' || s.stats.academic >= 50),
    text: '研究科の説明会。院生が自分の研究を楽しそうに語っている。入試は4年の夏、専門科目と英語、そして研究計画書だ。',
    choices: [
      {
        label: '参加して院生に話を聞く',
        risk: 'safe',
        preview: { gradPrep: 1, research: 1 },
        outcomes: [{ text: '過去問の傾向と、研究室の雰囲気を教えてもらった。', tone: 'good', effects: { progress: { gradPrep: 10, research: 3 }, flags: { gradInterest: true } } }],
      },
      {
        label: '今はまだいい',
        risk: 'safe',
        outcomes: [{ text: '説明会の教室の前を素通りした。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'grad_result',
    title: '院試の合格発表',
    category: 'career',
    icon: 'GraduationCap',
    fixed: { year: 4, term: 'fall', week: 1 },
    when: (s) => s.career.path === 'grad' && s.career.gradResult === null,
    text: '夏に受けた院試の合格発表の日。研究科棟の掲示板の前に、人だかりができている。',
    choices: [
      {
        label: '自分の番号を探す',
        risk: 'luck',
        outcomes: [{ text: '番号を、上から順に目で追った。', effects: { run: (s, rng) => rollGradExam(s, rng) } }],
      },
    ],
  },
  {
    id: 'civil_first',
    title: '公務員試験・一次',
    category: 'career',
    icon: 'Landmark',
    fixed: { year: 4, term: 'spring', week: 8 },
    when: (s) => s.career.path === 'civil',
    text: '朝9時、試験会場。教養と専門、合わせて5時間の長丁場だ。',
    choices: [
      {
        label: '試験に臨む',
        risk: 'luck',
        outcomes: [{ text: '最後の問題まで解ききった。', effects: { stats: { stamina: -10 }, run: (s, rng) => rollCivilFirst(s, rng) } }],
      },
    ],
  },
  {
    id: 'civil_final',
    title: '公務員試験・最終合格発表',
    category: 'career',
    icon: 'Landmark',
    fixed: { year: 4, term: 'fall', week: 1 },
    when: (s) => s.career.path === 'civil' && s.career.civilFirst === 'pass' && s.career.civilResult === null,
    text: '夏の面接から1か月。最終合格者の発表日が来た。',
    choices: [
      {
        label: '発表を確認する',
        risk: 'luck',
        outcomes: [{ text: 'サイトを更新した。', effects: { run: (s, rng) => rollCivilFinal(s, rng) } }],
      },
    ],
  },
  {
    id: 'abroad_grad_apply',
    title: '海外大学院への出願',
    category: 'career',
    icon: 'Earth',
    fixed: { year: 4, term: 'fall', week: 2 },
    when: (s) => s.career.path === 'gradAbroad',
    text: 'Statement of Purpose（志望動機書）の締切が迫っている。何を軸に書こうか。',
    choices: [
      {
        label: '研究への熱意を軸に書く',
        risk: 'luck',
        preview: { research: 1 },
        outcomes: [
          { weight: (s) => s.progress.research + 20, text: '自分の研究の問いを、明確な言葉にできた。', tone: 'good', effects: { stats: { english: 2 }, progress: { abroadPrep: 10 } } },
          { weight: 40, text: '抽象的な文章になってしまった。', tone: 'bad', effects: { progress: { abroadPrep: 3 } } },
        ],
      },
      {
        label: '教授に推薦状を頼み込む',
        risk: 'luck',
        preview: { reputation: 1 },
        outcomes: [
          { weight: (s) => s.stats.reputation, text: '「君のためなら」と、教授は力強い推薦状を書いてくれた。', tone: 'good', effects: { flags: { recommendation: true } } },
          { weight: 35, text: '「忙しくてね」 推薦状は無難な内容にとどまった。', tone: 'neutral' },
        ],
      },
      {
        label: '留学経験を前面に出す',
        risk: 'safe',
        requires: (s) => s.flags.exchangeDone === true,
        requiresText: '交換留学の経験が必要',
        outcomes: [{ text: '現地で得た問題意識を書いた。説得力のあるエッセイになった。', tone: 'good', effects: { progress: { abroadPrep: 15 } } }],
      },
    ],
  },
  {
    id: 'abroad_grad_result',
    title: '海外大学院の合否',
    category: 'career',
    icon: 'Earth',
    fixed: { year: 4, term: 'fall', week: 8 },
    when: (s) => s.career.path === 'gradAbroad' && s.career.gradAbroadResult === null,
    text: '深夜2時。出願先からメールが届いた通知が光る。',
    choices: [
      {
        label: 'メールを開く',
        risk: 'luck',
        outcomes: [{ text: '深呼吸して、タップした。', effects: { run: (s, rng) => rollGradAbroad(s, rng) } }],
      },
    ],
  },
  {
    id: 'pitch',
    title: 'ピッチコンテスト',
    category: 'career',
    icon: 'Rocket',
    fixed: { year: 4, term: 'fall', week: 5 },
    when: (s) => s.career.path === 'startup',
    text: '投資家が並ぶ審査席。持ち時間は5分。ここで出資を得られるかが、起業の分かれ目だ。',
    choices: [
      {
        label: 'プロダクトのデモで勝負',
        risk: 'luck',
        preview: { skill: 1 },
        outcomes: [
          { weight: (s) => s.stats.skill, text: 'デモは完璧に動いた。', tone: 'good', effects: { run: (s, rng) => { s.flags.pitchBonus = 6; return rollStartup(s, rng); } } },
          { weight: 30, text: 'デモの途中でアプリが落ちた。', tone: 'bad', effects: { run: (s, rng) => { s.flags.pitchBonus = -6; return rollStartup(s, rng); } } },
        ],
      },
      {
        label: '共同創業者と二人で登壇',
        risk: 'luck',
        preview: { social: 1 },
        outcomes: [
          { weight: (s) => s.stats.social, text: '息の合った掛け合いに会場が沸いた。', tone: 'good', effects: { run: (s, rng) => { s.flags.pitchBonus = 5; return rollStartup(s, rng); } } },
          { weight: 30, text: '話す順番を間違え、ちぐはぐな発表になった。', tone: 'bad', effects: { run: (s, rng) => { s.flags.pitchBonus = -4; return rollStartup(s, rng); } } },
        ],
      },
      {
        label: '堅実な事業計画を示す',
        risk: 'safe',
        preview: { career: 1 },
        outcomes: [{ text: '数字で語る計画に、審査員は静かに頷いた。', tone: 'neutral', effects: { run: (s, rng) => { s.flags.pitchBonus = 2; return rollStartup(s, rng); } } }],
      },
    ],
  },
  {
    id: 'thesis_theme',
    title: '卒論のテーマ決め',
    category: 'academic',
    icon: 'ScrollText',
    fixed: { year: 4, term: 'spring', week: 2 },
    when: (s) => s.flags.seminar !== undefined,
    text: '指導教員との面談。「卒論、何をやりたい？」 ノートには候補が3つ書いてある。',
    choices: [
      {
        label: '誰もやっていない挑戦的なテーマ',
        hint: '研究経験は大きく伸びるが、書き上げるのは大変',
        risk: 'risky',
        preview: { research: 1, stress: 1 },
        outcomes: [{ text: '「面白いね、でも大変だよ」 教授の目が輝いた。', tone: 'good', effects: { progress: { research: 10, thesis: -5 }, flags: { thesisAmbitious: true }, stats: { stress: 6 } } }],
      },
      {
        label: '先行研究の多い手堅いテーマ',
        hint: '確実に書き上げられる',
        risk: 'safe',
        preview: { thesis: 1 },
        outcomes: [{ text: '参考文献には困らなそうだ。', tone: 'neutral', effects: { progress: { thesis: 10 } } }],
      },
      {
        label: '就活やバイトの経験から考える',
        hint: '自分ごとのテーマ',
        risk: 'safe',
        preview: { thesis: 1, career: 1 },
        outcomes: [{ text: '身近な問いを研究にする。書く動機には困らない。', tone: 'good', effects: { progress: { thesis: 6 }, stats: { career: 2 } } }],
      },
    ],
  },
  {
    id: 'thesis_midterm',
    title: '卒論中間発表',
    category: 'academic',
    icon: 'Presentation',
    fixed: { year: 4, term: 'fall', week: 4 },
    when: (s) => s.flags.seminar !== undefined,
    text: 'ゼミの中間発表まであと3日。スライドはまだ半分しかできていない。',
    choices: [
      {
        label: '徹夜で仕上げる',
        risk: 'safe',
        preview: { thesis: 1, stamina: -1 },
        outcomes: [{ text: '朝日とともに完成した。発表は好評だった。', tone: 'good', effects: { progress: { thesis: 14 }, stats: { stamina: -18, stress: 8, reputation: 2 } } }],
      },
      {
        label: '指導教員に相談する',
        risk: 'safe',
        preview: { thesis: 1, reputation: 1 },
        outcomes: [{ text: '論点を整理してもらい、方向性が見えた。', tone: 'good', effects: { progress: { thesis: 10 }, stats: { reputation: 2 } } }],
      },
      {
        label: 'ありのままを発表する',
        risk: 'luck',
        outcomes: [
          { weight: (s) => s.progress.thesis, text: '進捗は少ないが、問いの立て方を褒められた。', tone: 'good', effects: { progress: { thesis: 6 } } },
          { weight: 50, text: '「このままだと卒業できないよ」 厳しい指摘を受けた。', tone: 'bad', effects: { stats: { stress: 12, happiness: -5 } } },
        ],
      },
    ],
  },
  {
    id: 'academic_warning',
    title: '成績不振の呼び出し',
    category: 'academic',
    icon: 'TriangleAlert',
    chainOnly: true,
    text: `学務課から呼び出しを受けた。修得単位が大幅に不足しており、このままでは4年での卒業は難しいという。卒業には${BALANCE.credits.graduation}単位が必要だ。`,
    choices: [
      {
        label: '履修計画を立て直す',
        risk: 'safe',
        preview: { stress: 1, academic: 1 },
        outcomes: [{ text: '残りの学期で取るべき科目を書き出した。やるしかない。', tone: 'neutral', effects: { stats: { stress: 8, academic: 2 }, flags: { warned: true } } }],
      },
      {
        label: 'なんとかなると思う',
        risk: 'risky',
        outcomes: [{ text: '職員のため息が聞こえた気がした。', tone: 'bad', effects: { stats: { reputation: -3 }, flags: { warned: true } } }],
      },
    ],
  },
];
