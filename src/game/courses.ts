import { opportunityCost } from './opportunities';
import { BALANCE } from '../config/balance';
import { ABROAD_COURSES, COURSES, getCourse } from '../data/courses';
import type { CourseDef } from '../types/content';
import type { ActiveCourse, GameState, Slot } from '../types/game';
import { hasFailed, hasPassed } from './grades';

export function isAbroadTerm(s: GameState): boolean {
  return s.flags.abroadNow === true;
}

function deptAllowed(c: CourseDef, s: GameState): boolean {
  return c.departments === 'all' || c.departments.includes(s.player.departmentId);
}

/** Courses the player may register for this term. */
export function offeredCourses(s: GameState): CourseDef[] {
  if (isAbroadTerm(s)) return ABROAD_COURSES;
  return COURSES.filter(
    (c) =>
      deptAllowed(c, s) &&
      c.minYear <= s.time.year &&
      c.terms.includes(s.time.term) &&
      (!c.requiresFlag || s.flags[c.requiresFlag] !== undefined) &&
      !hasPassed(s.records, c.id),
  );
}

export function isRequired(c: CourseDef, s: GameState): boolean {
  return !!c.required?.includes(s.player.departmentId);
}

/** Required courses that get locked in. When two collide, the earlier one wins and the other must wait. */
export function lockedCourseIds(s: GameState, offered: CourseDef[] = offeredCourses(s)): string[] {
  if (isAbroadTerm(s)) return offered.map((c) => c.id);
  const locked: string[] = [];
  const used = new Set<Slot>();
  const required = offered
    .filter((c) => isRequired(c, s))
    .sort((a, b) => a.minYear - b.minYear || Number(hasFailed(s.records, b.id)) - Number(hasFailed(s.records, a.id)));
  for (const c of required) {
    if (c.slots.some((slot) => used.has(slot))) continue;
    c.slots.forEach((slot) => used.add(slot));
    locked.push(c.id);
  }
  return locked;
}

export function totalCredits(ids: string[]): number {
  return ids.reduce((sum, id) => sum + getCourse(id).credits, 0);
}

export function slotMap(ids: string[]): Map<Slot, string[]> {
  const map = new Map<Slot, string[]>();
  for (const id of ids) {
    for (const slot of getCourse(id).slots) {
      map.set(slot, [...(map.get(slot) ?? []), id]);
    }
  }
  return map;
}

export function conflictsWith(id: string, selected: string[]): string[] {
  const slots = new Set(getCourse(id).slots);
  return selected.filter((other) => other !== id && getCourse(other).slots.some((s) => slots.has(s)));
}

export interface RegistrationCheck {
  ok: boolean;
  credits: number;
  errors: string[];
  warnings: string[];
}

export function checkRegistration(s: GameState, ids: string[]): RegistrationCheck {
  const credits = totalCredits(ids);
  const errors: string[] = [];
  const warnings: string[] = [];
  const cap = BALANCE.credits.cap;

  if (!isAbroadTerm(s) && credits > cap) errors.push(`履修上限（${cap}単位）を超えています`);
  for (const [, list] of slotMap(ids)) {
    if (list.length > 1) {
      errors.push(`${list.map((id) => getCourse(id).name).join('と')}の時間が重なっています`);
      break;
    }
  }
  if (ids.length === 0) errors.push('1科目以上履修してください');

  const remaining = remainingCredits(s);
  const termsLeft = termsRemaining(s);
  if (credits < BALANCE.credits.lightWarning && remaining > credits) {
    warnings.push('履修が少なめです。このペースだと卒業が遅れるかもしれません');
  } else if (termsLeft > 0 && remaining / termsLeft > credits + 2 && !isAbroadTerm(s)) {
    warnings.push(`卒業まで1学期あたり約${Math.ceil(remaining / termsLeft)}単位が必要です`);
  }
  if (credits >= 22) warnings.push('かなりの過密スケジュールです。自由時間が少なくなります');

  return { ok: errors.length === 0, credits, errors, warnings };
}

export function remainingCredits(s: GameState): number {
  const earned = s.records.reduce(
    (sum, r) => (BALANCE.grades.passing.includes(r.grade) ? sum + r.credits : sum),
    0,
  );
  return Math.max(0, BALANCE.credits.graduation - earned);
}

/** Terms left including the current one. */
export function termsRemaining(s: GameState): number {
  const idx = (s.time.year - 1) * 2 + (s.time.term === 'fall' ? 1 : 0);
  return Math.max(0, BALANCE.time.years * 2 - idx);
}

export function makeActiveCourse(s: GameState, id: string): ActiveCourse {
  return {
    courseId: id,
    understanding: 0,
    attended: 0,
    held: 0,
    skip: false,
    tasksDone: 0,
    tasksMissed: 0,
    retake: hasFailed(s.records, id),
  };
}

export interface ApBreakdown {
  budget: number;
  classCost: number;
  modifier: number;
  penalty: number;
  /** Weekly AP taken by opportunities accepted this phase. */
  committed: number;
  free: number;
}

export function weeklyAp(s: GameState): ApBreakdown {
  const { weeklyBudget, classCostPerSlot, minFree, lowStaminaPenalty, lowStaminaThreshold } = BALANCE.ap;
  const slots = s.active.reduce((sum, a) => (a.skip ? sum : sum + getCourse(a.courseId).slots.length), 0);
  const classCost = slots * classCostPerSlot;
  const penalty = s.stats.stamina < lowStaminaThreshold ? lowStaminaPenalty : 0;
  // Event AP modifiers are written as hours lost in one stretch; spread them over the phase's weeks.
  const modifier = Math.round((s.apModifier / BALANCE.time.weeksPerPhase) * 2) / 2;
  const committed = opportunityCost(s);
  const free = Math.max(0, Math.max(minFree, weeklyBudget - classCost + modifier - penalty) - committed);
  return { budget: weeklyBudget, classCost, modifier, penalty, committed, free };
}

export function attendanceRate(a: ActiveCourse): number {
  return a.held === 0 ? 1 : a.attended / a.held;
}
