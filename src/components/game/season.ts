import type { GameTime } from '../../types/game';

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export function seasonOf(time: GameTime | null): Season {
  if (!time) return 'spring';
  if (time.term === 'spring') return time.week <= 5 ? 'spring' : 'summer';
  return time.week <= 5 ? 'fall' : 'winter';
}

export const SEASON_LABEL: Record<Season, string> = { spring: '春', summer: '初夏', fall: '秋', winter: '冬' };
