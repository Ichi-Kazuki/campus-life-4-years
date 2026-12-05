import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { META_KEY } from '../utils/save';

export type ThemeSetting = 'light' | 'dark' | 'system';

export interface Settings {
  sound: boolean;
  /** Background music. */
  bgm: boolean;
  volume: number;
  theme: ThemeSetting;
  reduceMotion: boolean;
  /** Keep last week's plan when a new week starts. */
  keepPlan: boolean;
  /** Walk around the campus map instead of picking actions from a list (prototype). */
  mapMode: boolean;
}

interface MetaState {
  settings: Settings;
  achievements: Record<string, number>;
  endings: Record<string, number>;
  tutorialDone: boolean;
  plays: number;
  lastSlot: number | null;
  updateSettings: (patch: Partial<Settings>) => void;
  unlockAchievements: (ids: string[]) => string[];
  recordEnding: (id: string) => boolean;
  setTutorialDone: (done: boolean) => void;
  setLastSlot: (slot: number | null) => void;
  countPlay: () => void;
  resetProgress: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  sound: true,
  bgm: true,
  volume: 0.5,
  theme: 'light',
  reduceMotion: false,
  keepPlan: true,
  mapMode: true,
};

const safeStorage = createJSONStorage(() => {
  try {
    return window.localStorage;
  } catch {
    const mem = new Map<string, string>();
    return {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    };
  }
});

export const useMeta = create<MetaState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      achievements: {},
      endings: {},
      tutorialDone: false,
      plays: 0,
      lastSlot: null,
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      unlockAchievements: (ids) => {
        const current = get().achievements;
        const fresh = ids.filter((id) => !current[id]);
        if (fresh.length > 0) {
          const now = Date.now();
          set({ achievements: { ...current, ...Object.fromEntries(fresh.map((id) => [id, now])) } });
        }
        return fresh;
      },
      recordEnding: (id) => {
        const current = get().endings;
        const isNew = !current[id];
        set({ endings: { ...current, [id]: (current[id] ?? 0) + 1 } });
        return isNew;
      },
      setTutorialDone: (done) => set({ tutorialDone: done }),
      setLastSlot: (slot) => set({ lastSlot: slot }),
      countPlay: () => set((s) => ({ plays: s.plays + 1 })),
      resetProgress: () => set({ achievements: {}, endings: {}, tutorialDone: false, plays: 0 }),
    }),
    {
      name: META_KEY,
      storage: safeStorage,
      version: 1,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<MetaState>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } };
      },
    },
  ),
);
