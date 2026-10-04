import type { GameState, LogEntry } from '../types/game';
import { cumulativeGpa } from './grades';
import { termIndex } from './time';

export interface TermGpa {
  label: string;
  term: number | null;
  cumulative: number | null;
}

export function termGpaSeries(s: GameState): TermGpa[] {
  const out: TermGpa[] = [];
  const max = Math.max(-1, ...s.records.map((r) => termIndex(r)));
  for (let idx = 0; idx <= max; idx++) {
    const recs = s.records.filter((r) => termIndex(r) === idx);
    const upTo = s.records.filter((r) => termIndex(r) <= idx);
    out.push({
      label: `${Math.floor(idx / 2) + 1}${idx % 2 === 0 ? '春' : '秋'}`,
      term: cumulativeGpa(recs),
      cumulative: cumulativeGpa(upTo),
    });
  }
  return out;
}

/** Log entries worth showing on a timeline (skips routine achievement spam). */
export function highlights(s: GameState, limit = 40): LogEntry[] {
  return s.log.filter((l) => l.kind !== 'achievement').slice(-limit);
}
