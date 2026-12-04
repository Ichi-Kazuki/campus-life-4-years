import { BALANCE, STAT_KEYS } from '../config/balance';
import { getCast } from '../data/cast';
import type { Effects } from '../types/content';
import type { GameState, ProgressKey } from '../types/game';
import type { Rng } from './rng';
import type { DeltaTracker } from './stats';
import { addProgress, addStat, diminishing, GROWTH_STATS } from './stats';
import { addLog } from './history';
import { applyTaskEffort } from './tasks';
import { absWeek } from './time';

/** Applies declarative effects to a draft state. Returns extra lines to show to the player. */
export function applyEffects(s: GameState, e: Effects | undefined, rng: Rng, tracker?: DeltaTracker): string[] {
  if (!e) return [];
  const extra: string[] = [];

  if (e.stats) {
    for (const key of STAT_KEYS) {
      const v = e.stats[key];
      if (v === undefined || v === 0) continue;
      const growth = v > 0 && GROWTH_STATS.includes(key);
      addStat(s, key, growth ? v * BALANCE.events.growthScale * diminishing(key, s.stats[key]) : v, tracker);
    }
  }
  if (e.progress) {
    for (const [k, v] of Object.entries(e.progress) as [ProgressKey, number][]) addProgress(s, k, v);
  }
  if (e.flags) Object.assign(s.flags, e.flags);
  if (e.clearFlags) for (const f of e.clearFlags) delete s.flags[f];
  if (e.counters) {
    for (const [k, v] of Object.entries(e.counters)) s.counters[k] = (s.counters[k] ?? 0) + v;
  }
  if (e.understanding) {
    for (const a of s.active) a.understanding = Math.min(100, Math.max(0, a.understanding + e.understanding));
  }
  if (e.taskEffort) {
    const { completed } = applyTaskEffort(s, e.taskEffort);
    if (completed > 0) extra.push(`課題を${completed}件片付けた`);
  }
  if (e.apModifier) s.apModifier += e.apModifier;
  if (e.bonds) {
    for (const [id, v] of Object.entries(e.bonds)) {
      s.bonds[id] = Math.min(100, Math.max(0, (s.bonds[id] ?? 0) + v));
      const name = getCast(id)?.name;
      if (name && v !== 0) extra.push(v >= 10 ? `${name}との距離がぐっと縮まった` : v > 0 ? `${name}との距離が少し縮まった` : `${name}との間に、少し距離ができた`);
    }
  }
  if (e.schedule) {
    const now = absWeek(s.time);
    for (const sch of e.schedule) s.scheduled.push({ eventId: sch.eventId, at: now + sch.inWeeks });
  }
  if (e.log) addLog(s, e.log, 'event');
  if (e.run) {
    const line = e.run(s, rng);
    if (line) extra.push(line);
  }
  return extra;
}
