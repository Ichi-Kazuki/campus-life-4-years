import type { GameEvent } from '../../types/content';
import { ACADEMIC_EVENTS } from './academic';
import { CAREER_RANDOM_EVENTS, LIFE_EVENTS, MONEY_EVENTS } from './life';
import { SOCIAL_EVENTS } from './social';
import { STORY_EVENTS } from './story';
import { CAST_EVENTS } from './cast';

/** All events. To add one, write it in the matching file; ids must be unique. */
export const EVENTS: GameEvent[] = [
  ...STORY_EVENTS,
  ...CAST_EVENTS,
  ...SOCIAL_EVENTS,
  ...ACADEMIC_EVENTS,
  ...CAREER_RANDOM_EVENTS,
  ...MONEY_EVENTS,
  ...LIFE_EVENTS,
];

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
