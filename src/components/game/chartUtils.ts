import { BALANCE } from '../../config/balance';
import type { StatKey } from '../../types/game';

const W = BALANCE.time.weeksPerTerm;

/** Label for an absolute week index on chart axes and tooltips. */
export function tLabel(t: number): string {
  const idx = Math.min(7, Math.floor(t / W));
  const week = t % W;
  return `${Math.floor(idx / 2) + 1}年${idx % 2 === 0 ? '春' : '秋'}${week > 0 ? ` ${week}週` : ''}`;
}

/** The five core stats over four years. Order is fixed so each stat keeps its colour. */
export const GROWTH_KEYS: StatKey[] = ['academic', 'social', 'career', 'english', 'skill'];
