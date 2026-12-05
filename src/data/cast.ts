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
