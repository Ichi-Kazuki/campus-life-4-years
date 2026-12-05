/**
 * Public game API. Every function takes a state and returns a new state; inputs are never mutated.
 * The seeded RNG state travels inside the GameState.
 */
import type { CareerPath, EventResolution, GameState } from '../types/game';
import { createRng, type Rng } from './rng';
import { checkAchievements } from './achievements';
import { acceptOffer, setCareerPath, setEntries } from './career';
import { weeklyAp } from './courses';
import { resolveEvent } from './events';
import { takeExams } from './exams';
import { advanceWalkWeek, advanceWeek } from './week';
import { talk } from './campus';
import { confirmRegistration, continueFromResults, dropOut, finishVacation, type VacationOutcome } from './term';
import { planCost, sanitizePlan } from './actions';
import { getAction } from '../data/actions';
import { canTake } from './opportunities';
import { chooseGoal } from './goals';

export interface StepResult<T = undefined> {
  state: GameState;
  unlocked: string[];
  data?: T;
}

function step<T = undefined>(state: GameState, fn: (draft: GameState, rng: Rng) => T): StepResult<T> {
  const draft = structuredClone(state);
  const rng = createRng(draft.rng);
  const data = fn(draft, rng);
  if (draft.flags.dropout === true && draft.phase !== 'ending') dropOut(draft);
  draft.rng = rng.state();
  draft.updatedAt = Date.now();
  const unlocked = checkAchievements(draft);
  return { state: draft, unlocked, data };
}

export const Game = {
  confirmRegistration: (s: GameState, ids: string[]) => step(s, (d, rng) => confirmRegistration(d, ids, rng)),

  addAction: (s: GameState, actionId: string) =>
    step(s, (d) => {
      const a = getAction(actionId);
      if (!a || d.phase !== 'planning') return;
      if (planCost(d.plan) + a.cost <= weeklyAp(d).free) d.plan.push(actionId);
    }),

  removeActionAt: (s: GameState, index: number) =>
    step(s, (d) => {
      d.plan.splice(index, 1);
    }),

  clearPlan: (s: GameState) =>
    step(s, (d) => {
      d.plan = [];
    }),

  toggleOpportunity: (s: GameState, id: string) =>
    step(s, (d) => {
      if (d.phase !== 'planning') return;
      const taken = d.opportunities.taken;
      if (taken.includes(id)) {
        d.opportunities.taken = taken.filter((x) => x !== id);
        return;
      }
      if (canTake(d, id, weeklyAp(d).free - planCost(d.plan))) taken.push(id);
    }),

  chooseGoal: (s: GameState, id: string) => step(s, (d) => chooseGoal(d, id)),

  toggleSkip: (s: GameState, courseId: string) =>
    step(s, (d) => {
      const c = d.active.find((a) => a.courseId === courseId);
      if (!c) return;
      c.skip = !c.skip;
      d.plan = sanitizePlan(d, weeklyAp(d).free);
    }),

  advanceWalkWeek: (s: GameState) => step(s, (d, rng) => advanceWalkWeek(d, rng)),

  talk: (s: GameState, id: string) => step(s, (d, rng) => talk(d, id, rng)),

  advanceWeek: (s: GameState) =>
    step(s, (d, rng) => {
      advanceWeek(d, rng);
      d.plan = sanitizePlan(d, weeklyAp(d).free);
    }),

  resolveEvent: (s: GameState, choiceIndex: number) =>
    step<EventResolution | null>(s, (d, rng) => {
      const res = resolveEvent(d, choiceIndex, rng);
      d.plan = sanitizePlan(d, weeklyAp(d).free);
      return res;
    }),

  takeExams: (s: GameState, prep: Record<string, number>, allNighter: boolean) =>
    step(s, (d, rng) => takeExams(d, prep, allNighter, rng)),

  continueFromResults: (s: GameState) => step(s, (d) => continueFromResults(d)),

  finishVacation: (s: GameState, picks: string[]) =>
    step<VacationOutcome | null>(s, (d, rng) => finishVacation(d, picks, rng)),

  popCeremony: (s: GameState) =>
    step(s, (d) => {
      d.ceremonies.shift();
    }),

  clearResolution: (s: GameState) =>
    step(s, (d) => {
      d.lastResolution = null;
    }),

  setCareerPath: (s: GameState, path: CareerPath) => step(s, (d) => setCareerPath(d, path)),
  setEntries: (s: GameState, ids: string[]) => step(s, (d) => setEntries(d, ids)),
  acceptOffer: (s: GameState, companyId: string) => step(s, (d) => acceptOffer(d, companyId)),
};

export { createGame } from './newGame';
