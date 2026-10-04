import { getDepartment, getPersonality } from '../data/characters';
import type { ModTag } from '../types/content';
import type { GameState, ProgressKey, StatKey } from '../types/game';

export type DeltaTracker = Partial<Record<StatKey, number>>;

export function clampStat(key: StatKey, value: number): number {
  if (key === 'money') return Math.round(value);
  return Math.min(100, Math.max(0, value));
}

export function addStat(s: GameState, key: StatKey, delta: number, tracker?: DeltaTracker): number {
  const before = s.stats[key];
  const after = clampStat(key, before + delta);
  s.stats[key] = after;
  const applied = after - before;
  if (tracker && applied !== 0) tracker[key] = (tracker[key] ?? 0) + applied;
  return applied;
}

export function addProgress(s: GameState, key: ProgressKey, delta: number): void {
  const r = s.progress[key] / 100;
  const scaled = delta > 0 && key !== 'affection' ? delta * (1 - r * r * 0.5) : delta;
  s.progress[key] = Math.min(100, Math.max(0, s.progress[key] + scaled));
}

/** Combined personality × department multiplier for a set of tags (averaged across tags). */
export function modMultiplier(s: GameState, tags: ModTag[]): number {
  if (tags.length === 0) return 1;
  const p = getPersonality(s.player.personalityId);
  const d = getDepartment(s.player.departmentId);
  const total = tags.reduce((sum, t) => sum + (p.mods[t] ?? 1) * (d.mods[t] ?? 1), 0);
  return total / tags.length;
}

export const GROWTH_STATS: StatKey[] = ['academic', 'english', 'skill', 'career', 'reputation', 'social'];

/** Growth slows as a stat approaches its cap, so maxing everything is not possible. */
export function diminishing(key: StatKey, current: number): number {
  if (!GROWTH_STATS.includes(key)) return 1;
  const r = Math.max(0, current) / 100;
  return Math.max(0.08, 1 - Math.pow(r, 1.6) * (key === 'academic' ? 0.9 : 0.85));
}

export function stressMultiplier(s: GameState): number {
  return getPersonality(s.player.personalityId).stressMult;
}

export function staminaMultiplier(s: GameState): number {
  return getPersonality(s.player.personalityId).staminaMult;
}

/** TOEIC-equivalent score for display. */
export function toeicScore(english: number): number {
  return Math.min(990, Math.round((200 + english * 7.9) / 5) * 5);
}

/** TOEFL iBT-equivalent score for display. */
export function toeflScore(english: number): number {
  return Math.min(120, Math.round(english * 1.18));
}
