import type { GameEvent } from '../../types/content';
import type { GameState } from '../../types/game';
import { addLog } from '../../game/history';
import { bondOf, hasMet } from '../cast';

const call = (s: GameState) => s.player.name.trim().split(/\s+/)[0] || s.player.name;
const abroad = (s: GameState) => s.flags.abroadNow === true;
const single = (s: GameState) => s.romance.status === 'none' || s.romance.status === 'crush';

function startDating(s: GameState, name: string) {
  s.romance = { status: 'dating', partner: name, weeksSinceDate: 0 };
  addLog(s, `${name}と付き合い始めた`, 'romance');
}

/**
 * Stories of the rival (朝比奈 玲), the senior (柏木 遥) and the professor (真鍋).
 * Each runs through the four years; later scenes check flags set by earlier choices.
 */
export const CAST2_EVENTS: GameEvent[] = [
  // ═════════════════════════ 朝比奈 玲 ═════════════════════════
  {
    id: 'rei_meet',
    title: '満点の隣人',
    category: 'story',
    icon: 'Trophy',
    speaker: { id: 'asahina', mood: 'serious' },
    scene: 'classroom',
    fixed: { year: 1, term: 'spring', week: 5 },
    text: (s) =>
      `最初の小テストが返ってきた。隣の席の学生の答案には、赤い「100」。目が合うと、その人は${call(s)}の答案をちらりと見た。「朝比奈玲。…次も、負けるつもりはないから」`,
    choices: [
      {
        label: '「次は負けない」と言い返す',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '玲は一瞬だけ目を見開き、それから口の端を上げた。「いいね。張り合いがある方が好き」',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 14 }, stats: { academic: 2, stress: 2 }, flags: { reiRival: true }, log: '朝比奈玲と出会った' },
          },
        ],
      },
      {
        label: '「すごいね。どうやって勉強してるの？」',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [
          {
            text: '「…別に。毎日やってるだけ」 素っ気ない返事のわりに、玲はノートの取り方を三分も説明してくれた。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { asahina: 10 }, stats: { academic: 1 }, log: '朝比奈玲と出会った' },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_library',
    title: '閉館のチャイム',
    category: 'story',
    icon: 'Library',
    speaker: { id: 'asahina', mood: 'sad' },
    scene: 'classroom',
    fixed: { year: 1, term: 'fall', week: 5 },
    when: (s) => hasMet(s, 'asahina'),
    text: '図書館の閉館を告げる音楽が流れる。残っているのは玲と二人だけだった。玲の机には、医学部の参考書と、英語の留学案内が重ねて置かれている。「…うちは親も祖父も医者。私も医学部に行くはずだった。でも、本当は海外で働きたいの。誰にも言ってないけど」',
    choices: [
      {
        label: '「言えばいいのに。玲の人生だろ」',
        risk: 'safe',
        outcomes: [
          {
            text: '「簡単に言わないでよ」 玲は怒ったように参考書を閉じた。でも帰り際、小さな声で「ありがと」と聞こえた気がした。',
            tone: 'neutral',
            mood: 'serious',
            effects: { bonds: { asahina: 8 }, flags: { reiTold: 'push' } },
          },
        ],
      },
      {
        label: '黙って、閉館まで一緒に勉強する',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '何も言わずにペンを動かした。駅までの帰り道、玲は珍しく自分の好きな映画の話をした。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 10 }, stats: { academic: 2 }, flags: { reiTold: 'quiet' } },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_abroad_pact',
    title: '留学説明会の約束',
    category: 'story',
    icon: 'Plane',
    speaker: { id: 'asahina', mood: 'smile' },
    scene: 'campus',
    fixed: { year: 2, term: 'spring', week: 6 },
    when: (s) => hasMet(s, 'asahina'),
    text: '国際交流センターの説明会。最前列に座る玲を見つけた。終わったあと、玲は資料を握りしめて言った。「3年の秋、交換留学に出す。…一緒に出さない？ 一人だと、親に負けそうで」',
    choices: [
      {
        label: '「一緒に目指そう」',
        risk: 'safe',
        preview: { english: 1 },
        outcomes: [
          {
            text: '「約束ね」 玲は小指を差し出しかけて、慌てて引っ込めた。その日から、英単語のテストを出し合うのが日課になった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 10 }, stats: { english: 3 }, progress: { abroadPrep: 8 }, flags: { reiPact: true }, log: '玲と、一緒に留学を目指す約束をした' },
          },
        ],
      },
      {
        label: '「自分は別の道を考えてる。でも応援する」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…そっか」 少し残念そうに笑ってから、玲は顔を上げた。「じゃあ、私が先に行って待ってる」',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { asahina: 5 } },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_seminar',
    title: 'ゼミ選考の前夜',
    category: 'story',
    icon: 'Sigma',
    speaker: { id: 'asahina', mood: 'serious' },
    scene: 'room',
    fixed: { year: 2, term: 'fall', week: 2 },
    when: (s) => hasMet(s, 'asahina'),
    text: '「真鍋ゼミ、志望してるんだよね」 玲からLINE。「枠はあと一つらしい。…正直に言う。私、譲るつもりはない」',
    choices: [
      {
        label: '「こっちも本気で行く」',
        risk: 'safe',
        preview: { academic: 1, stress: 1 },
        outcomes: [
          {
            text: '「望むところ」 その夜、二人とも明け方まで研究計画書を書き直した。既読のタイミングで、相手がまだ起きているのが分かった。',
            tone: 'neutral',
            mood: 'smile',
            effects: { bonds: { asahina: 6 }, stats: { academic: 3, stress: 5 }, progress: { research: 4 }, flags: { reiSeminar: 'compete' } },
          },
        ],
      },
      {
        label: '「二人とも入れるように、一緒に準備しよう」',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '「…あなたって、そういう人だよね」 ファミレスで計画書を読み合った。互いの弱点を指摘し合ううちに、二つの計画書はどちらも見違えるほど良くなった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 10 }, stats: { academic: 2 }, progress: { research: 5 }, flags: { reiSeminar: 'together' } },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_family',
    title: '泣いている一番',
    category: 'story',
    icon: 'Smartphone',
    speaker: { id: 'asahina', mood: 'sad' },
    scene: 'night',
    fixed: { year: 3, term: 'spring', week: 4 },
    when: (s) => hasMet(s, 'asahina') && !abroad(s),
    text: '夜のベンチで、玲がスマホを握りしめていた。「留学のこと、父に話した。『医者にならないなら、学費は出さない』って」 いつも強気な玲の声が、震えていた。',
    choices: [
      {
        label: '「奨学金で行けばいい。玲の人生だ」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…そうだよね。私、ずっと誰かの許可を待ってた」 玲は涙を拭いて、給付型奨学金の募集ページを開いた。',
            tone: 'good',
            mood: 'serious',
            effects: { bonds: { asahina: 10 }, flags: { reiChoice: 'push' } },
          },
        ],
      },
      {
        label: '「もう一度、お父さんとちゃんと話してみたら」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…逃げてたのは、私の方かもね」 一週間後、玲から短いLINE。「父と三時間話した。条件付きで、許してくれた」',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 10 }, flags: { reiChoice: 'talk' } },
          },
        ],
      },
      {
        label: '何も言わず、隣に座っている',
        risk: 'safe',
        outcomes: [
          {
            text: '玲はしばらく泣いて、それから「ごめん、らしくないとこ見せた」と笑った。答えは出なかったけれど、帰り道の足取りは少し軽かった。',
            tone: 'neutral',
            mood: 'sad',
            effects: { bonds: { asahina: 6 }, flags: { reiChoice: 'quiet' } },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_departure',
    title: '玲の選んだ道',
    category: 'story',
    icon: 'Plane',
    speaker: { id: 'asahina', mood: 'smile' },
    fixed: { year: 3, term: 'fall', week: 5 },
    when: (s) => hasMet(s, 'asahina'),
    text: (s) => {
      const goes = s.flags.reiChoice === 'push' || s.flags.reiChoice === 'talk' || bondOf(s, 'asahina') >= 60;
      if (abroad(s) && s.flags.reiPact === true && goes) return '留学先の寮のロビーで、聞き慣れた声がした。「遅い。待ちくたびれた」 振り返ると、スーツケースを持った玲が立っていた。約束は、本当になった。';
      if (goes) return '玲から写真が届いた。見知らぬ街の石畳と、少し日焼けした笑顔。「着いた。毎日、知らない言葉で頭が痛い。でも、来てよかった」';
      return '玲は、今学期の留学をあきらめたらしい。食堂で会うと「医学部の編入、考えてる」と笑った。その笑顔は、どこか借り物みたいだった。';
    },
    choices: [
      {
        label: '「玲らしいな」と返す',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「あなたに言われると、悪い気はしない」',
            tone: 'good',
            mood: 'smile',
            effects: {
              bonds: { asahina: 6 },
              stats: { happiness: 4 },
              run: (s) => {
                const goes = s.flags.reiChoice === 'push' || s.flags.reiChoice === 'talk' || bondOf(s, 'asahina') >= 60;
                s.flags.reiPath = goes ? 'abroad' : 'stayed';
              },
            },
          },
        ],
      },
      {
        label: '「本当に、それでいいの？」と聞く',
        risk: 'safe',
        outcomes: [
          {
            text: '少し間があって、「…いい質問。考えとく」と返ってきた。玲にそれを聞けるのは、たぶん自分だけだ。',
            tone: 'neutral',
            mood: 'serious',
            effects: {
              bonds: { asahina: 8 },
              run: (s) => {
                // Asking the hard question tips a hesitant Rei toward her own dream.
                const goes = s.flags.reiChoice !== undefined || bondOf(s, 'asahina') >= 50;
                s.flags.reiPath = goes ? 'abroad' : 'stayed';
              },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'rei_confession',
    title: '最後の勝負',
    category: 'story',
    icon: 'Heart',
    speaker: { id: 'asahina', mood: 'normal' },
    scene: 'campus',
    fixed: { year: 4, term: 'fall', week: 6 },
    when: (s) => hasMet(s, 'asahina'),
    text: (s) =>
      `学園祭の後夜祭。人混みから少し離れたところで、玲が言った。「ねえ、${call(s)}。四年間、ずっと勝ち負けで見てた。でも最近、あなたが何してるかばかり気になる。…これって、負けなのかな」`,
    choices: [
      {
        label: '「じゃあ、こっちも負けだ。好きだよ」',
        hint: '玲と付き合う',
        risk: 'safe',
        requires: (s) => bondOf(s, 'asahina') >= 70 && single(s),
        requiresText: '玲ともっと近ければ、あるいは他に大切な人がいなければ…',
        outcomes: [
          {
            text: '玲は耳まで赤くなって、それから笑った。「…引き分け、ってことにしておく」',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { asahina: 10 }, stats: { happiness: 12 }, run: (s) => startDating(s, '朝比奈 玲') },
          },
        ],
      },
      {
        label: '「玲は、最高のライバルだよ」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…知ってる」 玲は空を見上げた。花火が一つ上がって、二人の会話はそこで終わった。',
            tone: 'neutral',
            mood: 'smile',
            effects: { bonds: { asahina: 5 }, stats: { happiness: 4 } },
          },
        ],
      },
    ],
  },

  // ═════════════════════════ 柏木 遥 ═════════════════════════
  {
    id: 'kashiwagi_meet',
    title: 'テントの先輩',
    category: 'story',
    icon: 'Megaphone',
    speaker: { id: 'kashiwagi', mood: 'smile' },
    scene: 'campus',
    fixed: { year: 1, term: 'spring', week: 3 },
    text: (s) =>
      s.flags.circle
        ? `サークルの部室で、段ボールを抱えた先輩が駆け込んできた。「新入生！ ちょうどいいとこに！ 柏木遥、2年。…ねえ${call(s)}、学園祭の実行委員、興味ない？」`
        : '広場のテントで、ビラを配る先輩に呼び止められた。「学園祭実行委員、まだ募集中！ 柏木遥、2年です。…今、ちょっとだけ暇そうな顔してたよね？」',
    choices: [
      {
        label: '「面白そうですね。手伝います」',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [
          {
            text: '「よっしゃ！ 一人ゲット！」 柏木先輩は両手でハイタッチを求めてきた。こうして、なぜか実行委員になった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 16 }, stats: { social: 3 }, flags: { festivalCommittee: true }, log: '柏木先輩と出会い、学園祭実行委員になった' },
          },
        ],
      },
      {
        label: '「考えておきます」',
        risk: 'safe',
        outcomes: [
          {
            text: '「おっけー、いつでも待ってる！」 先輩は嫌な顔一つせず、ビラに自分の連絡先を書いて渡してくれた。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: 8 }, log: '柏木先輩と出会った' },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_festival_eve',
    title: '学園祭前夜の事件',
    category: 'story',
    icon: 'Tent',
    speaker: { id: 'kashiwagi', mood: 'sad' },
    scene: 'night',
    fixed: { year: 1, term: 'fall', week: 3 },
    when: (s) => hasMet(s, 'kashiwagi'),
    text: (s) =>
      `学園祭まであと二週間。${s.flags.festivalCommittee ? '実行委員の部屋' : '通りかかった実行委員の部屋'}から怒鳴り声が聞こえた。ステージの音響機材が壊れ、担当同士が責任を押しつけ合っている。真ん中で、柏木先輩が困ったように笑っていた。「…ごめん、ちょっと手、借りられる？」`,
    choices: [
      {
        label: '徹夜で代わりの機材を探す',
        risk: 'safe',
        preview: { stamina: -1, social: 1 },
        outcomes: [
          {
            text: '他大学の軽音部まで電話をかけ続け、明け方、ようやく機材を借りられることになった。「…ありがとう。本当に」 先輩は少し泣いていた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 12 }, stats: { stamina: -12, social: 4, reputation: 3 }, flags: { festivalHelp: 'gear' } },
          },
        ],
      },
      {
        label: '言い争う二人の間に入る',
        risk: 'safe',
        preview: { social: 1 },
        outcomes: [
          {
            text: '両方の言い分を聞いていくと、悪いのは誰でもなく、ただの連絡ミスだった。二人が謝り合う横で、先輩が小さく親指を立てた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 10 }, stats: { social: 5, stress: 3 }, flags: { festivalHelp: 'mediate' } },
          },
        ],
      },
      {
        label: '「すみません、課題があって…」',
        risk: 'safe',
        outcomes: [
          {
            text: '「だよね、ごめんごめん！」 先輩は明るく手を振った。部屋を出るとき、また怒鳴り声が聞こえた。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: -3 } },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_festival_day',
    title: '学園祭、本番',
    category: 'story',
    icon: 'PartyPopper',
    speaker: { id: 'kashiwagi', mood: 'smile' },
    scene: 'campus',
    fixed: { year: 1, term: 'fall', week: 7 },
    when: (s) => hasMet(s, 'kashiwagi'),
    text: (s) =>
      s.flags.festivalHelp
        ? '学園祭の最終日。ステージの照明が落ちて、観客の拍手がキャンパスに響いた。片付けの途中、柏木先輩がペットボトルを二本持ってやって来た。「今年の学園祭、成功したのは半分くらい君のおかげだよ」'
        : '学園祭の最終日。ステージは機材トラブルで一時中断したらしい。片付けをしている柏木先輩を見かけた。「まあ、なんとかなった！ 来年はもっと良くする」 笑顔だけど、目の下にくまができていた。',
    choices: [
      {
        label: '「来年も、一緒にやりたいです」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「言ったね？ 聞いたからね？」 先輩はペットボトルで乾杯の真似をした。夜空に、最後の花火が上がった。',
            tone: 'good',
            mood: 'smile',
            effects: {
              bonds: { kashiwagi: 8 },
              stats: { happiness: 8, social: 3 },
              run: (s) => {
                if (s.flags.festivalHelp) {
                  s.flags.festivalSuccess = true;
                  s.stats.reputation = Math.min(100, s.stats.reputation + 4);
                  return '学園祭は大成功だった。キャンパス中で、実行委員の評判が上がった。';
                }
              },
            },
          },
        ],
      },
      {
        label: '「お疲れさまでした」とだけ言う',
        risk: 'safe',
        outcomes: [
          {
            text: '「ありがと。君もね」 先輩はそう言って、また段ボールの山に戻っていった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: 3 } },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_successor',
    title: '「次は君に」',
    category: 'story',
    icon: 'Crown',
    speaker: { id: 'kashiwagi', mood: 'serious' },
    scene: 'cafeteria',
    fixed: { year: 2, term: 'spring', week: 4 },
    when: (s) => hasMet(s, 'kashiwagi') && bondOf(s, 'kashiwagi') >= 20,
    text: '学食の隅で、柏木先輩が真面目な顔をした。「私、3年で就活が始まるから、今年で実行委員を引退する。…次の委員長、君にお願いしたい」',
    choices: [
      {
        label: '引き受ける',
        risk: 'risky',
        preview: { social: 1, stress: 1 },
        outcomes: [
          {
            text: '「ありがとう。君なら大丈夫」 先輩は分厚い引き継ぎノートを差し出した。表紙には「困ったら全部ここ」と書いてあった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 10 }, stats: { social: 4, reputation: 5, stress: 8 }, flags: { festivalLeader: true }, log: '学園祭実行委員長を引き継いだ' },
          },
        ],
      },
      {
        label: '「自分には荷が重いです」',
        risk: 'safe',
        outcomes: [
          {
            text: '「そっか。無理させたくないしね」 先輩は笑ったが、ノートをしまう手が少しだけ遅かった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: 2 } },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_crossroads',
    title: '先輩の分かれ道',
    category: 'story',
    icon: 'Compass',
    speaker: { id: 'kashiwagi', mood: 'sad' },
    scene: 'night',
    fixed: { year: 2, term: 'fall', week: 6 },
    when: (s) => hasMet(s, 'kashiwagi'),
    text: '夜のキャンパス。ベンチに座る柏木先輩は、二枚の紙を見比べていた。大手商社のインターン合格通知と、手書きの事業計画書。「学園祭みたいに、みんなが笑える場所を仕事で作りたいんだ。でも、親は大手に行けって。…君ならどうする？」',
    choices: [
      {
        label: '「先輩なら、自分で作れますよ」',
        hint: '起業を後押しする',
        risk: 'safe',
        outcomes: [
          {
            text: '「…言ったね。責任とってよ？」 先輩は笑って、事業計画書を丁寧に畳んだ。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 8 }, flags: { kashiwagiPath: 'startup' } },
          },
        ],
      },
      {
        label: '「一度、大手で修行するのもありだと思います」',
        risk: 'safe',
        outcomes: [
          {
            text: '「…そうだね。焦らなくてもいいか」 先輩はインターンの通知を胸ポケットにしまった。少しだけ、ほっとした顔だった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: 6 }, flags: { kashiwagiPath: 'company' } },
          },
        ],
      },
      {
        label: '「先輩が、本当にやりたいのはどっちですか」',
        risk: 'safe',
        outcomes: [
          {
            text: '先輩は長いこと黙っていた。「…ずるい質問」 そう言って、事業計画書の方を握りしめた。',
            tone: 'good',
            mood: 'serious',
            effects: { bonds: { kashiwagi: 10 }, flags: { kashiwagiPath: 'startup' } },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_invite',
    title: '先輩からの誘い',
    category: 'story',
    icon: 'Rocket',
    speaker: { id: 'kashiwagi', mood: 'smile' },
    scene: 'city',
    fixed: { year: 3, term: 'spring', week: 6 },
    when: (s) => hasMet(s, 'kashiwagi'),
    text: (s) =>
      s.flags.kashiwagiPath === 'startup'
        ? '柏木先輩から呼び出されたのは、雑居ビルの小さな一室だった。壁には付箋だらけのホワイトボード。「会社、作った。学生向けのイベントアプリ。…君、インターンで手伝ってくれない？」'
        : 'スーツ姿の柏木先輩とカフェで会った。内定先の商社で、もう研修が始まっているらしい。「就活、困ったら何でも聞いて。会社の人も紹介できるから」',
    choices: [
      {
        label: '「ぜひ、力になりたいです」',
        risk: 'safe',
        preview: { career: 1 },
        outcomes: [
          {
            text: '先輩は嬉しそうに名刺を差し出した。肩書きの欄には、少し照れくさそうな字で「代表」と書いてある。',
            tone: 'good',
            mood: 'smile',
            effects: {
              bonds: { kashiwagi: 8 },
              stats: { career: 5, skill: 3 },
              run: (s) => {
                if (s.flags.kashiwagiPath === 'startup') {
                  s.progress.startupPrep = Math.min(100, (s.progress.startupPrep ?? 0) + 12);
                  s.flags.startupIdea = true;
                  return '先輩の会社で、事業づくりの現場を間近で見た。';
                }
                s.progress.jobHunt = Math.min(100, (s.progress.jobHunt ?? 0) + 10);
                return '先輩の紹介で、何人もの社会人と話す機会をもらった。';
              },
            },
          },
        ],
      },
      {
        label: '「今は自分のことで手一杯で…」',
        risk: 'safe',
        outcomes: [
          {
            text: '「だよね。でも、困ったら絶対言って」 先輩はそう言って、コーヒー代を払ってくれた。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { kashiwagi: 3 } },
          },
        ],
      },
    ],
  },
  {
    id: 'kashiwagi_farewell',
    title: '最後の部室',
    category: 'story',
    icon: 'Flower2',
    speaker: { id: 'kashiwagi', mood: 'normal' },
    scene: 'room',
    fixed: { year: 3, term: 'fall', week: 8 },
    when: (s) => hasMet(s, 'kashiwagi') && !abroad(s),
    text: (s) =>
      `卒業を控えた柏木先輩と、誰もいない部室で段ボールを片付けた。棚の奥から、一年生のときの学園祭の写真が出てきた。「${call(s)}、ほんとに大きくなったよね。…ねえ、卒業しても、会ってくれる？」`,
    choices: [
      {
        label: '「先輩のこと、ずっと好きでした」',
        hint: '柏木先輩と付き合う',
        risk: 'safe',
        requires: (s) => bondOf(s, 'kashiwagi') >= 70 && single(s),
        requiresText: '先輩ともっと近ければ、あるいは他に大切な人がいなければ…',
        outcomes: [
          {
            text: '先輩は写真を胸に抱えたまま、しばらく固まっていた。「…それ、もっと早く言ってよ」 笑った顔は、学園祭の夜と同じだった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 10 }, stats: { happiness: 12 }, run: (s) => startDating(s, '柏木 遥') },
          },
        ],
      },
      {
        label: '「もちろんです。先輩は、ずっと先輩ですから」',
        risk: 'safe',
        outcomes: [
          {
            text: '「なにそれ、ずるい」 先輩は笑って、写真を一枚くれた。テントの下で、二人ともひどい顔で笑っていた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { kashiwagi: 6 }, stats: { happiness: 5 } },
          },
        ],
      },
    ],
  },

  // ═════════════════════════ 真鍋 教授 ═════════════════════════
  {
    id: 'manabe_meet',
    title: '真っ赤なレポート',
    category: 'story',
    icon: 'PenLine',
    speaker: { id: 'manabe', mood: 'serious' },
    scene: 'classroom',
    fixed: { year: 1, term: 'spring', week: 7 },
    text: '統計学入門のレポートが返ってきた。余白という余白に、赤ペンの書き込み。最後に一行だけ、大きな字で書いてあった。「着眼点は良い。だから、もっと考えなさい。　真鍋」',
    choices: [
      {
        label: '研究室に質問しに行く',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '真鍋教授は、意外なほど丁寧に一時間付き合ってくれた。帰り際、「質問に来る学生は少ない。また来なさい」とだけ言った。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 15 }, stats: { academic: 3 }, counters: { officeHours: 1 }, log: '真鍋教授の研究室を初めて訪ねた' },
          },
        ],
      },
      {
        label: '「厳しすぎる…」とレポートをしまう',
        risk: 'safe',
        outcomes: [
          {
            text: 'しまう前に、もう一度赤い字を読んだ。「着眼点は良い」。そこだけ、少しだけ嬉しかった。',
            tone: 'neutral',
            mood: 'serious',
            effects: { bonds: { manabe: 6 }, log: '真鍋教授の講義を受けた' },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_book',
    title: '研究室のコーヒー',
    category: 'story',
    icon: 'Coffee',
    speaker: { id: 'manabe', mood: 'normal' },
    scene: 'room',
    fixed: { year: 1, term: 'fall', week: 2 },
    when: (s) => hasMet(s, 'manabe'),
    text: '研究室を訪ねると、真鍋教授はコーヒーを二杯淹れた。「君は、なぜ大学に来たのかね」 答えに詰まると、教授は本棚から古い本を一冊抜き出した。「答えはすぐに出さなくていい。ただ、問い続けなさい」',
    choices: [
      {
        label: '本を借りて、読んでみる',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '難しくて半分も分からなかった。でも、読み終えたとき、教科書の数式が少しだけ違って見えた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 10 }, stats: { academic: 3 }, progress: { research: 4 } },
          },
        ],
      },
      {
        label: '「まだ、よく分かりません」と正直に言う',
        risk: 'safe',
        outcomes: [
          {
            text: '「それでいい。分からないと言える学生は、伸びる」 教授はそう言って、コーヒーのおかわりを注いだ。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 8 }, stats: { stress: -4 } },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_ra',
    title: '研究の手伝い',
    category: 'story',
    icon: 'FlaskConical',
    speaker: { id: 'manabe', mood: 'normal' },
    scene: 'room',
    fixed: { year: 2, term: 'spring', week: 8 },
    when: (s) => hasMet(s, 'manabe') && (bondOf(s, 'manabe') >= 25 || s.stats.academic >= 50),
    text: '「来月から、データ整理を手伝ってくれる学生を探している。地味な仕事だが、研究がどう生まれるかは見えるはずだ。…やってみるかね」',
    choices: [
      {
        label: '引き受ける',
        risk: 'safe',
        preview: { academic: 1, stress: 1 },
        outcomes: [
          {
            text: '最初の仕事は、三千行のデータの入力ミス探しだった。見つけた一つの誤りを報告すると、教授は「よく見つけた」と短く褒めた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 10 }, stats: { academic: 3, skill: 2, stress: 4, money: 20000 }, progress: { research: 10 }, flags: { manabeRA: true }, log: '真鍋教授の研究を手伝い始めた' },
          },
        ],
      },
      {
        label: '「今は時間が取れません」',
        risk: 'safe',
        outcomes: [
          {
            text: '「そうか。気が変わったら言いなさい」 教授はそれ以上何も言わなかった。',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { manabe: 2 } },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_seminar',
    title: '真鍋ゼミ、最初の日',
    category: 'story',
    icon: 'Sigma',
    speaker: { id: 'manabe', mood: 'serious' },
    scene: 'classroom',
    fixed: { year: 2, term: 'fall', week: 6 },
    when: (s) => hasMet(s, 'manabe'),
    text: (s) => {
      const rei = hasMet(s, 'asahina');
      if (s.flags.seminar === 'research' || s.flags.seminar === 'hard') {
        const withRei = rei && (s.flags.reiSeminar === 'together' || (s.flags.reiSeminar === 'compete' && bondOf(s, 'asahina') >= 40));
        return `ゼミの初回。真鍋教授は黒板に一言だけ書いた。「良い問いを立てなさい」${withRei ? ' 隣の席では、玲が小さくガッツポーズをしていた。二人とも、合格していた。' : rei ? ' 席を見回したが、玲の姿はなかった。廊下ですれ違ったとき、玲は「おめでとう」とだけ言った。' : ''}`;
      }
      return '廊下で真鍋教授とすれ違った。「ゼミが決まったそうだね。どこにいても、問い続けることはできる。研究室の扉は、いつでも開いているよ」';
    },
    choices: [
      {
        label: '「よろしくお願いします」',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '教授は小さくうなずいた。研究室のコーヒーの匂いが、少しだけ自分の居場所の匂いになった。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 8 }, stats: { academic: 2 }, progress: { research: 4 } },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_conference',
    title: '初めての学会',
    category: 'story',
    icon: 'Presentation',
    speaker: { id: 'manabe', mood: 'serious' },
    scene: 'classroom',
    fixed: { year: 3, term: 'spring', week: 8 },
    when: (s) => hasMet(s, 'manabe') && !abroad(s) && (s.flags.manabeRA === true || s.flags.seminar === 'research' || bondOf(s, 'manabe') >= 45),
    text: '学会の学生セッション。会場には他大学の教授や院生が並んでいる。最後列の真鍋教授が、腕を組んでこちらを見ていた。15分の発表のあとには、質疑応答がある。',
    choices: [
      {
        label: '準備してきた通りに、堂々と発表する',
        risk: 'risky',
        preview: { reputation: 1 },
        outcomes: [
          {
            weight: (s) => (s.progress.research ?? 0) + s.stats.academic,
            text: '鋭い質問にも、データを示して答えきった。発表のあと、他大学の教授に名刺を渡された。真鍋教授は何も言わず、ただ一度うなずいた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 12 }, stats: { reputation: 8, academic: 3, happiness: 6 }, progress: { research: 12 }, flags: { conferenceSuccess: true }, log: '学会で初めての研究発表をやりきった' },
          },
          {
            weight: 60,
            text: '質疑で頭が真っ白になった。答えられないまま時間切れ。帰り道、真鍋教授は言った。「答えられない質問が、次の研究になる。悪くない発表だった」',
            tone: 'neutral',
            mood: 'normal',
            effects: { bonds: { manabe: 10 }, stats: { stress: 8, academic: 2 }, progress: { research: 8 }, log: '学会で初めての研究発表をした' },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_past',
    title: '教授の昔話',
    category: 'story',
    icon: 'Telescope',
    speaker: { id: 'manabe', mood: 'normal' },
    scene: 'night',
    fixed: { year: 3, term: 'fall', week: 7 },
    when: (s) => hasMet(s, 'manabe') && bondOf(s, 'manabe') >= 30 && !abroad(s),
    text: '研究室の窓の外は、もう真っ暗だった。「私は大学院を一度、途中でやめているんだ」 真鍋教授はコーヒーを見つめた。「会社に入って、五年後に戻ってきた。遠回りに見えて、あの五年がなければ今の研究はない。…君は、卒業したらどうするつもりだね」',
    choices: [
      {
        label: '「大学院も、考えています」',
        risk: 'safe',
        preview: { academic: 1 },
        outcomes: [
          {
            text: '「そうか。推薦状が必要になったら言いなさい。…厳しく書くがね」 教授は珍しく声を出して笑った。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 10 }, stats: { academic: 2 }, progress: { gradPrep: 8 }, flags: { manabeRecommend: true } },
          },
        ],
      },
      {
        label: '「まずは社会に出てみたいです」',
        risk: 'safe',
        preview: { career: 1 },
        outcomes: [
          {
            text: '「良い。どこにいても、問い続けることはできる」 教授は本棚から、ビジネス書を一冊抜いて渡してくれた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 8 }, stats: { career: 3 } },
          },
        ],
      },
    ],
  },
  {
    id: 'manabe_last',
    title: '最後のゼミ',
    category: 'story',
    icon: 'ScrollText',
    speaker: { id: 'manabe', mood: 'smile' },
    scene: 'classroom',
    fixed: { year: 4, term: 'fall', week: 8 },
    when: (s) => hasMet(s, 'manabe'),
    text: (s) =>
      `卒業論文の最終稿が返ってきた。赤ペンは、一年生のときの十分の一もなかった。最後のページに一行だけ。「${call(s)}君へ。四年前より、ずっと良い問いを立てるようになった」`,
    choices: [
      {
        label: '「先生の赤ペンのおかげです」',
        risk: 'safe',
        preview: { happiness: 1 },
        outcomes: [
          {
            text: '「私は余白に書いただけだ。考えたのは君だよ」 教授は窓の外を見ながら、少しだけ眼鏡を押し上げた。',
            tone: 'good',
            mood: 'smile',
            effects: { bonds: { manabe: 8 }, stats: { happiness: 6 } },
          },
        ],
      },
    ],
  },
];
