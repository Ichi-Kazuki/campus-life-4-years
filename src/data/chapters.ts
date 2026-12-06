import type { GameTime } from '../types/game';

/** The four years told as eight chapters, one per term. Shown as a title card when the term's classes begin. */
export interface Chapter {
  number: number;
  title: string;
  /** One line of what this chapter is about. */
  lead: string;
}

const CHAPTERS: Chapter[] = [
  { number: 1, title: '新しい世界', lead: '知らない街、知らない顔。ここから四年間が始まる。' },
  { number: 2, title: '自分の居場所', lead: '学園祭の季節。仲間と呼べる人は、もうできただろうか。' },
  { number: 3, title: '広がる可能性', lead: '専門の扉が開く。海の向こうも、少しだけ近く見えてきた。' },
  { number: 4, title: '分かれ道', lead: 'ゼミ、夢、友情。選ぶことは、何かを選ばないことでもある。' },
  { number: 5, title: '夢と現実', lead: '研究、インターン、焦り。理想と自分の距離を知る春。' },
  { number: 6, title: 'それぞれの道', lead: '同じ場所にいた仲間たちが、少しずつ違う方向へ歩き出す。' },
  { number: 7, title: '人生の選択', lead: '進路を決める春。最後の挑戦が待っている。' },
  { number: 8, title: '旅立ち', lead: '卒業まで、あとわずか。四年間の答え合わせをしよう。' },
];

export function chapterOf(t: GameTime): Chapter | undefined {
  return CHAPTERS[(t.year - 1) * 2 + (t.term === 'fall' ? 1 : 0)];
}
