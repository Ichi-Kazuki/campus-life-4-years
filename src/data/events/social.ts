import { minatoAround } from '../cast';
import type { GameEvent } from '../../types/content';
import { addLog } from '../../game/history';
import { CIRCLE_LABEL, hasCircle, notAbroad, PARTNER_NAMES } from './helpers';

export const SOCIAL_EVENTS: GameEvent[] = [
  {
    id: 'drink_invite',
    title: '今夜、飲みに行かない？',
    category: 'social',
    icon: 'Users',
    when: notAbroad,
    cooldown: 6,
    weight: (s) => 8 + s.stats.social / 10,
    text: '授業終わり、同じ学科の友人からLINE。「今日、駅前で飲もうよ。○○たちも来るって」',
    choices: [
      {
        label: '最後まで付き合う',
        hint: '盛り上がるが、翌日に響くかも',
        risk: 'luck',
        preview: { social: 1, money: -1, stamina: -1 },
        outcomes: [
          { weight: 60, text: '終電を逃して朝まで語り明かした。この夜のことはたぶん一生忘れない。', tone: 'good', effects: { stats: { social: 7, happiness: 6, stress: -8, money: -5000, stamina: -12 } } },
          { weight: 40, text: '盛り上がりすぎて二日酔い。数日は思うように動けない。', tone: 'bad', effects: { stats: { social: 6, happiness: 3, money: -6000, stamina: -15 }, apModifier: -1 } },
        ],
      },
      {
        label: '一次会だけ参加する',
        risk: 'safe',
        preview: { social: 1, money: -1 },
        outcomes: [{ text: 'ほどよく話して、終電前に帰った。大人の立ち回りだ。', tone: 'good', effects: { stats: { social: 4, happiness: 3, money: -3000, stress: -4 } } }],
      },
      {
        label: '今日はやめておく',
        risk: 'safe',
        preview: { social: -1 },
        outcomes: [{ text: '「また誘うね」と返ってきた。グループLINEの写真が少し羨ましい。', tone: 'neutral', effects: { stats: { social: -1.5 } } }],
      },
    ],
  },
  {
    id: 'friend_trouble',
    title: '友人の悩み相談',
    category: 'social',
    icon: 'MessageCircle',
    when: (s) => notAbroad(s) && s.stats.social >= 25,
    cooldown: 12,
    text: '仲の良い友人から深夜に電話。「ちょっと話を聞いてほしくて…」 声が沈んでいる。',
    choices: [
      {
        label: '朝まで付き合う',
        risk: 'safe',
        preview: { social: 1, stamina: -1 },
        outcomes: [{ text: '泣きながら話す友人の声を、ずっと聞いていた。「ありがとう、本当に」', tone: 'good', effects: { stats: { social: 8, happiness: 3, stamina: -14 } } }],
      },
      {
        label: '話を聞いて、早めに切り上げる',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [{ text: '「明日またゆっくり話そう」 友人の声が少し軽くなった。', tone: 'neutral', effects: { stats: { social: 3, stamina: -4 } } }],
      },
      {
        label: '今は余裕がないと伝える',
        risk: 'risky',
        preview: { social: -1 },
        outcomes: [
          { weight: 60, text: '「そっか、ごめんね」 その後しばらく、連絡が途絶えた。', tone: 'bad', effects: { stats: { social: -6, happiness: -3 } } },
          { weight: 40, text: '友人は事情を分かってくれた。正直に言ってよかった。', tone: 'neutral', effects: { stats: { social: -1 } } },
        ],
      },
    ],
  },
  {
    id: 'free_rider',
    title: 'グループワークの不協和音',
    category: 'academic',
    icon: 'Users',
    when: (s) => notAbroad(s) && s.active.length > 0,
    cooldown: 14,
    text: 'グループ発表まであと一週間。共有フォルダを開くと、自分の担当以外は真っ白のままだ。4人のグループLINEは、2人分の「既読」がつかないまま止まっている。',
    choices: [
      {
        label: '自分が全部やる',
        risk: 'safe',
        preview: { academic: 1, stress: 1 },
        outcomes: [{ text: '徹夜で資料を仕上げた。発表は好評だったが、心はすり減った。', tone: 'neutral', effects: { stats: { stress: 10, stamina: -10, academic: 2, reputation: 2 }, understanding: 3 } }],
      },
      {
        label: '本人たちに直接言う',
        risk: 'luck',
        preview: { social: 1 },
        outcomes: [
          { weight: (s) => s.stats.social + 20, text: '「ごめん、実はバイトが…」 話してみたら分担が決まった。', tone: 'good', effects: { stats: { social: 3, stress: -2 } } },
          { weight: 40, text: '空気が凍った。発表は乗り切ったが、気まずさが残った。', tone: 'bad', effects: { stats: { social: -4, stress: 6 } } },
        ],
      },
      {
        label: '教員に相談する',
        risk: 'safe',
        preview: { reputation: 1, social: -1 },
        outcomes: [{ text: '貢献度を個別に評価してもらえることになった。', tone: 'neutral', effects: { stats: { reputation: 3, social: -2 } } }],
      },
    ],
  },
  {
    id: 'lend_notes',
    title: 'ノート貸して！',
    category: 'social',
    icon: 'NotebookPen',
    when: (s) => notAbroad(s) && s.time.week >= 6 && s.active.length > 0,
    cooldown: 10,
    text: '試験二週間前の廊下。ほとんど授業で見かけなかった同じ学科の学生が、両手を合わせて頭を下げてきた。「一生のお願い！ ノート、写させてくれない？ 学食おごるから！」',
    choices: [
      {
        label: '快く貸す',
        risk: 'luck',
        preview: { social: 1 },
        outcomes: [
          { weight: 70, text: '「命の恩人！」 学食をおごってもらった。', tone: 'good', effects: { stats: { social: 5, money: 600 } } },
          { weight: 30, text: 'ノートのコピーが学科中に出回っていた。苦労して取ったノートなのに。', tone: 'bad', effects: { stats: { social: 3, happiness: -4 } } },
        ],
      },
      {
        label: '一緒に勉強しようと誘う',
        risk: 'safe',
        preview: { social: 1, academic: 1 },
        outcomes: [{ text: '教えることで自分の理解も深まった。', tone: 'good', effects: { stats: { social: 4, academic: 1.5 }, understanding: 2 } }],
      },
      {
        label: '断る',
        risk: 'safe',
        preview: { social: -1 },
        outcomes: [{ text: '「…そっか」 少し気まずいが、筋は通した。', tone: 'neutral', effects: { stats: { social: -2 } } }],
      },
    ],
  },
  {
    id: 'circle_leader',
    title: '幹部の打診',
    category: 'social',
    icon: 'Megaphone',
    when: (s) => hasCircle(s) && notAbroad(s) && s.time.year === 2 && s.stats.social >= 35 && s.flags.circleLeader !== true,
    once: true,
    weight: 14,
    text: (s) =>
      `${CIRCLE_LABEL[s.flags.circle as string] ?? 'サークル'}の引退する先輩に呼び出された。「次の代の代表、やってくれないかな」`,
    choices: [
      {
        label: '引き受ける',
        hint: '忙しくなるが、就活で語れる経験になる',
        risk: 'safe',
        preview: { reputation: 1, career: 1, stress: 1 },
        outcomes: [
          {
            text: '代表に就任した。メンバー50人の顔と、予算表が頭から離れない日々が始まる。',
            tone: 'good',
            effects: { flags: { circleLeader: true }, stats: { reputation: 6, career: 5, social: 5, stress: 8 }, log: 'サークルの代表に就任した' },
          },
        ],
      },
      {
        label: '断る',
        risk: 'safe',
        outcomes: [{ text: '「そっか、無理言ってごめんね」 自分の時間は守れた。', tone: 'neutral', effects: { stats: { social: -2 } } }],
      },
    ],
  },
  {
    id: 'circle_drama',
    title: 'サークルの内紛',
    category: 'social',
    icon: 'CloudRain',
    when: (s) => hasCircle(s) && notAbroad(s),
    cooldown: 20,
    text: 'サークルの空気がおかしい。先輩同士の恋愛がこじれて、メンバーが二つに割れてしまったらしい。部室に入ると、両方のグループから同時に「ちょっといい？」と声をかけられた。',
    choices: [
      {
        label: '間に入って仲裁する',
        risk: 'luck',
        preview: { social: 1, reputation: 1 },
        outcomes: [
          { weight: (s) => s.stats.social, text: '両方の話を聞いて、飲み会の場を設けた。なんとか元の空気が戻った。', tone: 'good', effects: { stats: { social: 6, reputation: 5, stress: 5 } } },
          { weight: 40, text: '仲裁のつもりが、両方から「どっちの味方なの」と言われてしまった。', tone: 'bad', effects: { stats: { social: -5, stress: 10 } } },
        ],
      },
      {
        label: 'しばらく距離を置く',
        risk: 'safe',
        outcomes: [{ text: '部室に足が向かなくなった。嵐が過ぎるのを待とう。', tone: 'neutral', effects: { stats: { social: -2, stress: -2 } } }],
      },
      {
        label: 'この機会に退部する',
        risk: 'safe',
        preview: { social: -1 },
        outcomes: [
          {
            text: '退部届を出した。時間はできたが、居場所がひとつ減った。',
            tone: 'neutral',
            effects: { clearFlags: ['circle', 'circleLeader'], stats: { social: -8, stress: -6 }, log: 'サークルを辞めた' },
          },
        ],
      },
    ],
  },
  {
    id: 'birthday',
    title: 'サプライズ',
    category: 'social',
    icon: 'Cake',
    when: (s) => notAbroad(s) && s.stats.social >= 45,
    cooldown: 30,
    text: (s) =>
      minatoAround(s)
        ? '誕生日の夜。「ちょっと店まで来てくんない？」と湊に呼び出された。ドアを開けた瞬間、クラッカーが一斉に鳴った。奥で湊が、ケーキを持ってにやにやしている。'
        : '誕生日の夜。「ちょっと店まで来て」と友人に呼び出された。ドアを開けた瞬間、クラッカーが一斉に鳴り、見慣れた顔が並んでいた。',
    choices: [
      {
        label: '素直に喜ぶ',
        risk: 'safe',
        preview: { happiness: 1, social: 1 },
        outcomes: [{ text: '寄せ書きのメッセージを、帰り道に何度も読み返した。', tone: 'good', effects: { stats: { happiness: 12, social: 5, stress: -10 } } }],
      },
      {
        label: '照れ隠しにふざける',
        risk: 'luck',
        outcomes: [
          { weight: 70, text: '場は大爆笑。最高の誕生日になった。', tone: 'good', effects: { stats: { happiness: 10, social: 6 } } },
          { weight: 30, text: 'ふざけすぎてケーキが床に落ちた。それも含めていい思い出だ。', tone: 'neutral', effects: { stats: { happiness: 6, social: 3 } } },
        ],
      },
    ],
  },
  {
    id: 'sns_buzz',
    title: '投稿がバズった',
    category: 'social',
    icon: 'Smartphone',
    scene: 'room',
    cooldown: 25,
    abroad: 'ok',
    text: '寝る前に何気なく投稿した、夕暮れのキャンパスの写真と短い文章。朝起きると通知が止まらない。いいねは3万を超え、知らない人から「わかる」「泣いた」とコメントが届いている。',
    choices: [
      {
        label: 'この勢いで発信を続ける',
        hint: 'フォロワーは増えるが、炎上の危険もある',
        risk: 'risky',
        preview: { career: 1, social: 1 },
        outcomes: [
          { weight: 55, text: 'フォロワーが一気に増え、企業からPRの依頼まで来た。', tone: 'good', effects: { stats: { career: 4, social: 4, money: 20000, happiness: 5 }, flags: { influencer: true } } },
          { weight: 45, text: '軽い一言が切り取られて炎上。しばらくスマホを見られなかった。', tone: 'bad', effects: { stats: { stress: 15, happiness: -8, reputation: -4 } } },
        ],
      },
      {
        label: '静かに通知をオフにする',
        risk: 'safe',
        outcomes: [{ text: '数日で騒ぎは収まった。ちょっとした勲章として胸にしまう。', tone: 'neutral', effects: { stats: { happiness: 3 } } }],
      },
    ],
  },
  {
    id: 'rival',
    title: 'ライバル出現',
    category: 'academic',
    icon: 'Target',
    when: (s) => notAbroad(s) && s.active.length > 0,
    once: true,
    text: 'いつも最前列でノートを取り、小テストは毎回満点の学生がいる。授業が終わると、その人が振り返って話しかけてきた。「君、この前の発表よかったね。どうやって調べたの？」 目は笑っているが、どこか探るような視線だ。',
    choices: [
      {
        label: '一緒に勉強会をしようと誘う',
        risk: 'safe',
        preview: { academic: 1, social: 1 },
        outcomes: [{ text: '週1の勉強会が始まった。刺激的な友人ができた。', tone: 'good', effects: { stats: { academic: 3, social: 4 }, understanding: 4, flags: { studyBuddy: true } } }],
      },
      {
        label: '密かに闘志を燃やす',
        risk: 'safe',
        preview: { academic: 1, stress: 1 },
        outcomes: [{ text: '負けたくない。その気持ちが机に向かう力になった。', tone: 'neutral', effects: { stats: { academic: 4, stress: 5 }, understanding: 3 } }],
      },
      {
        label: '気にしない',
        risk: 'safe',
        outcomes: [{ text: '人は人、自分は自分。', tone: 'neutral', effects: { stats: { stress: -2 } } }],
      },
    ],
  },
  {
    id: 'hometown',
    title: '地元からの連絡',
    category: 'social',
    icon: 'Train',
    scene: 'station',
    when: notAbroad,
    cooldown: 25,
    text: '高校の同級生グループのLINEが、久しぶりに動いた。「今度の連休、みんなで集まろうよ！ 先生も来るって」 写真の中の制服姿が、ずいぶん昔のことに思える。',
    choices: [
      {
        label: '帰省して会う',
        risk: 'safe',
        preview: { happiness: 1, money: -1 },
        outcomes: [{ text: '変わらない友人たちと、変わらない話で笑った。', tone: 'good', effects: { stats: { happiness: 9, stress: -12, money: -18000, stamina: -4 } } }],
      },
      {
        label: 'ビデオ通話で参加する',
        risk: 'safe',
        outcomes: [{ text: '画面越しでも、懐かしい声は元気をくれた。', tone: 'good', effects: { stats: { happiness: 4, stress: -4 } } }],
      },
    ],
  },
  {
    id: 'volunteer_invite',
    title: '国際ボランティアの誘い',
    category: 'social',
    icon: 'Sprout',
    when: (s) => notAbroad(s) && s.flags.circle !== 'volunteer',
    once: true,
    text: '留学生支援のボランティア団体から勧誘を受けた。「日本語の会話練習の相手をしてほしいんです。週1回だけでも」',
    choices: [
      {
        label: '参加する',
        hint: '英語と人脈が広がる',
        risk: 'safe',
        preview: { english: 1, reputation: 1 },
        outcomes: [
          {
            text: '留学生の友人ができた。互いの言語を教え合う時間が楽しい。',
            tone: 'good',
            effects: { stats: { english: 4, reputation: 3, social: 4 }, flags: { volunteerClub: true }, log: '国際ボランティアに参加した' },
          },
        ],
      },
      {
        label: '断る',
        risk: 'safe',
        outcomes: [{ text: 'パンフレットだけ受け取った。', tone: 'neutral' }],
      },
    ],
  },

  // ───────── 恋愛 ─────────
  {
    id: 'crush_meet',
    title: '気になる人',
    category: 'romance',
    icon: 'Heart',
    when: (s) => notAbroad(s) && s.romance.status !== 'crush' && s.romance.status !== 'dating' && s.time.year <= 3,
    cooldown: 16,
    weight: 9,
    text: '同じ授業でよく隣の席になる人がいる。今日、落としたペンを拾ってくれて、目が合った。',
    choices: [
      {
        label: '思い切って話しかける',
        risk: 'luck',
        preview: { affection: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.social + 30,
            text: '授業の感想から話が弾み、連絡先を交換した。「気になる人と話す」が解放された。',
            tone: 'good',
            effects: {
              run: (s, rng) => {
                s.romance.status = 'crush';
                s.romance.partner = rng.pick(PARTNER_NAMES);
                s.progress.affection = 15;
                return `相手の名前は${s.romance.partner}。`;
              },
            },
          },
          { weight: 30, text: '緊張して天気の話しかできなかった。次こそは。', tone: 'neutral', effects: { stats: { stress: 2 } } },
        ],
      },
      {
        label: '遠くから見ているだけ',
        risk: 'safe',
        outcomes: [{ text: 'それだけで、退屈な授業が少し楽しみになった。', tone: 'neutral', effects: { stats: { happiness: 2 } } }],
      },
      {
        label: '今は恋愛より自分のこと',
        risk: 'safe',
        outcomes: [{ text: '目の前のことに集中しよう。', tone: 'neutral', effects: { stats: { stress: -1 } } }],
      },
    ],
  },
  {
    id: 'confession',
    title: '告白のタイミング',
    category: 'romance',
    icon: 'Heart',
    when: (s) => notAbroad(s) && s.romance.status === 'crush' && s.progress.affection >= 40,
    cooldown: 4,
    weight: (s) => 6 + s.progress.affection / 5,
    text: (s) => `${s.romance.partner}と二人で歩く帰り道。夕焼けがきれいで、会話が途切れた。言うなら、今かもしれない。`,
    choices: [
      {
        label: '気持ちを伝える',
        risk: 'risky',
        preview: { happiness: 1 },
        outcomes: [
          {
            weight: (s) => s.progress.affection + s.stats.social * 0.3,
            text: '「…私も、ずっとそう思ってた」 世界が少しだけ明るくなった。',
            tone: 'good',
            effects: {
              stats: { happiness: 18, stress: -10 },
              flags: { everDated: true },
              run: (s) => {
                s.romance.status = 'dating';
                s.romance.weeksSinceDate = 0;
                addLog(s, `${s.romance.partner}と付き合い始めた`, 'romance');
              },
            },
          },
          {
            weight: 45,
            text: '「ごめん、友達でいたい」 帰り道がやけに長く感じた。',
            tone: 'bad',
            effects: {
              stats: { happiness: -14, stress: 10 },
              run: (s) => {
                s.romance.status = 'none';
                s.progress.affection = 0;
              },
            },
          },
        ],
      },
      {
        label: 'まだ早い気がする',
        risk: 'safe',
        outcomes: [{ text: '「また明日」と手を振った。この距離感も悪くない。', tone: 'neutral', effects: { progress: { affection: 3 } } }],
      },
    ],
  },
  {
    id: 'anniversary',
    title: '記念日',
    category: 'romance',
    icon: 'Gift',
    when: (s) => s.romance.status === 'dating' && notAbroad(s),
    cooldown: 18,
    text: (s) => `${s.romance.partner}と付き合って、もうすぐ記念日だ。どう過ごそう。`,
    choices: [
      {
        label: '少し背伸びしたディナー',
        risk: 'safe',
        preview: { happiness: 1, money: -1 },
        outcomes: [{ text: '夜景の見えるレストラン。会計の数字は見なかったことにした。', tone: 'good', effects: { stats: { happiness: 12, money: -18000 }, progress: { affection: 15 } } }],
      },
      {
        label: '手作りのプレゼント',
        risk: 'luck',
        preview: { affection: 1, stamina: -1 },
        outcomes: [
          { weight: 70, text: '不格好なアルバムを、相手は泣きながら抱きしめた。', tone: 'good', effects: { stats: { happiness: 10, stamina: -8 }, progress: { affection: 20 } } },
          { weight: 30, text: '徹夜で作ったが、渡すタイミングを逃してしまった。', tone: 'neutral', effects: { stats: { stamina: -8 }, progress: { affection: 5 } } },
        ],
      },
      {
        label: '忙しくて忘れていた',
        risk: 'risky',
        preview: { affection: -1 },
        outcomes: [{ text: '「…今日、何の日か覚えてる？」 冷たい沈黙が流れた。', tone: 'bad', effects: { stats: { happiness: -8, stress: 8 }, progress: { affection: -25 } } }],
      },
    ],
  },
  {
    id: 'surechigai',
    title: 'すれ違い',
    category: 'romance',
    icon: 'CloudRain',
    when: (s) => s.romance.status === 'dating' && (s.progress.affection < 45 || s.stats.stress > 70),
    cooldown: 8,
    weight: 12,
    abroad: 'ok',
    text: (s) => `最近、${s.romance.partner}からの返信が短い。「忙しいのは分かるけど、私のこと後回しにしてない？」`,
    choices: [
      {
        label: '時間を作って向き合う',
        risk: 'safe',
        preview: { affection: 1 },
        outcomes: [{ text: '久しぶりにゆっくり話した。やっぱりこの人が大切だ。', tone: 'good', effects: { progress: { affection: 20 }, apModifier: -1, stats: { happiness: 4 } } }],
      },
      {
        label: '今は余裕がないと伝える',
        risk: 'risky',
        outcomes: [
          { weight: 50, text: '「分かった、待ってる」 その言葉に救われた。', tone: 'neutral', effects: { progress: { affection: 2 } } },
          { weight: 50, text: '電話は無言で切れた。', tone: 'bad', effects: { progress: { affection: -20 }, stats: { stress: 8 } } },
        ],
      },
      {
        label: '別れを切り出す',
        risk: 'safe',
        outcomes: [
          {
            text: '涙は出なかった。ただ、部屋が少し広く感じた。',
            tone: 'bad',
            effects: {
              stats: { happiness: -12, stress: -5 },
              run: (s) => {
                addLog(s, `${s.romance.partner}と別れた`, 'romance');
                s.romance.status = 'ex';
                s.progress.affection = 0;
              },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'breakup',
    title: '別れ',
    category: 'romance',
    icon: 'CloudRain',
    chainOnly: true,
    abroad: 'ok',
    text: (s) => `「もう、終わりにしよう」 ${s.romance.partner}からのメッセージは短かった。会わない日々が、ふたりの距離を広げすぎていた。`,
    choices: [
      {
        label: '受け入れる',
        risk: 'safe',
        outcomes: [
          {
            text: '既読をつけたまま、しばらく画面を見つめていた。',
            tone: 'bad',
            effects: {
              stats: { happiness: -15, stress: 8 },
              run: (s) => {
                addLog(s, `${s.romance.partner}と別れた`, 'romance');
                s.romance.status = 'ex';
                s.progress.affection = 0;
              },
            },
          },
        ],
      },
    ],
  },
];
