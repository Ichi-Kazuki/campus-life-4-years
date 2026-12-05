import { minatoAround } from '../cast';
import type { GameEvent } from '../../types/content';
import { addLog } from '../../game/history';
import { gpa, notAbroad } from './helpers';

export const CAREER_RANDOM_EVENTS: GameEvent[] = [
  {
    id: 'intern_recruit',
    title: '長期インターン募集',
    category: 'career',
    icon: 'Briefcase',
    when: (s) => notAbroad(s) && s.time.year >= 2 && s.time.year <= 3 && s.flags.longIntern !== true,
    cooldown: 12,
    weight: 10,
    text: '就活サイトに長期インターンの募集が並んでいる。週1〜2日から参加でき、給料も出るらしい。',
    choices: [
      {
        label: '大手企業の選抜型に応募',
        hint: '倍率は高いが、経歴として強い',
        risk: 'risky',
        preview: { career: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.career + s.stats.skill * 0.5 + gpa(s) * 8,
            text: '3回の面接を突破した。「長期インターン」が解放された。',
            tone: 'good',
            effects: { flags: { longIntern: true }, counters: { internships: 1 }, stats: { career: 5 }, log: '大手企業の長期インターンに合格した' },
          },
          { weight: 70, text: '書類で落ちた。まずは実績を作らないと。', tone: 'bad', effects: { stats: { stress: 4 } } },
        ],
      },
      {
        label: 'ベンチャー企業に応募',
        hint: '裁量が大きい。スキルを見られる',
        risk: 'luck',
        preview: { skill: 1, career: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.skill + s.stats.career * 0.4 + 20,
            text: '社長面接で意気投合した。来週から出社だ。「長期インターン」が解放された。',
            tone: 'good',
            effects: { flags: { longIntern: true }, counters: { internships: 1 }, stats: { career: 3, skill: 2 }, log: 'ベンチャー企業で長期インターンを始めた' },
          },
          { weight: 40, text: '「もう少しスキルをつけてから来てね」と言われた。', tone: 'bad', effects: { stats: { stress: 3 } } },
        ],
      },
      {
        label: '今は見送る',
        risk: 'safe',
        outcomes: [{ text: 'ブックマークだけしておいた。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'ob_visit',
    title: 'OB訪問',
    category: 'career',
    icon: 'Coffee',
    when: (s) => notAbroad(s) && s.time.year >= 3 && s.career.path === 'job',
    cooldown: 8,
    weight: 10,
    text: 'ゼミの先輩が、志望業界で働くOBを紹介してくれるという。',
    choices: [
      {
        label: '話を聞きに行く',
        risk: 'safe',
        preview: { jobHunt: 1, career: 1 },
        outcomes: [{ text: '業界のリアルと、選考で見られるポイントを教えてもらった。', tone: 'good', effects: { progress: { jobHunt: 10 }, stats: { career: 3, social: 2, money: -1500 } } }],
      },
      {
        label: '気後れして断る',
        risk: 'safe',
        outcomes: [{ text: 'せっかくの機会だったのに。', tone: 'neutral', effects: { stats: { stress: 2 } } }],
      },
    ],
  },
  {
    id: 'biz_contest',
    title: 'ビジネスコンテスト',
    category: 'career',
    icon: 'Lightbulb',
    when: (s) => notAbroad(s) && s.time.year <= 3 && s.flags.startupIdea !== true,
    cooldown: 20,
    text: '学生向けビジネスコンテストの告知を見つけた。優勝チームには事業化の支援がつくらしい。',
    choices: [
      {
        label: '友人とチームを組んで出場',
        risk: 'luck',
        preview: { skill: 1, career: 1 },
        outcomes: [
          {
            weight: (s) => s.stats.skill + s.stats.career + 10,
            text: '準優勝！ 審査員に「本気でやるなら相談に乗る」と言われた。「起業準備」が解放された。',
            tone: 'good',
            effects: { flags: { startupIdea: true }, stats: { career: 5, skill: 3, reputation: 4 }, progress: { startupPrep: 10 }, log: 'ビジネスコンテストで準優勝した' },
          },
          {
            weight: 60,
            text: '予選落ちだった。でも、ビジネスを考える面白さに目覚めた。',
            tone: 'neutral',
            effects: { stats: { career: 2, skill: 1 }, progress: { startupPrep: 4 } },
          },
        ],
      },
      {
        label: '見学だけする',
        risk: 'safe',
        outcomes: [{ text: '同世代の熱量に圧倒された。', tone: 'neutral', effects: { stats: { career: 1 } } }],
      },
    ],
  },
  {
    id: 'hackathon',
    title: '週末ハッカソン',
    category: 'career',
    icon: 'Cpu',
    when: (s) => notAbroad(s) && s.stats.skill >= 30,
    cooldown: 16,
    text: '48時間でプロダクトを作るハッカソンの参加者募集。スポンサー企業の人事も見に来るらしい。',
    choices: [
      {
        label: '参加する',
        risk: 'luck',
        preview: { skill: 1, stamina: -1 },
        outcomes: [
          {
            weight: (s) => s.stats.skill,
            text: '徹夜で作ったアプリが企業賞を受賞。スポンサーから声がかかった。',
            tone: 'good',
            effects: { stats: { skill: 5, career: 4, stamina: -15, reputation: 3 }, flags: { startupIdea: true }, log: 'ハッカソンで企業賞を取った' },
          },
          { weight: 40, text: '完成はしなかったが、チームの仲間と打ち解けた。', tone: 'neutral', effects: { stats: { skill: 3, social: 3, stamina: -15 } } },
        ],
      },
      {
        label: '今回はパス',
        risk: 'safe',
        outcomes: [{ text: '週末はゆっくり休んだ。', tone: 'neutral', effects: { stats: { stamina: 5 } } }],
      },
    ],
  },
  {
    id: 'civil_course',
    title: '公務員講座の案内',
    category: 'career',
    icon: 'Landmark',
    when: (s) => notAbroad(s) && s.time.year >= 2 && s.flags.civilCourse !== true,
    once: true,
    weight: (s) => (s.player.departmentId === 'law' ? 12 : 5),
    text: '学内で開講される公務員試験対策講座の案内が届いた。受講料は8万円。早めに始めるほど有利だという。',
    choices: [
      {
        label: '申し込む',
        hint: '「公務員試験勉強」が解放される',
        risk: 'safe',
        preview: { civilPrep: 1, money: -1 },
        outcomes: [{ text: '分厚いテキストが7冊届いた。', tone: 'neutral', effects: { flags: { civilCourse: true }, stats: { money: -80000 }, progress: { civilPrep: 10 } } }],
      },
      {
        label: '見送る',
        risk: 'safe',
        outcomes: [{ text: 'パンフレットを机の引き出しにしまった。', tone: 'neutral' }],
      },
    ],
  },
];

export const MONEY_EVENTS: GameEvent[] = [
  {
    id: 'shift_request',
    title: 'シフトの穴埋め',
    category: 'money',
    icon: 'Store',
    when: (s) => notAbroad(s) && (s.counters.job ?? 0) >= 3,
    cooldown: 5,
    text: 'バイト先の店長から電話。「今週末、急に人が足りなくて…入れないかな？」',
    choices: [
      {
        label: '引き受ける',
        risk: 'safe',
        preview: { money: 1, stamina: -1 },
        outcomes: [{ text: '店長に感謝された。時給にも色がついた。', tone: 'good', effects: { stats: { money: 14000, stamina: -10, career: 1 }, counters: { job: 2 }, run: (s) => void (s.totalEarned += 14000) } }],
      },
      {
        label: '断る',
        risk: 'safe',
        outcomes: [{ text: '「そっか、大丈夫！」 少し罪悪感。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'phone_broken',
    title: 'スマホが壊れた',
    category: 'money',
    icon: 'Smartphone',
    scene: 'station',
    cooldown: 40,
    abroad: 'ok',
    text: '駅の階段で、手からスマホが滑り落ちた。拾い上げると、画面には蜘蛛の巣のようなひび。指でなぞっても反応しない。今日は大事な連絡が来るかもしれないのに。',
    choices: [
      {
        label: '最新機種に買い替える',
        risk: 'safe',
        preview: { money: -1, happiness: 1 },
        outcomes: [{ text: 'カメラの性能に感動した。財布には大打撃。', tone: 'neutral', effects: { stats: { money: -95000, happiness: 5 } } }],
      },
      {
        label: '修理に出す',
        risk: 'safe',
        preview: { money: -1 },
        outcomes: [{ text: '3日間スマホなしの生活。意外と悪くなかった。', tone: 'neutral', effects: { stats: { money: -24000, stress: 3 } } }],
      },
      {
        label: 'ひび割れのまま使う',
        risk: 'safe',
        preview: { happiness: -1 },
        outcomes: [{ text: '指を切りそうになりながら使い続けている。', tone: 'bad', effects: { stats: { happiness: -4, stress: 3 } } }],
      },
    ],
  },
  {
    id: 'care_package',
    title: '実家からの荷物',
    category: 'money',
    icon: 'Gift',
    scene: 'room',
    cooldown: 20,
    weight: (s) => (s.stats.money < 60000 ? 12 : 5),
    text: 'アパートの前に、見慣れた字の段ボールが届いていた。お米、レトルトカレー、好物のお菓子。底には封筒が一つ。「ちゃんと食べてる？ 無理しないでね」という手紙と、一万円札が入っていた。',
    choices: [
      {
        label: 'お礼の電話をかける',
        risk: 'safe',
        preview: { happiness: 1, money: 1 },
        outcomes: [{ text: '「ちゃんと食べてる？」 母の声を聞いて、少し泣きそうになった。', tone: 'good', effects: { stats: { money: 25000, happiness: 8, stress: -6 } } }],
      },
      {
        label: 'LINEで済ませる',
        risk: 'safe',
        preview: { money: 1 },
        outcomes: [{ text: 'スタンプひとつで済ませた。', tone: 'neutral', effects: { stats: { money: 25000, happiness: 2 } } }],
      },
    ],
  },
  {
    id: 'mlm',
    title: 'うまい話',
    category: 'money',
    icon: 'TriangleAlert',
    when: notAbroad,
    once: true,
    text: '久しぶりに連絡をくれた高校の同級生と、駅前のカフェで会った。近況報告もそこそこに、相手はタブレットを取り出した。「月10万の不労所得、興味ない？ 最初に30万払えば、あとは紹介するだけでいいんだよ」',
    choices: [
      {
        label: 'きっぱり断って帰る',
        risk: 'safe',
        outcomes: [{ text: '店を出て、すぐに連絡先をブロックした。', tone: 'good', effects: { stats: { stress: 2 } } }],
      },
      {
        label: '話だけ最後まで聞く',
        risk: 'luck',
        outcomes: [
          { weight: 70, text: '3時間拘束された。何も得るものはなかった。', tone: 'bad', effects: { stats: { stamina: -6, stress: 6 } } },
          { weight: 30, text: '反論を続けていたら、相手が諦めて帰っていった。', tone: 'neutral', effects: { stats: { stress: 3 } } },
        ],
      },
      {
        label: '思い切って始めてみる',
        risk: 'risky',
        preview: { money: -1 },
        outcomes: [
          { weight: 85, text: '30万円は戻ってこなかった。友人も何人か離れていった。', tone: 'bad', effects: { stats: { money: -300000, social: -10, happiness: -12 }, log: '怪しいビジネスで30万円を失った' } },
          { weight: 15, text: '運よく途中で抜けられ、半額だけ取り戻した。', tone: 'bad', effects: { stats: { money: -150000, stress: 10 } } },
        ],
      },
    ],
  },
  {
    id: 'broke',
    title: '金欠',
    category: 'money',
    icon: 'Wallet',
    chainOnly: true,
    abroad: 'ok',
    text: '口座の残高がマイナスになった。今月の家賃とスマホ代の引き落としが迫っている。',
    choices: [
      {
        label: '親に頭を下げる',
        risk: 'safe',
        preview: { money: 1, happiness: -1 },
        outcomes: [{ text: '「ちゃんと考えて使いなさい」 振り込まれたお金が重い。', tone: 'neutral', effects: { stats: { money: 80000, happiness: -6, stress: 4 }, counters: { parentHelp: 1 } } }],
      },
      {
        label: '単発バイトで乗り切る',
        risk: 'safe',
        preview: { money: 1, stamina: -1 },
        outcomes: [{ text: '倉庫の仕分けで3日間働いた。', tone: 'neutral', effects: { stats: { money: 40000, stamina: -18, stress: 6 }, run: (s) => void (s.totalEarned += 40000) } }],
      },
      {
        label: 'もやし生活で耐える',
        risk: 'safe',
        preview: { stamina: -1 },
        outcomes: [{ text: '1日の食費は200円。体重が2kg落ちた。', tone: 'bad', effects: { stats: { money: 15000, stamina: -12, happiness: -6 } } }],
      },
    ],
  },
  {
    id: 'lottery',
    title: '福引き',
    category: 'money',
    icon: 'Gift',
    scene: 'city',
    cooldown: 50,
    when: notAbroad,
    text: '商店街で買い物をしたら、福引き券を一枚もらった。特賞は温泉旅行。ガラガラの前には小さな行列ができている。',
    choices: [
      {
        label: '回してみる',
        risk: 'luck',
        outcomes: [
          { weight: 10, text: '金色の玉！ 旅行券5万円分が当たった。', tone: 'good', effects: { stats: { money: 50000, happiness: 10 } } },
          { weight: 30, text: '商品券3000円。地味に嬉しい。', tone: 'good', effects: { stats: { money: 3000, happiness: 2 } } },
          { weight: 60, text: 'ポケットティッシュだった。', tone: 'neutral' },
        ],
      },
      {
        label: '友人にあげる',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [{ text: '友人はティッシュを当てて笑っていた。', tone: 'good', effects: { stats: { social: 2 } } }],
      },
    ],
  },
];

export const LIFE_EVENTS: GameEvent[] = [
  {
    id: 'sick',
    title: '体調不良',
    category: 'health',
    icon: 'Thermometer',
    scene: 'room',
    cooldown: 8,
    weight: (s) => (s.stats.stamina < 35 ? 18 : 0) + (s.stats.stress > 70 ? 10 : 0) + 1,
    abroad: 'ok',
    text: (s) =>
      minatoAround(s)
        ? '朝起きると、喉が焼けるように痛い。体温計は38.4度。授業を休むとLINEすると、湊からすぐ返事が来た。「マジか。ポカリとゼリー、ドアにかけとく」'
        : '朝起きると、喉が焼けるように痛い。体温計は38.4度。今日は休めない授業があるのに、体が言うことを聞かない。',
    choices: [
      {
        label: '大人しく寝込む',
        risk: 'safe',
        preview: { stamina: 1 },
        outcomes: [{ text: '丸2日寝込んだ。しばらく思うように動けない。', tone: 'neutral', effects: { stats: { stamina: 25, stress: -5 }, apModifier: -2 } }],
      },
      {
        label: '病院で薬をもらう',
        risk: 'safe',
        preview: { money: -1, stamina: 1 },
        outcomes: [{ text: '薬が効いて、1日で熱が下がった。', tone: 'good', effects: { stats: { money: -4000, stamina: 15 }, apModifier: -1 } }],
      },
      {
        label: '無理して大学へ',
        risk: 'risky',
        outcomes: [
          { weight: 40, text: 'なんとか乗り切れた。若さの勝利。', tone: 'neutral', effects: { stats: { stamina: -5 } } },
          { weight: 60, text: '悪化して寝込んだ。結局、1週間を棒に振った。', tone: 'bad', effects: { stats: { stamina: -10, stress: 10 }, apModifier: -3 } },
        ],
      },
    ],
  },
  {
    id: 'collapse',
    title: '限界',
    category: 'health',
    icon: 'HeartPulse',
    chainOnly: true,
    abroad: 'ok',
    text: '駅のホームで視界が暗くなった。気がつくと、救護室のベッドの上にいた。医師は「過労です。しばらく休んでください」と言った。',
    choices: [
      {
        label: '言われた通り休む',
        risk: 'safe',
        outcomes: [{ text: '1週間、何もせずに過ごした。体が悲鳴を上げていたことに気づいた。', tone: 'neutral', effects: { stats: { stamina: 50, stress: -15 }, apModifier: -3, log: '過労で倒れた' } }],
      },
    ],
  },
  {
    id: 'burnout',
    title: '燃え尽き',
    category: 'health',
    icon: 'Flame',
    chainOnly: true,
    abroad: 'ok',
    text: '朝、ベッドから起き上がれない。何をしても楽しくない。スマホの通知を見るだけで胸が苦しくなる。',
    choices: [
      {
        label: '学生相談室に行く',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [{ text: 'カウンセラーは静かに話を聞いてくれた。「頑張りすぎですよ」', tone: 'good', effects: { stats: { stress: -40, happiness: 8 }, apModifier: -1 } }],
      },
      {
        label: '1週間すべてを休む',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [{ text: '授業もバイトも休んで、海を見に行った。', tone: 'neutral', effects: { stats: { stress: -35, happiness: 5, stamina: 20 }, apModifier: -3 } }],
      },
    ],
  },
  {
    id: 'crisis',
    title: '心が折れそうだ',
    category: 'health',
    icon: 'CloudRain',
    chainOnly: true,
    abroad: 'ok',
    text: '何のために大学に通っているのか、分からなくなった。退学届の書き方を、気づけば検索していた。',
    choices: [
      {
        label: '信頼できる人に打ち明ける',
        risk: 'safe',
        outcomes: [{ text: '言葉にしたら、少しだけ楽になった。まだ、もう少しだけ頑張れる。', tone: 'good', effects: { stats: { stress: -35, happiness: 15, social: 3 } } }],
      },
      {
        label: '大学を辞める',
        hint: 'ゲームが終了し、エンディングへ進みます',
        risk: 'risky',
        outcomes: [
          {
            text: '退学届を提出した。窓口の職員は、何も言わずに受理印を押した。',
            tone: 'bad',
            effects: { flags: { dropout: true }, run: (s) => addLog(s, '大学を中退した', 'milestone') },
          },
        ],
      },
    ],
  },
  {
    id: 'homesick',
    title: 'ホームシック',
    category: 'life',
    icon: 'Moon',
    scene: 'room',
    when: (s) => s.time.year === 1,
    once: true,
    abroad: 'ok',
    text: 'バイトから帰って電気をつけると、部屋がやけに静かだった。コンビニの袋を置いたまま、しばらく座り込む。ふと、実家の台所から漂ってきた夕飯の匂いを思い出した。',
    choices: [
      {
        label: '家族に電話する',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [{ text: '他愛もない話で1時間。電話を切ったら、少し元気が出た。', tone: 'good', effects: { stats: { happiness: 6, stress: -6 } } }],
      },
      {
        label: '週末に帰省する',
        risk: 'safe',
        preview: { money: -1, happiness: 1 },
        outcomes: [{ text: '実家のベッドで泥のように眠った。', tone: 'good', effects: { stats: { happiness: 8, stamina: 15, money: -15000, stress: -10 } } }],
      },
      {
        label: '寂しさを紛らわせに外へ',
        risk: 'luck',
        outcomes: [
          { weight: 50, text: '近所の定食屋の店主と仲良くなった。', tone: 'good', effects: { stats: { happiness: 5, social: 2 } } },
          { weight: 50, text: '街の明るさが、かえって寂しさを際立たせた。', tone: 'bad', effects: { stats: { happiness: -2 } } },
        ],
      },
    ],
  },
  {
    id: 'typhoon',
    title: '台風で全学休講',
    category: 'life',
    icon: 'CloudRain',
    scene: 'room',
    when: (s) => s.time.term === 'fall' && s.time.week <= 4 && notAbroad(s),
    cooldown: 30,
    text: (s) =>
      minatoAround(s)
        ? '大型台風の接近で、大学から全学休講のメール。窓がガタガタ鳴っている。湊からLINE。「停電したら俺の部屋来いよ。カップ麺は大量にある」'
        : '大型台風の接近で、大学から全学休講のメールが届いた。窓がガタガタ鳴り、外は真っ白な雨のカーテンだ。',
    choices: [
      {
        label: '部屋で課題を片付ける',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [{ text: '雨音をBGMに、驚くほど集中できた。', tone: 'good', effects: { taskEffort: 2, understanding: 2 } }],
      },
      {
        label: 'ゲームと映画三昧',
        risk: 'safe',
        preview: { happiness: 1, stress: -1 },
        outcomes: [{ text: '罪悪感ゼロの休日。台風に感謝した。', tone: 'good', effects: { stats: { happiness: 6, stress: -10 } } }],
      },
    ],
  },
  {
    id: 'cooking',
    title: '自炊デビュー',
    category: 'life',
    icon: 'Utensils',
    scene: 'room',
    when: notAbroad,
    once: true,
    text: '月末、通帳アプリを開いて固まった。コンビニ弁当と外食の出費が、思った以上に家計を圧迫している。冷蔵庫には、飲みかけの麦茶しかない。',
    choices: [
      {
        label: '自炊を始める',
        hint: '毎週の生活費が少し下がる',
        risk: 'luck',
        preview: { money: 1 },
        outcomes: [
          { weight: 70, text: '最初の肉じゃがは塩辛かったが、だんだん上達してきた。', tone: 'good', effects: { flags: { cooking: true }, stats: { happiness: 3 } } },
          { weight: 30, text: '鍋を焦がしてボヤ騒ぎ。管理人さんに怒られた。', tone: 'bad', effects: { flags: { cooking: true }, stats: { stress: 5, money: -5000 } } },
        ],
      },
      {
        label: '外食派を貫く',
        risk: 'safe',
        outcomes: [{ text: '時間はお金で買うものだ。', tone: 'neutral' }],
      },
    ],
  },
  {
    id: 'gym_start',
    title: '運動不足',
    category: 'health',
    icon: 'Footprints',
    scene: 'campus',
    when: (s) => (s.counters.gym ?? 0) < 3 && s.stats.stamina < 60,
    once: true,
    abroad: 'ok',
    text: '駅の階段を駆け上がっただけで、息が切れた。家に帰って健康診断の結果を開くと、「運動習慣をつけましょう」の文字に赤い丸がついていた。',
    choices: [
      {
        label: '大学のジムに登録する',
        risk: 'safe',
        preview: { stamina: 1 },
        outcomes: [{ text: '学生は無料で使えるらしい。今まで知らなかった。', tone: 'good', effects: { stats: { stamina: 10, stress: -5, happiness: 2 } } }],
      },
      {
        label: '見なかったことにする',
        risk: 'safe',
        outcomes: [{ text: 'エスカレーターを使うことにした。', tone: 'neutral' }],
      },
    ],
  },

  // ───────── 留学中のみ ─────────
  {
    id: 'abroad_culture',
    title: 'カルチャーショック',
    category: 'life',
    icon: 'Earth',
    abroad: 'only',
    once: true,
    text: '授業中、学生たちが次々と教授に反論する。日本の教室では考えられない光景に、手を挙げられずにいる。',
    choices: [
      {
        label: '思い切って発言する',
        risk: 'luck',
        preview: { english: 1 },
        outcomes: [
          { weight: (s) => s.stats.english, text: 'たどたどしい英語だったが、教授が「Great point」と頷いた。', tone: 'good', effects: { stats: { english: 5, happiness: 6, reputation: 3 } } },
          { weight: 40, text: '言いたいことが伝わらず、笑われた気がした。', tone: 'bad', effects: { stats: { english: 2, stress: 8 } } },
        ],
      },
      {
        label: '日本人留学生と行動する',
        risk: 'safe',
        preview: { happiness: 1, english: -1 },
        outcomes: [{ text: '安心はできた。でも、ここまで来た意味を少し考えた。', tone: 'neutral', effects: { stats: { happiness: 4, stress: -5 } } }],
      },
    ],
  },
  {
    id: 'abroad_party',
    title: '寮のパーティー',
    category: 'social',
    icon: 'Music',
    abroad: 'only',
    cooldown: 4,
    text: '寮のラウンジで、各国の学生が料理を持ち寄るパーティーが開かれる。',
    choices: [
      {
        label: '日本料理を作って参加',
        risk: 'safe',
        preview: { social: 1, english: 1 },
        outcomes: [{ text: '手巻き寿司が大人気。一晩で友人が10人増えた。', tone: 'good', effects: { stats: { social: 8, english: 3, happiness: 8, money: -3000 } } }],
      },
      {
        label: '課題を優先する',
        risk: 'safe',
        outcomes: [{ text: '壁越しに笑い声が聞こえてくる。', tone: 'neutral', effects: { understanding: 3 } }],
      },
    ],
  },
  {
    id: 'abroad_trouble',
    title: '旅先のトラブル',
    category: 'life',
    icon: 'TriangleAlert',
    abroad: 'only',
    once: true,
    text: '週末旅行の帰り、駅で財布をすられた。カードも学生証も入っている。',
    choices: [
      {
        label: '警察と大使館に連絡する',
        risk: 'safe',
        outcomes: [{ text: '慣れない英語で必死に説明した。手続きは大変だったが、なんとか解決した。', tone: 'neutral', effects: { stats: { money: -20000, english: 3, stress: 10 } } }],
      },
      {
        label: '現地の友人に助けを求める',
        risk: 'luck',
        preview: { social: 1 },
        outcomes: [
          { weight: (s) => s.stats.social, text: '友人が一緒に走り回ってくれた。一生の友達ができた。', tone: 'good', effects: { stats: { money: -10000, social: 6, happiness: 3 } } },
          { weight: 30, text: '友人も途方に暮れてしまった。', tone: 'bad', effects: { stats: { money: -25000, stress: 12 } } },
        ],
      },
    ],
  },
  {
    id: 'abroad_professor',
    title: '現地教授からの誘い',
    category: 'academic',
    icon: 'GraduationCap',
    abroad: 'only',
    once: true,
    when: (s) => s.stats.english >= 55,
    text: '最終レポートを読んだ教授から「うちの大学院に興味はないか」と声をかけられた。',
    choices: [
      {
        label: '研究について話を聞く',
        risk: 'safe',
        preview: { research: 1, abroadPrep: 1 },
        outcomes: [{ text: '推薦状を書いてもいいと言ってくれた。海外大学院が現実味を帯びてきた。', tone: 'good', effects: { flags: { recommendation: true }, progress: { research: 8, abroadPrep: 15 }, stats: { reputation: 4 } } }],
      },
      {
        label: '社交辞令として受け取る',
        risk: 'safe',
        outcomes: [{ text: 'お礼を言って教室を出た。', tone: 'neutral' }],
      },
    ],
  },
];
