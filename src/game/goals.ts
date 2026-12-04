import { getGoal, GOALS } from '../data/goals';
import type { GoalProgress } from '../types/content';
import type { GameState } from '../types/game';
import type { Rng } from './rng';
import { applyEffects } from './effects';
import { addLog } from './history';

const CHOICES = 3;

/** Offers the term's goal candidates. Called when a term's classes begin. */
export function offerGoals(s: GameState, rng: Rng): void {
  const pool = GOALS.filter((g) => !g.when || g.when(s)).map((g) => g.id);
  const choices: string[] = [];
  while (choices.length < CHOICES && pool.length > 0) {
    const i = rng.int(0, pool.length - 1);
    choices.push(pool.splice(i, 1)[0]!);
  }
  s.goal = { choices, id: null, base: {} };
}

export function chooseGoal(s: GameState, id: string): void {
  if (s.phase !== 'planning' || !s.goal.choices.includes(id)) return;
  const g = getGoal(id);
  if (!g) return;
  s.goal = { choices: [], id, base: g.baseline(s) };
}

/** True while the player still has to pick this term's goal. */
export function goalPending(s: GameState): boolean {
  return s.phase === 'planning' && s.goal.id === null && s.goal.choices.length > 0;
}

export function goalProgress(s: GameState): GoalProgress | null {
  const g = getGoal(s.goal.id);
  return g ? g.progress(s, s.goal.base) : null;
}

/** Checks the term goal when grades come in. Returns a line for the results screen. */
export function settleGoal(s: GameState, rng: Rng, term: { gpa: number | null; allPassed: boolean; missed: number }): string | null {
  const g = getGoal(s.goal.id);
  const base = s.goal.base;
  s.goal = { choices: [], id: null, base: {} };
  if (!g) return null;
  if (g.achieved(s, base, term)) {
    applyEffects(s, g.reward, rng);
    s.counters.goalsAchieved = (s.counters.goalsAchieved ?? 0) + 1;
    addLog(s, `学期目標「${g.title}」を達成した`, 'milestone');
    return `学期目標「${g.title}」を達成した。${g.rewardText}`;
  }
  s.counters.goalsMissed = (s.counters.goalsMissed ?? 0) + 1;
  return `学期目標「${g.title}」には届かなかった`;
}
