import { BALANCE } from '../config/balance';
import { getPersonality } from '../data/characters';
import { EVENTS, getEvent } from '../data/events';
import type { EventChoice, GameEvent, Weight } from '../types/content';
import type { EventResolution, GameState } from '../types/game';
import type { Rng } from './rng';
import type { DeltaTracker } from './stats';
import { applyEffects } from './effects';
import { absWeek, phaseWeeks } from './time';

const weightOf = (w: Weight | undefined, s: GameState, fallback = 10) =>
  w === undefined ? fallback : typeof w === 'number' ? w : w(s);

function abroadAllowed(ev: GameEvent, s: GameState): boolean {
  const abroad = s.flags.abroadNow === true;
  if (ev.abroad === 'only') return abroad;
  if (abroad) return ev.abroad === 'ok' || ev.chainOnly === true || ev.fixed !== undefined;
  return true;
}

export function isEligible(ev: GameEvent, s: GameState): boolean {
  if (!abroadAllowed(ev, s)) return false;
  if (ev.when && !ev.when(s)) return false;
  const last = s.eventLog[ev.id];
  if (last !== undefined) {
    if (ev.once) return false;
    const cooldown = ev.cooldown ?? BALANCE.events.defaultCooldown;
    if (absWeek(s.time) - last < cooldown) return false;
  }
  return true;
}

/** Fixed events fire at the start of the phase that contains their week. */
function fixedMatches(ev: GameEvent, s: GameState): boolean {
  const f = ev.fixed;
  if (!f) return false;
  const { start, end } = phaseWeeks(s.time.week);
  return (f.year === undefined || f.year === s.time.year) && (f.term === undefined || f.term === s.time.term) && f.week >= start && f.week <= end;
}

function enqueue(s: GameState, id: string): void {
  if (s.eventQueue.includes(id)) return;
  s.eventQueue.push(id);
  s.eventLog[id] = absWeek(s.time);
}

/** Queues the events that happen during the phase starting now. */
export function rollEvents(s: GameState, rng: Rng): void {
  const now = absWeek(s.time);
  const phaseEnd = now + (phaseWeeks(s.time.week).end - s.time.week);
  const max = BALANCE.events.maxPerPhase;

  for (const ev of EVENTS) {
    if (ev.fixed && fixedMatches(ev, s) && (!ev.when || ev.when(s)) && abroadAllowed(ev, s) && s.eventLog[ev.id] !== now) {
      enqueue(s, ev.id);
    }
  }

  const due = s.scheduled.filter((x) => x.at <= phaseEnd);
  s.scheduled = s.scheduled.filter((x) => x.at > phaseEnd);
  for (const d of due) {
    const ev = getEvent(d.eventId);
    if (ev && (!ev.when || ev.when(s))) enqueue(s, ev.id);
  }

  if (s.eventQueue.length >= max) return;
  const rate = getPersonality(s.player.personalityId).eventRate;
  const chances = BALANCE.events.phaseChances.map((c, i) => c + rate / (i + 1));
  for (const chance of chances) {
    if (s.eventQueue.length >= max || !rng.chance(chance)) break;
    const pool = EVENTS.filter((ev) => !ev.fixed && !ev.chainOnly && !s.eventQueue.includes(ev.id) && isEligible(ev, s));
    if (pool.length === 0) break;
    const picked = rng.weighted(pool.map((ev) => ({ item: ev, weight: weightOf(ev.weight, s) })));
    enqueue(s, picked.id);
  }
}

/** Queues an engine-triggered event (burnout, collapse…) if it is off cooldown. */
export function triggerEvent(s: GameState, id: string, cooldown: number): void {
  const last = s.eventLog[id];
  if (last !== undefined && absWeek(s.time) - last < cooldown) return;
  enqueue(s, id);
}

export function eventText(ev: GameEvent, s: GameState): string {
  return typeof ev.text === 'function' ? ev.text(s) : ev.text;
}

export function choiceAvailable(choice: EventChoice, s: GameState): boolean {
  return !choice.requires || choice.requires(s);
}

export function resolveEvent(s: GameState, choiceIndex: number, rng: Rng): EventResolution | null {
  const id = s.eventQueue[0];
  const ev = id ? getEvent(id) : undefined;
  if (!ev) {
    s.eventQueue.shift();
    return null;
  }
  const choice = ev.choices[choiceIndex];
  if (!choice || !choiceAvailable(choice, s)) return null;

  const outcome = rng.weighted(choice.outcomes.map((o) => ({ item: o, weight: weightOf(o.weight, s, 1) })));
  const tracker: DeltaTracker = {};
  const extra = applyEffects(s, outcome.effects, rng, tracker);
  s.eventQueue.shift();

  const resolution: EventResolution = {
    eventId: ev.id,
    choiceLabel: choice.label,
    text: outcome.text,
    tone: outcome.tone ?? 'neutral',
    deltas: tracker,
    extra,
    mood: outcome.mood,
  };
  s.lastResolution = resolution;
  return resolution;
}
