import { BALANCE } from '../config/balance';
import { getOpportunity, OPPORTUNITIES } from '../data/opportunities';
import type { OpportunityDef } from '../types/content';
import type { GameState } from '../types/game';
import type { Rng } from './rng';
import type { DeltaTracker } from './stats';
import { applyEffects } from './effects';
import { addLog } from './history';
import { absWeek } from './time';

const logKey = (id: string) => `opp:${id}`;

function eligible(o: OpportunityDef, s: GameState): boolean {
  const abroad = s.flags.abroadNow === true;
  if (abroad && o.abroad !== 'ok') return false;
  if (o.once && s.eventLog[logKey(o.id)] !== undefined) return false;
  const last = s.eventLog[logKey(o.id)];
  const cooldownWeeks = (o.cooldown ?? BALANCE.opportunities.cooldownPhases) * BALANCE.time.weeksPerPhase;
  if (last !== undefined && absWeek(s.time) - last < cooldownWeeks) return false;
  return !o.when || o.when(s);
}

/** Offers this phase's opportunities. Called at the start of every phase. */
export function rollOpportunities(s: GameState, rng: Rng): void {
  s.opportunities = { offered: [], taken: [] };
  const pool = OPPORTUNITIES.filter((o) => eligible(o, s)).map((o) => ({
    item: o,
    weight: o.weight === undefined ? 1 : typeof o.weight === 'number' ? o.weight : o.weight(s),
  }));
  const count = Math.min(BALANCE.opportunities.offered, pool.length);
  for (let i = 0; i < count; i += 1) {
    const live = pool.filter((p) => p.weight > 0);
    if (live.length === 0) break;
    const pick = rng.weighted(live);
    s.opportunities.offered.push(pick.id);
    pool.splice(pool.findIndex((p) => p.item.id === pick.id), 1);
  }
}

/** Weekly AP taken by the opportunities accepted this phase. */
export function opportunityCost(s: GameState): number {
  return s.opportunities.taken.reduce((n, id) => n + (getOpportunity(id)?.cost ?? 0), 0);
}

export function canTake(s: GameState, id: string, freeAfterPlan: number): boolean {
  const o = getOpportunity(id);
  if (!o || !s.opportunities.offered.includes(id) || s.opportunities.taken.includes(id)) return false;
  if (s.opportunities.taken.length >= BALANCE.opportunities.maxTaken) return false;
  return o.cost <= freeAfterPlan;
}

/** Applies taken and declined opportunities at the end of the phase. Returns lines for the report. */
export function settleOpportunities(s: GameState, rng: Rng, tracker: DeltaTracker): string[] {
  const notes: string[] = [];
  const now = absWeek(s.time);
  for (const id of s.opportunities.offered) {
    const o = getOpportunity(id);
    if (!o) continue;
    if (s.opportunities.taken.includes(id)) {
      notes.push(o.result, ...applyEffects(s, o.effects, rng, tracker));
      s.eventLog[logKey(id)] = now;
      s.counters.opportunities = (s.counters.opportunities ?? 0) + 1;
      addLog(s, o.result, 'event');
    } else if (o.declined) {
      applyEffects(s, o.declined.effects, rng, tracker);
      notes.push(o.declined.note);
      // A declined chance comes back sooner than a taken one.
      s.eventLog[logKey(id)] = now - BALANCE.time.weeksPerPhase;
    } else {
      s.eventLog[logKey(id)] = now - BALANCE.time.weeksPerPhase;
    }
  }
  s.opportunities = { offered: [], taken: [] };
  return notes;
}
