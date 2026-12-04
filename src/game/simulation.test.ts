import { describe, expect, it } from 'vitest';
import { BALANCE } from '../config/balance';
import { getCompany } from '../data/careers';
import { getOpportunity } from '../data/opportunities';
import { getEvent } from '../data/events';
import { getVacationActivity, VACATION_ACTIVITIES } from '../data/vacations';
import type { GameState } from '../types/game';
import { actionAvailable, planCost } from './actions';
import { conflictsWith, lockedCourseIds, offeredCourses, totalCredits, weeklyAp } from './courses';
import { choiceAvailable } from './events';
import { forecastGrade } from './exams';
import { cumulativeGpa, earnedCredits } from './grades';
import { Game, createGame } from './index';
import { createRng } from './rng';
import { getAction } from '../data/actions';

type Strategy = 'balanced' | 'studious' | 'party' | 'worker' | 'career' | 'random';

const WEEKLY: Record<Exclude<Strategy, 'random'>, string[]> = {
  balanced: ['study', 'library', 'job', 'circle', 'friends', 'english', 'sleep'],
  studious: ['library', 'library', 'study', 'office_hours', 'english', 'research', 'grad_prep', 'thesis', 'sleep'],
  party: ['friends', 'circle', 'friends', 'hobby', 'date', 'crush', 'study', 'sleep'],
  worker: ['job', 'job', 'job', 'study', 'sleep', 'job'],
  career: ['intern', 'jobhunt', 'study', 'skill', 'english', 'cert', 'job', 'sleep', 'thesis'],
};

const PATH_ACTION: Partial<Record<GameState['career']['path'], string>> = {
  job: 'jobhunt',
  grad: 'grad_prep',
  gradAbroad: 'grad_prep',
  civil: 'civil_prep',
  startup: 'startup_prep',
};

const CREDIT_TARGET: Record<Strategy, number> = { balanced: 20, studious: 22, party: 16, worker: 18, career: 20, random: 18 };

function register(s: GameState, strategy: Strategy, seed: number) {
  const rng = createRng(seed);
  const offered = offeredCourses(s);
  const picked = [...lockedCourseIds(s, offered)];
  const target = s.time.year === 4 ? 12 : CREDIT_TARGET[strategy];
  const pool = [...offered].sort((a, b) =>
    strategy === 'party' ? a.difficulty - b.difficulty : strategy === 'random' ? rng.next() - 0.5 : b.rating - a.rating,
  );
  for (const c of pool) {
    if (picked.includes(c.id)) continue;
    if (totalCredits([...picked, c.id]) > Math.min(target, BALANCE.credits.cap)) continue;
    if (conflictsWith(c.id, picked).length > 0) continue;
    picked.push(c.id);
  }
  return picked;
}

