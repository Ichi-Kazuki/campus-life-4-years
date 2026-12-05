import type { EventCategory, SceneKind } from '../../types/content';

/** Scene used when an event names none. */
export const DEFAULT_SCENE: Record<EventCategory, SceneKind> = {
  academic: "classroom",
  social: "cafeteria",
  career: "city",
  life: "room",
  health: "room",
  money: "city",
  romance: "campus",
  story: "campus",
};
