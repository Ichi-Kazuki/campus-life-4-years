import { BALANCE } from '../config/balance';
import { getCourse } from '../data/courses';
import type { CourseDef } from '../types/content';
import type { GameState } from '../types/game';
import type { DeltaTracker } from './stats';
import { addStat, stressMultiplier } from './stats';
import { absWeek, phaseWeeks } from './time';

function taskTitle(c: CourseDef, isFinal: boolean): string {
  if (isFinal) return c.tags.includes('programming') ? '最終課題' : '期末レポート';
  if (c.tags.includes('programming')) return 'プログラミング課題';
  if (c.tags.includes('seminar')) return '発表レジュメ';
  if (c.tags.includes('law')) return '判例レポート';
  if (c.tags.includes('english')) return '英作文';
  if (c.tags.includes('math') || c.tags.includes('stats')) return '演習問題';
  if (c.tags.includes('humanities')) return 'リアクションペーパー';
  return '小レポート';
}

/** Posts every assignment of the phase that starts now. All of them are due at the end of the phase. */
export function postTasks(s: GameState): void {
  const { start, end } = phaseWeeks(s.time.week);
  const termStart = absWeek(s.time) - s.time.week;
  for (let week = start; week <= end; week += 1) {
    for (const a of s.active) {
      const c = getCourse(a.courseId);
      const schedule = BALANCE.tasks.schedule[c.workload] ?? [];
      if (!schedule.includes(week)) continue;
      const isFinal = week === schedule[schedule.length - 1] && schedule.length > 1;
      s.tasks.push({
        id: `${c.id}-${termStart + week}`,
        courseId: c.id,
        title: taskTitle(c, isFinal),
        effort: isFinal ? 2 : 1,
        remaining: isFinal ? 2 : 1,
        postedWeek: week,
        dueWeek: end,
      });
    }
  }
}

/** Spends effort on tasks, nearest deadline first. Returns completed count and unused effort. */
export function applyTaskEffort(s: GameState, effort: number): { completed: number; leftover: number } {
  let left = effort;
  let completed = 0;
  const ordered = [...s.tasks].sort((a, b) => a.dueWeek - b.dueWeek);
  for (const t of ordered) {
    if (left <= 0) break;
    if (t.remaining <= 0) continue;
    const spend = Math.min(left, t.remaining);
    t.remaining -= spend;
    left -= spend;
    if (t.remaining <= 0) {
      completed += 1;
      const course = s.active.find((a) => a.courseId === t.courseId);
      if (course) course.tasksDone += 1;
    }
  }
  s.tasks = s.tasks.filter((t) => t.remaining > 0);
  return { completed, leftover: left };
}

/** Marks overdue tasks as missed at the end of a week. */
export function processMissedTasks(s: GameState, tracker: DeltaTracker): number {
  const week = s.time.week;
  let missed = 0;
  s.tasks = s.tasks.filter((t) => {
    if (t.dueWeek > week) return true;
    missed += 1;
    const course = s.active.find((a) => a.courseId === t.courseId);
    if (course) course.tasksMissed += 1;
    return false;
  });
  if (missed > 0) {
    addStat(s, 'stress', missed * BALANCE.tasks.missedStress * stressMultiplier(s), tracker);
    addStat(s, 'reputation', -missed * BALANCE.tasks.missedReputation, tracker);
  }
  return missed;
}

/** Drops the nearest-deadline task as missed (used by events). */
export function abandonTask(s: GameState): string | null {
  const t = [...s.tasks].sort((a, b) => a.dueWeek - b.dueWeek)[0];
  if (!t) return null;
  s.tasks = s.tasks.filter((x) => x.id !== t.id);
  const course = s.active.find((a) => a.courseId === t.courseId);
  if (course) course.tasksMissed += 1;
  return `${getCourse(t.courseId).name}の${t.title}`;
}
