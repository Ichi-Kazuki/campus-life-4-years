import { BALANCE } from '../config/balance';
import { getDepartment } from '../data/characters';
import { cumulativeGpa, earnedCredits } from '../game/grades';
import type { GameState } from '../types/game';

export const SLOT_COUNT = 3;
const PREFIX = 'campuslife.v1';
const slotKey = (slot: number) => `${PREFIX}.slot.${slot}`;

export interface SaveSummary {
  slot: number;
  savedAt: number;
  name: string;
  department: string;
  avatarId: string;
  year: number;
  term: GameState['time']['term'];
  week: number;
  phase: GameState['phase'];
  gpa: number | null;
  credits: number;
  money: number;
  endingId: string | null;
}

interface SaveFile {
  version: number;
  savedAt: number;
  state: GameState;
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readJson<T>(key: string): T | null {
  try {
    const raw = storage()?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    storage()?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isValid(file: SaveFile | null): file is SaveFile {
  return !!file && file.version === BALANCE.saveVersion && !!file.state?.player && !!file.state?.time;
}

export function saveGame(slot: number, state: GameState): boolean {
  return writeJson(slotKey(slot), { version: BALANCE.saveVersion, savedAt: Date.now(), state } satisfies SaveFile);
}

export function loadGame(slot: number): GameState | null {
  const file = readJson<SaveFile>(slotKey(slot));
  return isValid(file) ? file.state : null;
}

export function deleteSave(slot: number): void {
  try {
    storage()?.removeItem(slotKey(slot));
  } catch {
    // ignore
  }
}

export function summarize(slot: number): SaveSummary | null {
  const file = readJson<SaveFile>(slotKey(slot));
  if (!isValid(file)) return null;
  const s = file.state;
  return {
    slot,
    savedAt: file.savedAt,
    name: s.player.name,
    department: getDepartment(s.player.departmentId).name,
    avatarId: s.player.avatarId,
    year: s.time.year,
    term: s.time.term,
    week: s.time.week,
    phase: s.phase,
    gpa: cumulativeGpa(s.records),
    credits: earnedCredits(s.records),
    money: s.stats.money,
    endingId: s.ending?.endingId ?? null,
  };
}

export function listSaves(): (SaveSummary | null)[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => summarize(i + 1));
}

export function latestSave(): SaveSummary | null {
  return (
    listSaves()
      .filter((s): s is SaveSummary => !!s && s.phase !== 'ending')
      .sort((a, b) => b.savedAt - a.savedAt)[0] ?? null
  );
}

export const META_KEY = `${PREFIX}.meta`;
