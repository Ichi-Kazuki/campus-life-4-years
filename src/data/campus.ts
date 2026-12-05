import type { GameState } from '../types/game';
import { bondOf, minatoPath } from './cast';

/** Map size in tiles. One tile is 16 px before scaling. */
export const MAP_W = 44;
export const MAP_H = 31;

export type TimeSlot = 'noon' | 'afternoon' | 'night';
export const SLOT_LABEL: Record<TimeSlot, string> = { noon: '昼', afternoon: '放課後', night: '夜' };

export type LocationId =
  | 'library'
  | 'lecture'
  | 'lab'
  | 'cafeteria'
  | 'circle'
  | 'intl'
  | 'career'
  | 'gym'
  | 'cafe'
  | 'gate'
  | 'board';

export interface Building {
  id: LocationId;
  name: string;
  /** Footprint in tiles. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Door tile (the tile the player stands on to enter). */
  door: { x: number; y: number };
  wall: string;
  roof: string;
  /** Actions offered inside, in order. Only those visible to the player are shown. */
  actions: string[];
  /** One line shown when entering. */
  flavor: string;
}

export const BUILDINGS: Building[] = [
  {
    id: 'library',
    name: '図書館',
    x: 2,
    y: 2,
    w: 10,
    h: 7,
    door: { x: 7, y: 9 },
    wall: '#E8DCC4',
    roof: '#3A6EA5',
    actions: ['library', 'study', 'cert', 'thesis', 'grad_prep', 'civil_prep'],
    flavor: '静かな閲覧室。ページをめくる音だけが聞こえる。',
  },
  {
    id: 'lecture',
    name: '講義棟',
    x: 15,
    y: 1,
    w: 14,
    h: 7,
    door: { x: 22, y: 8 },
    wall: '#EDE6DA',
    roof: '#1C2B3A',
    actions: ['study'],
    flavor: '空き教室がいくつか開いている。授業の合間に自習する学生がちらほら。',
  },
  {
    id: 'lab',
    name: '研究棟',
    x: 32,
    y: 2,
    w: 10,
    h: 7,
    door: { x: 37, y: 9 },
    wall: '#DDE3E8',
    roof: '#5E6B78',
    actions: ['office_hours', 'research', 'thesis'],
    flavor: '廊下に教授たちの名札が並んでいる。ドアの向こうからコーヒーの香り。',
  },
  {
    id: 'cafeteria',
    name: '学食',
    x: 2,
    y: 13,
    w: 9,
    h: 6,
    door: { x: 6, y: 19 },
    wall: '#F3E3CC',
    roof: '#E07A3F',
    actions: ['friends', 'crush', 'date'],
    flavor: '揚げ物と味噌汁の匂い。窓際の席はいつも埋まっている。',
  },
  {
    id: 'circle',
    name: 'サークル棟',
    x: 33,
    y: 13,
    w: 9,
    h: 6,
    door: { x: 37, y: 19 },
    wall: '#EADFEF',
    roof: '#7A5AA6',
    actions: ['circle', 'friends', 'volunteer'],
    flavor: 'どこかの部室からギターの音。廊下には手作りのポスターが貼られている。',
  },
  {
    id: 'intl',
    name: '国際交流センター',
    x: 2,
    y: 23,
    w: 9,
    h: 5,
    door: { x: 6, y: 22 },
    wall: '#DCEBE6',
    roof: '#2F7F86',
    actions: ['english', 'abroad_prep', 'ex_friends'],
    flavor: '各国の言葉が飛び交うラウンジ。留学説明会のチラシが置いてある。',
  },
  {
    id: 'career',
    name: 'キャリアセンター',
    x: 13,
    y: 23,
    w: 7,
    h: 5,
    door: { x: 16, y: 22 },
    wall: '#E1EADF',
    roof: '#2F7A5B',
    actions: ['jobhunt', 'intern', 'startup_prep', 'skill'],
    flavor: '求人票と企業パンフレットの棚。スーツ姿の先輩が面接練習をしている。',
  },
  {
    id: 'gym',
    name: 'スポーツセンター',
    x: 24,
    y: 23,
    w: 7,
    h: 5,
    door: { x: 27, y: 22 },
    wall: '#E4E9EC',
    roof: '#C0533A',
    actions: ['gym'],
    flavor: 'ボールの弾む音と掛け声。トレーニング室は意外と空いている。',
  },
  {
    id: 'cafe',
    name: 'カフェ（バイト先）',
    x: 34,
    y: 23,
    w: 8,
    h: 5,
    door: { x: 37, y: 22 },
    wall: '#F1E3C8',
    roof: '#8A6A4A',
    actions: ['job', 'hobby'],
    flavor: '大学前のカフェ。店長が「今日も頼むよ」と手を振った。',
  },
];

