import { BALANCE } from '../config/balance';
import { ARCHETYPES, ENDINGS } from '../data/endings';
import type { EndingDef } from '../types/content';
import type { EndingResult, GameState } from '../types/game';
import { cumulativeGpa, earnedCredits } from './grades';

const TIER_BONUS: Record<EndingDef['tier'], number> = {
  legendary: 22,
  great: 16,
  good: 11,
  neutral: 5,
  bitter: 0,
};

export function determineEnding(s: GameState): EndingDef {
  return [...ENDINGS].sort((a, b) => b.priority - a.priority).find((e) => e.condition(s)) ?? ENDINGS[ENDINGS.length - 1];
}

export function archetypeOf(s: GameState): string {
  let best = ARCHETYPES[ARCHETYPES.length - 1];
  let bestScore = -Infinity;
  for (const a of ARCHETYPES) {
    const score = a.match(s);
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  return best.id;
}

export function finalScore(s: GameState, ending: EndingDef): number {
  const gpa = cumulativeGpa(s.records) ?? 0;
  const core = (['academic', 'social', 'career', 'english', 'skill'] as const).reduce((sum, k) => sum + s.stats[k], 0) / 5;
  const score =
    (gpa / 4) * 100 * 0.2 +
    core * 0.32 +
    s.stats.happiness * 0.18 +
    (100 - s.stats.stress) * 0.06 +
    TIER_BONUS[ending.tier] +
    Math.min(8, s.achievements.length * 0.4);
  return Math.round(Math.min(100, Math.max(0, score)));
}

export function rankOf(score: number): EndingResult['rank'] {
  const r = BALANCE.rank;
  if (score >= r.S) return 'S';
  if (score >= r.A) return 'A';
  if (score >= r.B) return 'B';
  if (score >= r.C) return 'C';
  return 'D';
}

export function finalizeGame(s: GameState): void {
  const ending = determineEnding(s);
  const score = finalScore(s, ending);
  s.ending = {
    endingId: ending.id,
    rank: rankOf(score),
    score,
    archetypeId: archetypeOf(s),
    finalGpa: cumulativeGpa(s.records),
    credits: earnedCredits(s.records),
  };
  s.phase = 'ending';
  s.eventQueue = [];
}
