import type { AvatarDef } from '../types/content';
import type { IconName } from '../types/icon';
import type { GameState } from '../types/game';

/** A character who appears throughout the four years and has a story of their own. */
export interface CastMember {
  id: string;
  name: string;
  fullName: string;
  role: string;
  /** One line shown in the relationship panel. */
  bio: string;
  icon: IconName;
  color: string;
  /** How the portrait is drawn. */
  look: Omit<AvatarDef, 'id'> & { cowlick?: boolean };
}

export const CAST: CastMember[] = [
  {
    id: 'minato',
    name: '湊',
    fullName: '早瀬 湊',
    role: '同期',
    bio: '同じ学部の同期。長野の定食屋の息子で、家族で初めての大学生。よく笑い、よく食べる。',
    icon: 'Utensils',
    color: 'var(--stat-social)',
    look: { hair: 'short', hairColor: '#3A2618', skin: '#EFC9A6', bg: '#FBE2CF', accent: '#E07A3F', cowlick: true },
  },
  {
    id: 'asahina',
    name: '玲',
    fullName: '朝比奈 玲',
    role: 'ライバル',
    bio: '同じ学部の同期で、成績はいつも一番。医者一家の長子で、海外で働く夢を家族に言えずにいる。',
    icon: 'Trophy',
    color: 'var(--stat-english)',
    look: { hair: 'long', hairColor: '#1C1A19', skin: '#F4D9C4', bg: '#E2E4F6', accent: '#4B4FA3' },
  },
  {
    id: 'kashiwagi',
    name: '柏木',
    fullName: '柏木 遥',
    role: '先輩',
    bio: '一つ上の先輩で、学園祭実行委員の中心人物。面倒見がよく、いつも誰かのために走り回っている。',
    icon: 'Megaphone',
    color: 'var(--stat-career)',
    look: { hair: 'bob', hairColor: '#6B4A33', skin: '#F2D3B8', bg: '#DCEFE6', accent: '#2F7A5B' },
  },
  {
    id: 'manabe',
    name: '真鍋',
    fullName: '真鍋 教授',
    role: '教授',
    bio: '統計学の教授。講義は厳しく、レポートは真っ赤になって返ってくる。研究室のコーヒーは学内一うまいらしい。',
    icon: 'Sigma',
    color: 'var(--stat-academic)',
    look: { hair: 'short', hairColor: '#A3A8AD', skin: '#EBC8A8', bg: '#E1E8F0', accent: '#5E6B78' },
  },
];

export const CAST_MAP: Record<string, CastMember> = Object.fromEntries(CAST.map((c) => [c.id, c]));

export function getCast(id: string): CastMember | undefined {
  return CAST_MAP[id];
}

export function bondOf(s: GameState, id: string): number {
  return s.bonds[id] ?? 0;
}

export function hasMet(s: GameState, id: string): boolean {
  return s.bonds[id] !== undefined;
}

/** Words for a bond level, shown next to the meter. */
export function bondLabel(v: number): string {
  if (v >= 85) return 'かけがえのない友';
  if (v >= 65) return '親友';
  if (v >= 40) return '友人';
  if (v >= 20) return '顔見知り';
  return 'すれ違い気味';
}

// ───────────────────────── Minato ─────────────────────────

export type MinatoPath = 'stayed' | 'left';

export const minatoPath = (s: GameState): MinatoPath | undefined => s.flags.minatoPath as MinatoPath | undefined;
export const minatoAround = (s: GameState) => hasMet(s, 'minato') && minatoPath(s) !== 'left';
export const around = (id: string) => (s: GameState) => hasMet(s, id) && s.flags.abroadNow !== true && !(id === 'minato' && minatoPath(s) === 'left') && !(id === 'kashiwagi' && s.time.year >= 4);

/**
 * Whether Minato stays at university after the crisis in 2年秋.
 * Searching for a way together works if the bond is real; only a very close friend's word alone is enough.
 */
export function minatoStays(s: GameState): boolean {
  const bond = bondOf(s, 'minato');
  const choice = s.flags.minatoChoice;
  if (choice === 'search') return bond >= 60;
  if (choice === 'respect') return bond >= 80;
  return false;
}

export const reiPath = (s: GameState) => s.flags.reiPath as 'abroad' | 'stayed' | undefined;
export const kashiwagiPath = (s: GameState) => s.flags.kashiwagiPath as 'startup' | 'company' | undefined;

