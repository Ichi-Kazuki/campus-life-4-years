import { BALANCE } from '../config/balance';
import { getCourse } from '../data/courses';
import type { GameState, WeekReport } from '../types/game';
import type { Rng } from './rng';
import type { DeltaTracker } from './stats';
import { addProgress, addStat, diminishing, stressMultiplier, staminaMultiplier } from './stats';
import { applyPlan, planCost } from './actions';
import { weeklyAp } from './courses';
import { triggerEvent, rollEvents } from './events';
import { enterExamWeek } from './exams';
import { hasPassed } from './grades';
import { takeSnapshot } from './history';
import { postTasks, processMissedTasks } from './tasks';
import { timeLabel } from './time';

function attendClasses(s: GameState, tracker: DeltaTracker): { attended: number; skipped: number } {
  const cfg = BALANCE.classes;
  const learn = BALANCE.study.learnBase + (s.stats.academic / 100) * BALANCE.study.learnScale;
  let attended = 0;
  let skipped = 0;
  let staminaCost = 0;
  let stress = 0;

  for (const a of s.active) {
    const c = getCourse(a.courseId);
    a.held += 1;
    if (a.skip) {
      a.understanding = Math.max(0, a.understanding - cfg.forgetWhenSkipped);
      s.counters.skips = (s.counters.skips ?? 0) + 1;
      skipped += 1;
      continue;
    }
    a.attended += 1;
    attended += 1;
    let gain = cfg.understandingPerWeek * learn * (cfg.difficultyFactor[c.difficulty] ?? 1);
    if (c.prereq && !hasPassed(s.records, c.prereq)) gain *= cfg.prereqPenalty;
    if (s.stats.stamina < BALANCE.study.lowStaminaThreshold) gain *= BALANCE.study.lowStaminaEfficiency;
    if (s.stats.stress > BALANCE.study.highStressThreshold) gain *= BALANCE.study.highStressEfficiency;
    a.understanding = Math.min(100, a.understanding + gain);

    staminaCost += cfg.staminaPerCourse * c.slots.length;
    stress += cfg.stressPerCourse * (0.6 + c.difficulty * 0.2) * c.slots.length;
    for (const [k, v] of Object.entries(c.progressGrowth ?? {})) addProgress(s, k as keyof typeof s.progress, v);
    for (const [k, v] of Object.entries(c.growth ?? {})) {
      const key = k as keyof typeof s.stats;
      addStat(s, key, v > 0 ? v * cfg.growthScale * diminishing(key, s.stats[key]) : v, tracker);
    }
  }
  addStat(s, 'academic', attended * cfg.academicGainPerCourse * diminishing('academic', s.stats.academic), tracker);
  addStat(s, 'stamina', -staminaCost * staminaMultiplier(s), tracker);
  addStat(s, 'stress', stress * stressMultiplier(s), tracker);
  return { attended, skipped };
}

function passiveDrift(s: GameState, tracker: DeltaTracker): void {
  const d = BALANCE.drift;
  const abroad = s.flags.abroadNow === true;
  addStat(s, 'stamina', d.staminaRecovery, tracker);
  addStat(s, 'stress', -d.stressDecay, tracker);
  addStat(s, 'social', -d.socialDecay, tracker);

  let living = abroad ? d.abroadLivingCost : d.livingCost;
  if (s.flags.cooking === true) living *= 0.85;
  addStat(s, 'money', -Math.round(living), tracker);
  if (s.flags.scholarship === true) addStat(s, 'money', d.scholarshipPerWeek, tracker);
  if (s.flags.ta === true && !abroad) {
    addStat(s, 'money', 4000, tracker);
    s.totalEarned += 4000;
  }

  if (s.stats.money < 0) {
    addStat(s, 'stress', BALANCE.money.debtStressPerWeek, tracker);
    addStat(s, 'happiness', -BALANCE.money.debtHappinessPerWeek, tracker);
  }

  if (s.romance.status === 'dating') {
    s.romance.weeksSinceDate += 1;
    if (s.romance.weeksSinceDate > d.affectionDecayAfterWeeks) {
      s.progress.affection = Math.max(0, s.progress.affection - d.affectionDecay);
    }
  }

  // Happiness drifts toward a target shaped by friends, stress, money and love.
  const target =
    d.happinessBase +
    (s.stats.social - 50) * 0.25 -
    (s.stats.stress - 35) * 0.4 +
    (s.stats.money < 0 ? -12 : s.stats.money > 300000 ? 4 : 0) +
    (s.romance.status === 'dating' ? 8 : 0);
  addStat(s, 'happiness', (target - s.stats.happiness) * d.happinessPull, tracker);
}

function thresholdEvents(s: GameState): void {
  if (s.stats.stamina <= 3) triggerEvent(s, 'collapse', 6);
  if (s.stats.stress >= 99.5) {
    s.flags.burnout = true;
    triggerEvent(s, 'burnout', 8);
  }
  if (s.stats.money < 0) triggerEvent(s, 'broke', 5);
  if (s.romance.status === 'dating' && s.progress.affection <= 3) triggerEvent(s, 'breakup', 4);
  if (s.stats.happiness <= BALANCE.crisis.happinessFloor && s.stats.stress >= BALANCE.crisis.stressCeiling) {
    triggerEvent(s, 'crisis', 20);
  }
}

/** Resolves the current week and moves to the next one (or into exam week). */
export function advanceWeek(s: GameState, rng: Rng): void {
  if (s.phase !== 'planning' || s.eventQueue.length > 0) return;
  const ap = weeklyAp(s);
  if (planCost(s.plan) > ap.free) return;

  const tracker: DeltaTracker = {};
  const label = timeLabel(s.time);
  const classes = attendClasses(s, tracker);
  const plan = applyPlan(s, rng, tracker);

  const leftover = ap.free - planCost(s.plan);
  if (leftover > 0) addStat(s, 'stamina', (leftover / 0.5) * BALANCE.ap.leftoverStaminaPerHalf, tracker);

  const missed = processMissedTasks(s, tracker);
  passiveDrift(s, tracker);
  s.counters.weeks = (s.counters.weeks ?? 0) + 1;
  s.apModifier = 0;

  const notes = [...plan.notes];
  if (plan.earned > 0) notes.unshift(`アルバイトで ¥${plan.earned.toLocaleString()} 稼いだ`);
  if (plan.tasksCompleted > 0) notes.unshift(`課題を${plan.tasksCompleted}件提出した`);
  if (missed > 0) notes.unshift(`課題を${missed}件出しそびれた`);
  if (classes.skipped > 0) notes.push(`授業を${classes.skipped}コマ欠席した`);

  const report: WeekReport = {
    label,
    deltas: tracker,
    notes: [...new Set(notes)],
    tasksCompleted: plan.tasksCompleted,
    tasksMissed: missed,
    attended: classes.attended,
    skipped: classes.skipped,
  };
  s.lastReport = report;

  s.time = { ...s.time, week: s.time.week + 1 };
  takeSnapshot(s);
  if (s.time.week >= BALANCE.time.examWeek) {
    enterExamWeek(s);
    return;
  }
  postTasks(s);
  thresholdEvents(s);
  rollEvents(s, rng);
}
