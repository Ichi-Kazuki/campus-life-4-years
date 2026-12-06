import type { GameEvent } from '../../types/content';
import { ACADEMIC_EVENTS } from './academic';
import { CAREER_RANDOM_EVENTS, LIFE_EVENTS, MONEY_EVENTS } from './life';
import { SOCIAL_EVENTS } from './social';
import { STORY_EVENTS } from './story';
import { CAST_EVENTS } from './cast';
import { CAST2_EVENTS } from './cast2';

/**
 * Events now offered as opportunity cards instead (see data/opportunities.ts), so they no longer
 * fire as random events. Kept in their files for reference.
 */
const RETIRED = new Set(['drink_invite', 'friend_trouble', 'study_group', 'ob_visit', 'hackathon', 'shift_request']);

/** All events. To add one, write it in the matching file; ids must be unique. */
export const EVENTS: GameEvent[] = [
  ...STORY_EVENTS,
  ...CAST_EVENTS,
  ...CAST2_EVENTS,
  ...SOCIAL_EVENTS,
  ...ACADEMIC_EVENTS,
  ...CAREER_RANDOM_EVENTS,
  ...MONEY_EVENTS,
  ...LIFE_EVENTS,
].filter((e) => !RETIRED.has(e.id));

const EVENT_MAP = new Map(EVENTS.map((e) => [e.id, e]));

export function getEvent(id: string): GameEvent | undefined {
  return EVENT_MAP.get(id);
}

export const EVENT_CATEGORY_LABEL: Record<GameEvent['category'], string> = {
  social: '交流',
  academic: '学業',
  career: 'キャリア',
  life: '生活',
  romance: '恋愛',
  money: 'お金',
  health: '健康',
  story: 'ストーリー',
};
