import type { GameEvent } from '../../types/content';
import type { GameState } from '../../types/game';
import { bondOf, minatoPath, minatoStays } from '../cast';

/** How Minato calls the player: the family name when the name has a space, otherwise the whole name. */
const call = (s: GameState) => s.player.name.trim().split(/\s+/)[0] || s.player.name;
const abroad = (s: GameState) => s.flags.abroadNow === true;

/**
 * Minato's story: eight scenes over four years. The crisis in 2年秋 is the turning point —
 * whether he stays depends on what the player chose there and how close they had become.
 */
export const CAST_EVENTS: GameEvent[] = [
  // ───────── 1年春：出会い ─────────
  {
    id: 'minato_meet',
    title: '隣の席の早瀬湊',
    category: 'story',
    icon: 'BookOpen',
    speaker: { id: 'minato', mood: 'surprised' },
    scene: 'classroom',
    fixed: { year: 1, term: 'spring', week: 2 },
    text: '最初の英語の授業。隣の男子が、鞄をひっくり返して青ざめている。「やば、教科書忘れた…ごめん、見せてもらってもいい？ 早瀬湊。湊でいいよ」',
    choices: [
      {
        label: '教科書を見せて、昼も一緒に食べる',
        risk: 'safe',
        preview: { social: 1, happiness: 1 },
        outcomes: [
          {
            text: '学食で湊は大盛りのカレーを二杯食べた。「俺、長野から出てきたばっかでさ。東京、人多すぎない？」 気づけば昼休みが終わっていた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 22 }, stats: { social: 4, happiness: 4 }, log: '早瀬湊と出会った' },
          },
        ],
      },
      {
        label: '教科書だけ見せる',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [
          {
            text: '授業が終わると、湊は「助かった、今度なんかおごる！」と手を振って走っていった。騒がしいやつだ。',
            tone: 'neutral',
            mood: 'smile',
            effects: { bonds: { minato: 10 }, stats: { social: 2 }, log: '早瀬湊と出会った' },
          },
        ],
      },
    ],
  },

  // ───────── 1年秋：実家の話 ─────────
  {
    id: 'minato_hometown',
    title: '湊の実家の話',
    category: 'story',
    icon: 'Utensils',
    speaker: { id: 'minato', mood: 'smile' },
    scene: 'cafeteria',
    fixed: { year: 1, term: 'fall', week: 4 },
    text: (s) =>
      `学食で、湊がスマホの写真を見せてきた。小さな定食屋の前で、エプロン姿の夫婦が笑っている。「うちの親。長野で店やってんの。俺、家族で初めての大学生なんだよね」 少し照れたように、湊は${call(s)}の顔を見た。`,
    choices: [
      {
        label: '「いつか食べに行きたい」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「マジで？ 来て来て！ 親父の生姜焼き、日本一だから」 湊は本当にうれしそうだった。小さな約束ができた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 10 }, stats: { happiness: 3 }, flags: { minatoPromise: true } },
          },
        ],
      },
      {
        label: '「親御さん、誇らしいだろうね」',
        risk: 'safe',
        outcomes: [
          {
            text: '「どうかな。仕送りのたびに『ちゃんと勉強してるか』って電話来るけど」 湊は笑ったが、その目は少しだけ真剣だった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { minato: 6 } },
          },
        ],
      },
    ],
  },

  // ───────── 2年春：湊が来ない ─────────
  {
    id: 'minato_absent',
    title: '湊が来ない',
    category: 'story',
    icon: 'MessageCircle',
    speaker: { id: 'minato', mood: 'sad' },
    scene: 'campus',
    fixed: { year: 2, term: 'spring', week: 5 },
    text: 'ここ二週間、湊が授業に来ていない。LINEも既読がつかない。いつも一番うるさいあの声がないと、教室が妙に静かだ。',
    choices: [
      {
        label: 'アパートまで行ってみる',
        risk: 'safe',
        preview: { stamina: -1 },
        outcomes: [
          {
            text: 'インターホンを三回押すと、少し痩せた湊が出てきた。「…悪い。実家のことで、ちょっとバタバタしてて」 それ以上は言わなかったが、コンビニの袋を渡すと「ありがと」と小さく笑った。',
            tone: 'neutral',
            mood: 'sad',
            effects: { bonds: { minato: 12 }, stats: { stamina: -4 }, flags: { minatoVisited: true } },
          },
        ],
      },
      {
        label: 'LINEを送り続ける',
        risk: 'safe',
        outcomes: [
          {
            text: '三日後、短い返信が来た。「ごめん、生きてる。来週から行く」 その「ごめん」が、なんだか重かった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { minato: 6 } },
          },
        ],
      },
      {
        label: 'そのうち来るだろう',
        risk: 'safe',
        outcomes: [
          {
            text: '翌週、湊は何事もなかったように教室に現れた。「よっ」 ただ、その笑顔が前とどこか違う気がした。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { minato: -4 } },
          },
        ],
      },
    ],
  },

  // ───────── 2年秋：告白（分岐点） ─────────
  {
    id: 'minato_crisis',
    title: '夜の公園で',
    category: 'story',
    icon: 'Moon',
    speaker: { id: 'minato', mood: 'serious' },
    scene: 'night',
    fixed: { year: 2, term: 'fall', week: 7 },
    text: (s) =>
      `「${call(s)}、ちょっといい？」 帰り道、湊に呼び止められた。誰もいない公園のベンチで、湊はしばらく黙っていた。「親父が倒れた。命は大丈夫なんだけど、店が回らなくて。…俺、大学辞めて帰ろうかなって思ってる」`,
    choices: [
      {
        label: '「辞める前に、一緒に方法を探そう」',
        hint: '奨学金や休学の制度を、一緒に調べる',
        risk: 'safe',
        preview: { stress: 1 },
        requires: (s) => bondOf(s, 'minato') >= 30,
        requiresText: '湊ともっと親しければ、言えたかもしれない',
        outcomes: [
          {
            text: 'その夜から、二人で学生課の資料を読みあさった。給付型奨学金、休学制度、授業料減免。「…お前、なんでそこまでしてくれんの」 湊の声は震えていた。',
            tone: 'good',
            mood: 'sad',
            effects: { bonds: { minato: 15 }, stats: { stress: 6, stamina: -6 }, flags: { minatoChoice: 'search' }, log: '湊と一緒に、大学に残る方法を探した' },
          },
        ],
      },
      {
        label: '「湊が決めたことなら、応援する」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…そっか。ありがとな」 湊は空を見上げた。その横顔は、何かを決めかねているようにも見えた。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { minato: 8 }, flags: { minatoChoice: 'respect' } },
          },
        ],
      },
      {
        label: '言葉が見つからない',
        risk: 'safe',
        outcomes: [
          {
            text: '何か言わなければと思うほど、何も出てこなかった。「悪い、急に重い話して」 湊は笑って立ち上がった。帰り道、二人とも黙っていた。',
            tone: 'bad',
            mood: 'sad',
            effects: { bonds: { minato: -5 }, flags: { minatoChoice: 'silent' } },
          },
        ],
      },
    ],
  },

  // ───────── 3年春：決断 ─────────
  {
    id: 'minato_stays',
    title: '湊が戻ってきた',
    category: 'story',
    icon: 'Sun',
    speaker: { id: 'minato', mood: 'smile' },
    scene: 'classroom',
    fixed: { year: 3, term: 'spring', week: 2 },
    when: (s) => s.flags.minatoChoice !== undefined && minatoStays(s),
    text: (s) =>
      `新学期の最初の授業。後ろから肩を叩かれた。「奨学金、通った。親父もリハビリ頑張ってるし、店は叔父さんが手伝ってくれることになった」 湊は${call(s)}の隣に座った。「…お前のおかげだよ。マジで」`,
    choices: [
      {
        label: '「おかえり」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「ただいま」 湊は鼻をすすって、教科書を開いた。今日はちゃんと持ってきていた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 10 }, stats: { happiness: 8, social: 3 }, flags: { minatoPath: 'stayed' }, log: '湊は大学に残ることになった' },
          },
        ],
      },
      {
        label: '照れ隠しに、肩を叩き返す',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「いって！」 湊が大げさに叫んで、教室中が振り返った。二人して笑いが止まらなかった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 10 }, stats: { happiness: 8, stress: -5 }, flags: { minatoPath: 'stayed' }, log: '湊は大学に残ることになった' },
          },
        ],
      },
    ],
  },
  {
    id: 'minato_leaves',
    title: '湊からの長いLINE',
    category: 'story',
    icon: 'Train',
    speaker: { id: 'minato', mood: 'sad' },
    scene: 'station',
    fixed: { year: 3, term: 'spring', week: 2 },
    when: (s) => s.flags.minatoChoice !== undefined && !minatoStays(s),
    text: '春休みの終わり、湊から長いメッセージが届いた。「休学届、出した。しばらく店を手伝う。親父の代わりに厨房に立つことにした。…ちゃんと顔見て言えなくてごめん。明日の朝の新幹線で帰る」',
    choices: [
      {
        label: '朝一番で、東京駅まで見送りに行く',
        risk: 'safe',
        preview: { stamina: -1 },
        outcomes: [
          {
            text: 'ホームで湊は目を丸くした。「来なくていいって書いたのに」 発車ベルが鳴る。「戻ってくるかは分からない。でも、お前のことは忘れないから」 窓の向こうで、湊はずっと手を振っていた。',
            tone: 'neutral',
            mood: 'sad',
            effects: { bonds: { minato: 12 }, stats: { stamina: -5, happiness: -3 }, flags: { minatoPath: 'left', minatoSeeOff: true }, log: '湊が休学し、長野へ帰った' },
          },
        ],
      },
      {
        label: '「がんばれよ」と返信する',
        risk: 'safe',
        outcomes: [
          {
            text: '「おう」とだけ返ってきた。隣の席が空いた教室は、思っていたより広かった。',
            tone: 'bad',
            mood: 'normal',
            effects: { bonds: { minato: 3 }, stats: { happiness: -5 }, flags: { minatoPath: 'left' }, log: '湊が休学し、長野へ帰った' },
          },
        ],
      },
    ],
  },

  // ───────── 3年秋：それぞれの場所で ─────────
  {
    id: 'minato_plan',
    title: '湊と深夜のファミレス',
    category: 'story',
    icon: 'Coffee',
    speaker: { id: 'minato', mood: 'serious' },
    scene: 'night',
    fixed: { year: 3, term: 'fall', week: 5 },
    when: (s) => minatoPath(s) === 'stayed',
    text: (s) =>
      abroad(s)
        ? '留学先の朝、湊からビデオ通話がかかってきた。日本は深夜らしい。「なあ、進路の話していい？ 俺、地元の信用金庫で働きたいんだ。店の近くで、地元の商売を支える仕事」 画面の向こうの湊は、いつになく真剣だった。'
        : '深夜のファミレス。ドリンクバー四杯目で、湊が切り出した。「俺さ、地元の信用金庫で働きたいんだ。店の近くで、ああいう小さい商売を支える仕事がしたい」 いつになく真剣な顔だった。',
    choices: [
      {
        label: '湊の自己分析に、とことん付き合う',
        risk: 'safe',
        preview: { career: 1, stamina: -1 },
        outcomes: [
          {
            text: '気づけば朝の五時。湊のノートは志望動機で真っ黒になっていた。人の話を整理するうちに、自分の進路も少し見えてきた気がする。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 8 }, stats: { career: 4, stamina: -8 }, progress: { jobHunt: 5 } },
          },
        ],
      },
      {
        label: '自分の迷いも、正直に話す',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [
          {
            text: '「お前でも迷うんだ」 湊は意外そうに笑った。「大丈夫。お前はちゃんと考えてるやつだから」 不思議と、肩の力が抜けた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 8 }, stats: { stress: -10, happiness: 4 } },
          },
        ],
      },
    ],
  },
  {
    id: 'minato_package',
    title: '長野からの段ボール',
    category: 'story',
    icon: 'Gift',
    speaker: { id: 'minato', mood: 'smile' },
    scene: 'room',
    fixed: { year: 3, term: 'fall', week: 5 },
    when: (s) => minatoPath(s) === 'left',
    text: (s) =>
      abroad(s)
        ? '留学先の寮に、国際郵便が届いた。中には真空パックの野沢菜と、油のしみたメモ。「店、少しずつ客が戻ってきた。そっちの飯はどうだ？ 腹壊すなよ」 湊の字は、相変わらず汚かった。'
        : 'アパートに大きな段ボールが届いた。中には自家製の野沢菜と、油のしみたメモ。「店、少しずつ客が戻ってきた。親父の生姜焼き、俺が作れるようになったぞ。そっちはどうだ？」',
    choices: [
      {
        label: 'すぐに電話をかける',
        risk: 'safe',
        preview: { happiness: 1, stress: -1 },
        outcomes: [
          {
            text: '「おー！ 届いた？」 電話の向こうで、厨房の音と湊の声が混ざる。三十分の電話で、半年分の話をした。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 8 }, stats: { happiness: 6, stress: -6 } },
          },
        ],
      },
      {
        label: '食べている写真を撮って送る',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '既読はすぐについた。「うまそうに食うな！ 次は店で食え」 短いけど、湊らしい返事だった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 5 }, stats: { happiness: 4 } },
          },
        ],
      },
    ],
  },

  // ───────── 4年春：それぞれの春 ─────────
  {
    id: 'minato_offer',
    title: '湊の内定',
    category: 'story',
    icon: 'PartyPopper',
    speaker: { id: 'minato', mood: 'surprised' },
    scene: 'cafeteria',
    fixed: { year: 4, term: 'spring', week: 5 },
    when: (s) => minatoPath(s) === 'stayed',
    text: (s) =>
      `「${call(s)}！ 出た！ 内定！」 学食に飛び込んできた湊が、スマホの画面を突き出した。第一志望の信用金庫。「親父、電話の向こうで泣いてた」 それから少し声を落とした。「お前は、どう？」`,
    choices: [
      {
        label: '心から祝う',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「今日は俺のおごりな！」 湊は唐揚げ定食を二つ頼んだ。自分のことのようにうれしかった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 6 }, stats: { happiness: 6 } },
          },
        ],
      },
      {
        label: '本当は焦っていると打ち明ける',
        risk: 'safe',
        preview: { stress: -1 },
        outcomes: [
          {
            text: '「…そっか。じゃあ今度は俺の番だな」 湊はノートを開いた。「面接の練習、付き合う。あの夜のお返し」',
            tone: 'good',
            mood: 'serious',
            effects: { bonds: { minato: 8 }, stats: { stress: -10, career: 3 }, progress: { jobHunt: 5 } },
          },
        ],
      },
    ],
  },
  {
    id: 'minato_news',
    title: '湊からの知らせ',
    category: 'story',
    icon: 'Smartphone',
    speaker: { id: 'minato', mood: 'smile' },
    scene: 'room',
    fixed: { year: 4, term: 'spring', week: 5 },
    when: (s) => minatoPath(s) === 'left',
    text: '湊から写真が届いた。「親父、厨房に復帰した！」 杖をついた父親と、少し大人びた湊が店の前で笑っている。「店はもう大丈夫。俺、来年の春に復学することにした。一年遅れの後輩になるけど、よろしくな」',
    choices: [
      {
        label: '「待ってる」と返す',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「お前はもう卒業してるだろ！」 すかさずツッコミが返ってきた。湊が、湊に戻っていた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 7 }, stats: { happiness: 6 } },
          },
        ],
      },
      {
        label: '電話で、ちゃんと「おめでとう」を言う',
        risk: 'safe',
        preview: { happiness: 1, stress: -1 },
        outcomes: [
          {
            text: '「やめろよ、泣くだろ」 電話の向こうで湊が鼻をすすった。それから二人で、意味もなく笑った。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 9 }, stats: { happiness: 5, stress: -6 } },
          },
        ],
      },
    ],
  },

  // ───────── 4年秋：卒業前夜 ─────────
  {
    id: 'minato_last_lunch',
    title: '最後の学食',
    category: 'story',
    icon: 'Utensils',
    speaker: { id: 'minato', mood: 'normal' },
    scene: 'cafeteria',
    fixed: { year: 4, term: 'fall', week: 7 },
    when: (s) => minatoPath(s) === 'stayed',
    text: '卒業を前にした冬の昼。いつもの学食の、いつもの席。「四年前さ、ここで俺、カレー二杯食ったよな」 湊が窓の外を見ながら言った。「教科書忘れて、本当によかった」',
    choices: [
      {
        label: '「長野、ほんとに食べに行くからな」',
        requires: (s) => s.flags.minatoPromise === true,
        requiresText: '1年生のときの約束があれば…',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「覚えてたのかよ」 湊は笑いながら、少しだけ目元をこすった。「親父の生姜焼き、二人前用意させとく」',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 8 }, stats: { happiness: 8 }, flags: { minatoFinale: true } },
          },
        ],
      },
      {
        label: '「こっちこそ、ありがとう」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「なんだよ急に」 湊は照れくさそうにトレーを持ち上げた。「…卒業しても、飯行こうな」',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 6 }, stats: { happiness: 6 }, flags: { minatoFinale: true } },
          },
        ],
      },
    ],
  },
  {
    id: 'minato_ceremony_call',
    title: '「卒業式、行っていい？」',
    category: 'story',
    icon: 'GraduationCap',
    speaker: { id: 'minato', mood: 'normal' },
    scene: 'night',
    fixed: { year: 4, term: 'fall', week: 7 },
    when: (s) => minatoPath(s) === 'left',
    text: '夜、湊から電話。「なあ、卒業式っていつ？ 親父がさ、『世話になったんだから、晴れ姿を見てこい』ってうるさくて。…行っていい？」',
    choices: [
      {
        label: '「絶対来て」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「よし、スーツ買わなきゃな」 電話の向こうで、湊がうれしそうに笑った。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { minato: 8 }, stats: { happiness: 8 }, flags: { minatoFinale: true } },
          },
        ],
      },
      {
        label: '「忙しいだろ、無理すんなよ」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…そっか。まあ、行けたら行くわ」 少しだけ、間があった。',
            tone: 'neutral',
            mood: 'sad',
            effects: { bonds: { minato: 2 } },
          },
        ],
      },
    ],
  },
];
