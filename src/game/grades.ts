import { BALANCE } from '../config/balance';
import { findCourse } from '../data/courses';
import type { CourseRecord, Grade } from '../types/game';

export function gradeFromScore(score: number): Grade {
  for (const c of BALANCE.grades.cutoffs) {
    if (score >= c.min) return c.grade;
  }
  return 'D';
}

export function isPassing(g: Grade): boolean {
  return BALANCE.grades.passing.includes(g);
}

/** GPA over graded attempts. Transfer credits (P) are excluded; failed attempts count as 0. */
export function cumulativeGpa(records: CourseRecord[]): number | null {
  let points = 0;
  let credits = 0;
  for (const r of records) {
    if (r.grade === 'P') continue;
    points += BALANCE.grades.points[r.grade] * r.credits;
    credits += r.credits;
  }
  return credits > 0 ? points / credits : null;
}

export function earnedCredits(records: CourseRecord[]): number {
  return records.reduce((sum, r) => (isPassing(r.grade) ? sum + r.credits : sum), 0);
}

export function hasPassed(records: CourseRecord[], courseId: string): boolean {
  return records.some((r) => r.courseId === courseId && isPassing(r.grade));
}

export function hasFailed(records: CourseRecord[], courseId: string): boolean {
  return records.some((r) => r.courseId === courseId && !isPassing(r.grade));
}

/** 0–100 aptitude in quantitative subjects, from scores in math/stats courses. */
export function mathAptitude(records: CourseRecord[]): number {
  const scores = records
    .filter((r) => {
      const c = findCourse(r.courseId);
      return c?.tags.includes('math') || c?.tags.includes('stats');
    })
    .map((r) => r.score);
  if (scores.length === 0) return 35;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  // Taking more quantitative courses is itself a signal.
  return Math.min(100, avg * 0.85 + Math.min(15, scores.length * 2.5));
}

export function gradeDistribution(records: CourseRecord[]): Record<Grade, number> {
  const dist: Record<Grade, number> = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, F: 0, P: 0 };
  for (const r of records) dist[r.grade] += 1;
  return dist;
}

export function formatGpa(gpa: number | null): string {
  return gpa === null ? '—' : gpa.toFixed(2);
}