function planWeek(s: GameState, strategy: Strategy, seed: number): GameState {
  const rng = createRng(seed);
  let state = Game.clearPlan(s).state;
  if (state.goal.id === null && state.goal.choices.length > 0) {
    const want: Record<Strategy, string[]> = {
      balanced: ['goal_full_credit', 'goal_friends', 'goal_english'],
      studious: ['goal_gpa3', 'goal_no_missed_tasks', 'goal_full_credit'],
      party: ['goal_friends', 'goal_balance'],
      worker: ['goal_money', 'goal_skill'],
      career: ['goal_career', 'goal_skill', 'goal_english'],
      random: [],
    };
    const pick = want[strategy].find((id) => state.goal.choices.includes(id)) ?? rng.pick(state.goal.choices);
    state = Game.chooseGoal(state, pick).state;
  }
  // Take opportunities that suit the strategy, keeping enough time for the basics.
  for (const id of state.opportunities.offered) {
    const o = getOpportunity(id);
    if (!o) continue;
    const likes: Record<Strategy, string[]> = {
      balanced: ['social', 'study', 'career'],
      studious: ['study'],
      party: ['social', 'life'],
      worker: ['life', 'career'],
      career: ['career', 'study'],
      random: ['study', 'life', 'social', 'career'],
    };
    const keep = weeklyAp(state).free - o.cost;
    const studyNeed = Math.ceil(state.tasks.reduce((n, t) => n + t.remaining, 0) / 6);
    const maxTake = strategy === 'random' ? 2 : 1;
    if (
      state.opportunities.taken.length < maxTake &&
      likes[strategy].includes(o.category) &&
      keep >= studyNeed + 3 &&
      (strategy !== 'random' || rng.chance(0.5))
    )
      state = Game.toggleOpportunity(state, id).state;
  }
  if (strategy === 'party' && state.active.length > 0 && rng.chance(0.3)) {
    state = Game.toggleSkip(state, rng.pick(state.active).courseId).state;
  }
  const prefs = strategy === 'random' ? [] : WEEKLY[strategy];
  for (let i = 0; i < 12; i++) {
    const free = weeklyAp(state).free - planCost(state.plan);
    if (free < 1) break;
    let id: string;
    const count = (x: string) => state.plan.filter((p) => p === x).length;
    if (state.stats.stamina < 45 && count('sleep') < 2) id = 'sleep';
    else if (state.stats.stress > 60 && count('friends') + count('hobby') + count('gym') < (state.stats.stress > 75 ? 2 : 1)) id = rng.chance(0.5) ? 'friends' : 'hobby';
    else if (strategy === 'random') id = rng.pick(['study', 'library', 'job', 'friends', 'circle', 'sleep', 'english', 'skill', 'hobby', 'gym']);
    else if (count('study') < Math.max(1, Math.ceil(state.tasks.reduce((n, t) => n + t.remaining, 0) / 6)) && strategy !== 'party') id = 'study';
    else if (state.stats.money < 30000) id = 'job';
    else if (i === 0 && state.time.year >= 3 && PATH_ACTION[state.career.path]) id = PATH_ACTION[state.career.path]!;
    else if (i === 1 && state.time.year === 4) id = 'thesis';
    else id = prefs[(i + rng.int(0, 2)) % prefs.length];
    const a = getAction(id);
    if (!a || !actionAvailable(a, state)) id = 'study';
    const before = state.plan.length;
    state = Game.addAction(state, id).state;
    if (state.plan.length === before) break;
  }
  return state;
}

function pickChoice(s: GameState, strategy: Strategy, rng: ReturnType<typeof createRng>): number {
  const ev = getEvent(s.eventQueue[0]);
  if (!ev) return 0;
  const options = ev.choices.map((c, i) => ({ c, i })).filter(({ c }) => choiceAvailable(c, s));
  if (ev.id === 'career_survey') {
    const want = { balanced: 0, studious: 1, party: 0, worker: 2, career: 3, random: rng.int(0, 3) }[strategy];
    return options[Math.min(want, options.length - 1)].i;
  }
  if (ev.id === 'crisis') return 0;
  return rng.pick(options).i;
}

function pickVacation(s: GameState, strategy: Strategy, rng: ReturnType<typeof createRng>): string[] {
  const allowed = VACATION_ACTIVITIES.filter(
    (a) => a.kinds.includes(s.vacation!.kind) && (!a.requires || a.requires(s)) && a.cost <= Math.max(0, s.stats.money) && a.slots === 1,
  ).map((a) => a.id);
  const pref: Record<Strategy, string[]> = {
    balanced: ['summer_intern', 'travel', 'job_intensive', 'intensive'],
    studious: ['grad_camp', 'research_camp', 'english_camp', 'intensive'],
    party: ['travel', 'circle_camp', 'home'],
    worker: ['job_intensive', 'job_intensive'],
    career: ['summer_intern', 'job_hunt', 'startup_build', 'cert_camp'],
    random: [],
  };
  const picks: string[] = [];
  for (const id of strategy === 'random' ? [rng.pick(allowed), rng.pick(allowed)] : pref[strategy]) {
    if (picks.length >= 2) break;
    if (allowed.includes(id) && (id === 'job_intensive' || !picks.includes(id))) picks.push(id);
  }
  return picks.filter((id) => getVacationActivity(id));
}

export function playthroughForDebug(strategy: Strategy, seed: number): GameState {
  return playthrough(strategy, seed);
}

