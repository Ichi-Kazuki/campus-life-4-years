import type { GameState } from '../types/game';
import { applyEffects } from './effects';
import type { Rng } from './rng';
import { absWeek } from './time';

const talkKey = (id: string) => `talk:${id}`;

/** True if the player has not talked to this person yet this week. */
export function canTalkFor(s: GameState, id: string): boolean {
  return s.eventLog[talkKey(id)] !== absWeek(s.time);
}

/** Talking to a fixed character: a small bond boost, once per week. */
export function talk(s: GameState, id: string, rng: Rng): void {
  if (s.phase !== 'planning' || !canTalkFor(s, id)) return;
  s.eventLog[talkKey(id)] = absWeek(s.time);
  if (s.bonds[id] !== undefined) applyEffects(s, { bonds: { [id]: 2 }, stats: { happiness: 1 } }, rng);
}
