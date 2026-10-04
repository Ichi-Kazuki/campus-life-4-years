import { ACHIEVEMENTS } from '../data/achievements';
import type { GameState } from '../types/game';
import { addLog } from './history';

/** Unlocks any newly satisfied achievements on the draft and returns their ids. */
export function checkAchievements(s: GameState): string[] {
  const unlocked: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (s.achievements.includes(a.id)) continue;
    if (a.check(s)) {
      s.achievements.push(a.id);
      unlocked.push(a.id);
      addLog(s, `実績「${a.title}」を獲得`, 'achievement');
    }
  }
  return unlocked;
}