function playthrough(strategy: Strategy, seed: number): GameState {
  const rng = createRng(seed);
  let s = createGame({
    name: 'テスト',
    avatarId: 'a1',
    gender: 'none',
    departmentId: rng.pick(['econ', 'info', 'law', 'intl'] as const),
    personalityId: rng.pick(['diligent', 'sociable', 'easygoing', 'ambitious', 'curious']),
    allocation: { academic: 2, stamina: 2, social: 2, english: 2, skill: 2 },
    seed,
  });

  for (let guard = 0; guard < 3000 && s.phase !== 'ending'; guard++) {
    if (s.ceremonies.length > 0) {
      s = Game.popCeremony(s).state;
      continue;
    }
    if (s.eventQueue.length > 0) {
      s = Game.resolveEvent(s, pickChoice(s, strategy, rng)).state;
      continue;
    }
    switch (s.phase) {
      case 'registration':
        s = Game.confirmRegistration(s, register(s, strategy, rng.int(0, 1e9))).state;
        break;
      case 'planning': {
        if (s.career.offers.length > 0 && !s.career.accepted) {
          const best = [...s.career.offers].sort((a, b) => (getCompany(b.companyId)?.threshold ?? 0) - (getCompany(a.companyId)?.threshold ?? 0))[0];
          s = Game.acceptOffer(s, best.companyId).state;
        }
        s = planWeek(s, strategy, rng.int(0, 1e9));
        s = Game.advanceWeek(s).state;
        break;
      }
      case 'exam': {
        const prep: Record<string, number> = {};
        const points = s.exam!.points;
        const order = [...s.active].sort((a, b) => a.understanding - b.understanding);
        for (let i = 0; i < points; i++) {
          const c = order[i % order.length];
          prep[c.courseId] = (prep[c.courseId] ?? 0) + 1;
        }
        forecastGrade(s, s.active[0], 0);
        s = Game.takeExams(s, prep, strategy === 'party' && rng.chance(0.5)).state;
        break;
      }
      case 'results':
        s = Game.continueFromResults(s).state;
        break;
      case 'vacation':
        s = Game.finishVacation(s, pickVacation(s, strategy, rng)).state;
        break;
    }
  }
  return s;
}

describe('full playthroughs', () => {
  const strategies: Strategy[] = ['balanced', 'studious', 'party', 'worker', 'career', 'random'];
  const RUNS = 24;
  const summary: Record<string, unknown>[] = [];
  const endingsSeen = new Set<string>();

  for (const strategy of strategies) {
    it(`${strategy} bot finishes the game`, { timeout: 120000 }, () => {
      const endings: Record<string, number> = {};
      let gpaSum = 0;
      let credits = 0;
      let money = 0;
      let happy = 0;
      let stress = 0;
      let achievements = 0;
      let graduated = 0;
      for (let i = 0; i < RUNS; i++) {
        const s = playthrough(strategy, 1000 + i * 7919 + strategy.length * 13);
        expect(s.phase).toBe('ending');
        expect(s.ending).not.toBeNull();
        const id = s.ending!.endingId;
        endings[id] = (endings[id] ?? 0) + 1;
        endingsSeen.add(id);
        gpaSum += cumulativeGpa(s.records) ?? 0;
        credits += earnedCredits(s.records);
        money += s.stats.money;
        happy += s.stats.happiness;
        stress += s.stats.stress;
        achievements += s.achievements.length;
        if (s.flags.graduated) graduated += 1;
      }
      summary.push({
        strategy,
        gpa: (gpaSum / RUNS).toFixed(2),
        credits: Math.round(credits / RUNS),
        money: Math.round(money / RUNS),
        happiness: Math.round(happy / RUNS),
        stress: Math.round(stress / RUNS),
        achievements: (achievements / RUNS).toFixed(1),
        graduated: `${graduated}/${RUNS}`,
        endings: Object.entries(endings)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => `${k}:${v}`)
          .join(' '),
      });
    });
  }

  it('produces a variety of endings', () => {
    console.table(summary);
    console.log('endings seen:', [...endingsSeen].join(', '));
    expect(endingsSeen.size).toBeGreaterThanOrEqual(8);
  });
});