/** The main gate: going home ends the week. */
export const GATE = { x: 22, y: 30 };
/** The bulletin board in the plaza: this phase's opportunities. */
export const BOARD = { x: 19, y: 12 };
/** The fountain in the middle of the plaza (solid). */
export const FOUNTAIN = { x: 21, y: 14, w: 3, h: 3 };

/** Where the player starts each week. */
export const START = { x: 22, y: 28 };

export function slotOf(used: number, free: number): TimeSlot {
  if (free <= 0) return 'night';
  const r = used / free;
  if (r < 0.34) return 'noon';
  if (r < 0.75) return 'afternoon';
  return 'night';
}

// ───────────────────────── People on campus ─────────────────────────

export interface Spot {
  x: number;
  y: number;
}

/** Where Minato is at each time of day (null = not on campus). */
export function minatoSpot(s: GameState, slot: TimeSlot): Spot | null {
  if (!(s.bonds.minato !== undefined) || minatoPath(s) === 'left' || s.flags.abroadNow === true) return null;
  if (slot === 'noon') return { x: 8, y: 21 };
  if (slot === 'afternoon') return { x: 35, y: 21 };
  return { x: 24, y: 26 };
}

/** The professor is in the lab building's doorway only after classes. */
export function professorSpot(_s: GameState, slot: TimeSlot): Spot | null {
  return slot === 'afternoon' ? { x: 39, y: 10 } : null;
}

/** Things Minato says when you talk to him, by how close you are and where his story is. */
export function minatoLines(s: GameState, slot: TimeSlot): string[] {
  const bond = bondOf(s, 'minato');
  const path = minatoPath(s);
  const year = s.time.year;
  const lines: string[] = [];
  if (slot === 'noon') lines.push('「今日の日替わり、また唐揚げだって。三日連続だぜ？ 最高かよ」', '「午後の授業、眠くなるやつだ…。お前ノート頼むな」');
  if (slot === 'afternoon') lines.push('「サークル寄ってく？ 先輩がピザ頼むって」', '「この時間のキャンパス、なんか好きなんだよな。夕焼けがさ」');
  if (slot === 'night') lines.push('「コンビニ寄って帰ろうぜ。新作のプリン出てた」', '「夜のキャンパスって、ちょっと別の場所みたいだよな」');
  if (bond >= 40) lines.push('「お前と話してると、なんか落ち着くわ」');
  if (bond >= 65) lines.push('「長野の親父がさ、お前の話すると『会ってみたい』って言うんだよ」');
  if (year === 1 && s.time.term === 'spring') lines.push('「東京って、電車乗るだけで疲れない？ 俺まだ慣れねえ」');
  if (year === 2 && s.flags.minatoVisited === true) lines.push('「この前は来てくれて、ありがとな。…ちょっと救われた」');
  if (path === 'stayed') lines.push('「奨学金のレポート、また出さなきゃ。でも、ここにいられるなら安いもんだ」');
  if (year >= 3) lines.push('「卒業したら、こうやってダラダラ話すのもなくなるのかな」');
  return lines;
}

export const PROFESSOR_LINES = [
  '「やあ。質問があれば、いつでも研究室においで」',
  '「授業の内容、ちゃんとついてこられているかな？ 分からないところは放っておかないようにね」',
  '「大学の四年間は短いよ。興味の向くものには、とことん首を突っ込みなさい」',
];
