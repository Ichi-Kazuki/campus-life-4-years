import { BALANCE } from '../config/balance';
import { ACTIONS, getAction } from '../data/actions';
import { getCourse } from '../data/courses';
import type { ActionDef } from '../types/content';
import type { GameState, ProgressKey, StatKey } from '../types/game';
import type { Rng } from './rng';
import type { DeltaTracker } from './stats';
import { addProgress, addStat, diminishing, modMultiplier, staminaMultiplier, stressMultiplier } from './stats';
import { applyTaskEffort } from './tasks';

export function isAbroad(s: GameState): boolean {
  return s.flags.abroadNow === true;
}

export function actionVisible(a: ActionDef, s: GameState): boolean {
  if (a.abroadOnly) return isAbroad(s);
  return true;
}

export function actionAvailable(a: ActionDef, s: GameState): boolean {
  if (a.abroadOnly) return isAbroad(s);
  if (isAbroad(s) && !a.abroad) return false;
  return !a.available || a.available(s);
}

export function visibleActions(s: GameState): ActionDef[] {
  return ACTIONS.filter((a) => actionVisible(a, s));
}

export function planCost(plan: string[]): number {
  return plan.reduce((sum, id) => sum + (getAction(id)?.cost ?? 0), 0);
}

export function learnMultiplier(s: GameState): number {
  return BALANCE.study.learnBase + (s.stats.academic / 100) * BALANCE.study.learnScale;
}

/** Efficiency drops when exhausted or overwhelmed. */
export function conditionEfficiency(s: GameState): number {
  let eff = 1;
  if (s.stats.stamina < BALANCE.study.lowStaminaThreshold) eff *= BALANCE.study.lowStaminaEfficiency;
  if (s.stats.stress > BALANCE.study.highStressThreshold) eff *= BALANCE.study.highStressEfficiency;
  return eff;
}

export function wagePerShift(s: GameState): number {
  return BALANCE.money.wagePerShift + (BALANCE.money.wageSkillBonus * s.stats.skill) / 100;
}

/** Adds understanding to active courses, weighted toward the weakest and hardest ones. */
export function distributeUnderstanding(s: GameState, points: number, focus = false): void {
  if (s.active.length === 0 || points <= 0) return;
  if (focus) {
    const weakest = [...s.active].sort((a, b) => a.understanding - b.understanding)[0];
    weakest.understanding = Math.min(100, weakest.understanding + points);
    return;
  }
  const weights = s.active.map((a) => Math.max(5, 105 - a.understanding) * (getCourse(a.courseId).difficulty / 3));
  const total = weights.reduce((x, y) => x + y, 0);
  // Each course gains about points × spreadFactor on average, more for weak and hard ones.
  const pool = points * s.active.length * BALANCE.study.spreadFactor;
  s.active.forEach((a, i) => {
    a.understanding = Math.min(100, a.understanding + (pool * weights[i]) / total);
  });
}

export interface PlanOutcome {
  earned: number;
  tasksCompleted: number;
  notes: string[];
}

export function applyPlan(s: GameState, rng: Rng, tracker: DeltaTracker): PlanOutcome {
  const out: PlanOutcome = { earned: 0, tasksCompleted: 0, notes: [] };
  const stressMult = stressMultiplier(s);
  const staminaMult = staminaMultiplier(s);

  for (const id of s.plan) {
    const a = getAction(id);
    if (!a || !actionAvailable(a, s)) continue;
    const variance = 1 + rng.range(-BALANCE.study.actionVariance, BALANCE.study.actionVariance);
    const mult = modMultiplier(s, a.tags) * conditionEfficiency(s) * variance;
    const restMult = modMultiplier(s, ['rest']);

    for (const [k, raw] of Object.entries(a.stats ?? {}) as [StatKey, number][]) {
      if (raw === 0) continue;
      let v = raw;
      if (k === 'money') v = raw;
      else if (k === 'stamina') v = raw < 0 ? raw * staminaMult : raw * restMult;
      else if (k === 'stress') v = raw > 0 ? raw * stressMult : raw * mult;
      else if (raw > 0) v = raw * mult * diminishing(k, s.stats[k]);
      addStat(s, k, v, tracker);
    }
    for (const [k, v] of Object.entries(a.progress ?? {}) as [ProgressKey, number][]) {
      addProgress(s, k, v * mult);
    }
    if (a.studyPower) {
      distributeUnderstanding(s, a.studyPower * learnMultiplier(s) * mult, a.studyFocus);
    }
    if (a.taskEffort) {
      const { completed, leftover } = applyTaskEffort(s, a.taskEffort);
      out.tasksCompleted += completed;
      if (leftover > 0) distributeUnderstanding(s, leftover * 2.5 * learnMultiplier(s));
    }
    if (a.wage) {
      const earned = Math.round(wagePerShift(s) * rng.range(0.92, 1.08));
      addStat(s, 'money', earned, tracker);
      s.totalEarned += earned;
      out.earned += earned;
    }
    if (a.counter) s.counters[a.counter] = (s.counters[a.counter] ?? 0) + 1;
    if (id === 'date') s.romance.weeksSinceDate = 0;
    if (a.flavor && rng.chance(0.18)) out.notes.push(rng.pick(a.flavor));
  }
  return out;
}

/** Removes plan entries that are no longer valid or affordable. */
export function sanitizePlan(s: GameState, freeAp: number): string[] {
  const kept: string[] = [];
  let cost = 0;
  for (const id of s.plan) {
    const a = getAction(id);
    if (!a || !actionAvailable(a, s)) continue;
    if (cost + a.cost > freeAp) break;
    kept.push(id);
    cost += a.cost;
  }
  return kept;
}