/** Closing lines about Rei for the ending screen. */
export function asahinaEpilogue(s: GameState): { title: string; text: string } | null {
  if (!hasMet(s, 'asahina')) return null;
  const bond = bondOf(s, 'asahina');
  if (s.romance.partner === '朝比奈 玲' && s.romance.status === 'dating') {
    return {
      title: '玲は、隣で笑っていた',
      text:
        reiPath(s) === 'abroad'
          ? '卒業式の翌月、玲はロンドンへ発つ。「遠距離、負けないから」 勝ち負けにこだわるところは、最初に会った日から変わらない。'
          : '「四年前の小テスト、本当は悔しかったんでしょ」 式のあと、玲は意地悪く笑った。もう、競う必要はない。',
    };
  }
  if (bond >= 65) {
    return reiPath(s) === 'abroad'
      ? { title: '玲は、夢の続きへ', text: '玲は海外の大学院に進む。空港で別れ際、「次に会うときは、もっと強くなってる」と言った。最高のライバルは、最高の友人にもなった。' }
      : { title: '玲と、同じ景色を', text: '玲は家族と話し合い、自分で選んだ道を歩き始めた。「あなたがいなかったら、ずっと誰かの期待のために走ってた」' };
  }
  if (bond >= 30) return { title: '良きライバルとして', text: '玲とは最後まで成績を競い合った。卒業式で目が合うと、玲は小さく会釈した。それで十分だった。' };
  return { title: '遠い一番', text: '玲とはほとんど話さないまま卒業を迎えた。掲示板に貼られた成績優秀者の名前を見て、少しだけ、もったいなかったと思った。' };
}

/** Closing lines about Kashiwagi for the ending screen. */
export function kashiwagiEpilogue(s: GameState): { title: string; text: string } | null {
  if (!hasMet(s, 'kashiwagi')) return null;
  const bond = bondOf(s, 'kashiwagi');
  if (s.romance.partner === '柏木 遥' && s.romance.status === 'dating') {
    return { title: '先輩は、もう先輩じゃない', text: '卒業式に、社会人一年目の柏木が花束を持って来た。「卒業おめでとう。…これからは、呼び捨てでいいよ」' };
  }
  if (bond >= 60) {
    return kashiwagiPath(s) === 'startup'
      ? { title: '柏木の会社', text: '柏木の会社は、社員十人の小さなチームになった。「いつでも席は空けてある」 卒業祝いのメッセージには、そう書かれていた。' }
      : { title: '頼れる先輩のまま', text: '柏木は社会人二年目。仕事帰りに居酒屋で卒業を祝ってくれた。「学園祭のあの夜、覚えてる？ あれが一番楽しかったな」' };
  }
  return { title: 'あの頃の先輩', text: '柏木とは、卒業してから連絡を取らなくなった。それでも学園祭の季節になると、テントの下で笑っていた先輩の顔を思い出す。' };
}

/** Closing lines about Professor Manabe for the ending screen. */
export function manabeEpilogue(s: GameState): { title: string; text: string } | null {
  if (!hasMet(s, 'manabe')) return null;
  const bond = bondOf(s, 'manabe');
  if (bond >= 60) {
    return {
      title: '真鍋教授の赤ペン',
      text: '最後の面談で、真鍋教授は一冊の本を差し出した。表紙の裏には、見慣れた赤い字。「君の問いは、まだ終わっていない」',
    };
  }
  if (bond >= 30) return { title: '厳しい授業の先生', text: '真鍋教授の講義は、最後まで厳しかった。でも、あの赤ペンのおかげで、レポートの書き方だけは誰にも負けない。' };
  return null;
}

/** Closing lines about Minato for the ending screen. */
export function minatoEpilogue(s: GameState): { title: string; text: string } | null {
  if (!hasMet(s, 'minato')) return null;
  const bond = bondOf(s, 'minato');
  const path = minatoPath(s);
  const promise = s.flags.minatoPromise === true;
  if (path === 'stayed') {
    if (bond >= 70) {
      return {
        title: '卒業式で隣にいたのは、湊だった',
        text: promise
          ? '式が終わると、湊は肩を組んできた。「長野、いつ来る？ 親父が一番いい席空けて待ってるって」 四年前の約束は、まだ有効らしい。'
          : '式が終わると、湊は肩を組んできた。「四年間、ありがとな。お前がいなかったら、俺ここにいなかったよ」 照れくさくて、笑ってごまかした。',
      };
    }
    return {
      title: '湊と、写真を一枚',
      text: '卒業式の人混みの中で湊を見つけ、一枚だけ写真を撮った。「またな」 それだけで十分な気がした。',
    };
  }
  if (path === 'left') {
    if (bond >= 70) {
      return {
        title: '湊は、本当に来てくれた',
        text: '卒業式の会場の外に、慣れないスーツ姿の湊が立っていた。「親父が『恩人の晴れ姿を見てこい』ってさ」 抱えた花束からは、ほんのり出汁の匂いがした。',
      };
    }
    return {
      title: '長野からのメッセージ',
      text: '湊からは「卒業おめでとう」とだけ届いた。添えられていたのは、満席の店の写真。湊は湊の場所で、ちゃんと頑張っている。',
    };
  }
  if (bond < 30) {
    return {
      title: 'いつの間にか、遠くなった',
      text: '湊とはいつの間にか話さなくなっていた。卒業式の会場で見かけた気がしたが、声はかけなかった。',
    };
  }
  return null;
}

/** Every cast member's closing lines, in cast order. */
export function castEpilogues(s: GameState): { id: string; title: string; text: string }[] {
  const all = [
    ['minato', minatoEpilogue(s)],
    ['asahina', asahinaEpilogue(s)],
    ['kashiwagi', kashiwagiEpilogue(s)],
    ['manabe', manabeEpilogue(s)],
  ] as const;
  return all.filter(([, e]) => e !== null).map(([id, e]) => ({ id, ...e! }));
}
