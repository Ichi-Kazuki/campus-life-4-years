import { create } from 'zustand';
import { getAchievement } from '../data/achievements';
import { getEnding } from '../data/endings';
import { Game, createGame, type StepResult } from '../game';
import type { NewGameInput } from '../game/newGame';
import type { CareerPath, GameState } from '../types/game';
import { loadGame, saveGame } from '../utils/save';
import { playSound, type SoundName } from '../utils/sound';
import { useMeta } from './metaStore';
import { useToasts } from './toastStore';

export type Screen = 'title' | 'create' | 'game' | 'collection';
export type View = 'home' | 'timetable' | 'grades' | 'report' | 'career' | 'achievements' | 'saves' | 'settings';

interface GameStore {
  screen: Screen;
  view: View;
  game: GameState | null;
  slot: number | null;
  vacationOutcome: string[] | null;
  saveError: boolean;

  goto: (screen: Screen) => void;
  setView: (view: View) => void;
  newGame: (input: NewGameInput, slot: number) => void;
  load: (slot: number) => boolean;
  quitToTitle: () => void;

  confirmRegistration: (ids: string[]) => void;
  addAction: (id: string) => void;
  removeActionAt: (index: number) => void;
  clearPlan: () => void;
  toggleSkip: (courseId: string) => void;
  toggleOpportunity: (id: string) => void;
  chooseGoal: (id: string) => void;
  advanceWeek: () => void;
  advanceWalkWeek: () => void;
  talk: (id: string) => void;
  resolveEvent: (choiceIndex: number) => void;
  dismissResolution: () => void;
  takeExams: (prep: Record<string, number>, allNighter: boolean) => void;
  continueFromResults: () => void;
  finishVacation: (picks: string[]) => void;
  dismissVacationOutcome: () => void;
  popCeremony: () => void;
  setCareerPath: (path: CareerPath) => void;
  setEntries: (ids: string[]) => void;
  acceptOffer: (companyId: string) => void;
}

export const useGame = create<GameStore>()((set, get) => {
  /** Commits a step: stores the state, autosaves, and announces unlocked achievements. */
  const commit = <T>(result: StepResult<T>, sound?: SoundName): T | undefined => {
    const prev = get().game;
    const { slot } = get();
    const next = result.state;
    let saveError = false;
    if (slot !== null) saveError = !saveGame(slot, next);
    set({ game: next, saveError });
    if (sound) playSound(sound);

    if (result.unlocked.length > 0) {
      const meta = useMeta.getState();
      meta.unlockAchievements(result.unlocked);
      const push = useToasts.getState().push;
      result.unlocked.forEach((id, i) => {
        const a = getAchievement(id);
        if (!a) return;
        window.setTimeout(() => {
          push({ kind: 'achievement', title: a.title, body: a.description, icon: a.icon, rarity: a.rarity });
          playSound('achievement');
        }, 400 + i * 700);
      });
    }

    if (next.phase === 'ending' && prev?.phase !== 'ending' && next.ending) {
      const isNew = useMeta.getState().recordEnding(next.ending.endingId);
      if (isNew) {
        window.setTimeout(() => {
          useToasts.getState().push({
            kind: 'success',
            title: '新しいエンディングを発見',
            body: getEnding(next.ending!.endingId).title,
            icon: 'Trophy',
          });
        }, 1200);
      }
    }
    return result.data;
  };

  const withGame = (fn: (g: GameState) => void) => {
    const g = get().game;
    if (g) fn(g);
  };

  return {
    screen: 'title',
    view: 'home',
    game: null,
    slot: null,
    vacationOutcome: null,
    saveError: false,

    goto: (screen) => set({ screen }),
    setView: (view) => {
      if (view !== get().view) playSound('page');
      set({ view });
    },

    newGame: (input, slot) => {
      const game = createGame(input);
      saveGame(slot, game);
      useMeta.getState().setLastSlot(slot);
      useMeta.getState().countPlay();
      set({ game, slot, screen: 'game', view: 'home', vacationOutcome: null });
    },

    load: (slot) => {
      const game = loadGame(slot);
      if (!game) return false;
      useMeta.getState().setLastSlot(slot);
      set({ game, slot, screen: 'game', view: 'home', vacationOutcome: null });
      return true;
    },

    quitToTitle: () => set({ screen: 'title', game: null, slot: null, view: 'home', vacationOutcome: null }),

    confirmRegistration: (ids) => withGame((g) => commit(Game.confirmRegistration(g, ids), 'confirm')),
    addAction: (id) => withGame((g) => commit(Game.addAction(g, id), 'select')),
    removeActionAt: (index) => withGame((g) => commit(Game.removeActionAt(g, index), 'deselect')),
    clearPlan: () => withGame((g) => commit(Game.clearPlan(g), 'deselect')),
    toggleSkip: (courseId) => withGame((g) => commit(Game.toggleSkip(g, courseId), 'click')),
    toggleOpportunity: (id) => withGame((g) => commit(Game.toggleOpportunity(g, id), 'select')),
    chooseGoal: (id) => withGame((g) => commit(Game.chooseGoal(g, id), 'select')),

    advanceWalkWeek: () => withGame((g) => commit(Game.advanceWalkWeek(g), 'week')),
    talk: (id) => withGame((g) => commit(Game.talk(g, id), 'select')),

    advanceWeek: () =>
      withGame((g) => {
        let result = Game.advanceWeek(g);
        if (!useMeta.getState().settings.keepPlan && result.state.phase === 'planning') {
          const cleared = Game.clearPlan(result.state);
          result = { ...cleared, unlocked: [...result.unlocked, ...cleared.unlocked] };
        }
        commit(result, 'week');
      }),

    resolveEvent: (choiceIndex) =>
      withGame((g) => {
        const res = commit(Game.resolveEvent(g, choiceIndex));
        playSound(res?.tone === 'good' ? 'success' : res?.tone === 'bad' ? 'fail' : 'confirm');
      }),

    dismissResolution: () => withGame((g) => commit(Game.clearResolution(g), 'click')),
    takeExams: (prep, allNighter) => withGame((g) => commit(Game.takeExams(g, prep, allNighter), 'page')),
    continueFromResults: () => withGame((g) => commit(Game.continueFromResults(g), 'confirm')),

    finishVacation: (picks) =>
      withGame((g) => {
        const out = commit(Game.finishVacation(g, picks), 'confirm');
        if (out && out.lines.length > 0) set({ vacationOutcome: out.lines });
      }),

    dismissVacationOutcome: () => set({ vacationOutcome: null }),
    popCeremony: () => withGame((g) => commit(Game.popCeremony(g))),
    setCareerPath: (path) => withGame((g) => commit(Game.setCareerPath(g, path), 'confirm')),
    setEntries: (ids) => withGame((g) => commit(Game.setEntries(g, ids), 'click')),
    acceptOffer: (companyId) => withGame((g) => commit(Game.acceptOffer(g, companyId), 'fanfare')),
  };
});
