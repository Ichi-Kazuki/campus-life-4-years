import { BALANCE, CREATOR_STATS } from '../config/balance';
import { getDepartment, getPersonality, UNIVERSITY } from '../data/characters';
import type { DepartmentId, GameState, Gender, Stats } from '../types/game';
import { clampStat } from './stats';
import { addLog, takeSnapshot } from './history';
import { randomSeed } from './rng';

export type CreatorStat = (typeof CREATOR_STATS)[number];

export interface NewGameInput {
  name: string;
  avatarId: string;
  gender: Gender;
  departmentId: DepartmentId;
  personalityId: string;
  allocation: Record<CreatorStat, number>;
  seed?: number;
}

export function emptyAllocation(): Record<CreatorStat, number> {
  return { academic: 0, stamina: 0, social: 0, english: 0, skill: 0 };
}

export function startingStats(input: Pick<NewGameInput, 'departmentId' | 'personalityId' | 'allocation'>): Stats {
  const stats: Stats = { ...BALANCE.start.stats };
  const dept = getDepartment(input.departmentId);
  const pers = getPersonality(input.personalityId);
  for (const src of [dept.startStats, pers.startStats]) {
    for (const [k, v] of Object.entries(src)) {
      const key = k as keyof Stats;
      stats[key] += v ?? 0;
    }
  }
  for (const key of CREATOR_STATS) {
    stats[key] += (input.allocation[key] ?? 0) * BALANCE.start.pointValue * (key === 'stamina' ? 1.5 : 1);
  }
  for (const k of Object.keys(stats) as (keyof Stats)[]) stats[k] = clampStat(k, stats[k]);
  return stats;
}

export function createGame(input: NewGameInput): GameState {
  const now = Date.now();
  const s: GameState = {
    version: BALANCE.saveVersion,
    runId: `${now.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
    createdAt: now,
    updatedAt: now,
    rng: input.seed ?? randomSeed(),
    player: {
      name: input.name.trim() || '名無しの学生',
      avatarId: input.avatarId,
      gender: input.gender,
      departmentId: input.departmentId,
      personalityId: input.personalityId,
    },
    time: { year: 1, term: 'spring', week: 0 },
    phase: 'registration',
    stats: startingStats(input),
    progress: {
      research: 0,
      jobHunt: 0,
      gradPrep: 0,
      civilPrep: 0,
      startupPrep: 0,
      abroadPrep: 0,
      certProgress: 0,
      affection: 0,
      thesis: 0,
    },
    active: [],
    records: [],
    tasks: [],
    plan: [],
    flags: {},
    counters: {},
    eventQueue: [],
    scheduled: [],
    eventLog: {},
    lastResolution: null,
    history: [],
    log: [],
    achievements: [],
    career: {
      path: 'undecided',
      pathChangedAt: null,
      entries: [],
      offers: [],
      rejected: [],
      accepted: null,
      interviewBonus: 0,
      gradResult: null,
      gradAbroadResult: null,
      civilFirst: null,
      civilResult: null,
      startupResult: null,
      hiringRound: 0,
    },
    romance: { status: 'none', partner: null, weeksSinceDate: 0 },
    apModifier: 0,
    lastReport: null,
    exam: null,
    results: null,
    vacation: null,
    ceremonies: [
      { kind: 'entrance', title: '入学おめでとう', subtitle: `${UNIVERSITY.name} ${getDepartment(input.departmentId).name}` },
      { kind: 'firstRegistration', title: 'はじめての履修登録', subtitle: '時間割を自分で組み立てよう' },
    ],
    ending: null,
    totalEarned: 0,
    opportunities: { offered: [], taken: [] },
    goal: { choices: [], id: null, base: {} },
    bonds: {},
  };
  addLog(s, `${UNIVERSITY.name}${getDepartment(input.departmentId).name}に入学した`, 'milestone');
  takeSnapshot(s, '入学');
  return s;
}
