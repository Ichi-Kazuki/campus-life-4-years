import { BALANCE } from '../config/balance';
import type { GameTime, Term, VacationKind } from '../types/game';

const W = BALANCE.time.weeksPerTerm;

export const TERM_LABEL: Record<Term, string> = { spring: '春学期', fall: '秋学期' };

/** 0-based index of the term within the 4 years (0 = 1年春 … 7 = 4年秋). */
export function termIndex(t: Pick<GameTime, 'year' | 'term'>): number {
  return (t.year - 1) * 2 + (t.term === 'fall' ? 1 : 0);
}

export function absWeek(t: GameTime): number {
  return termIndex(t) * W + t.week;
}

export function termName(t: Pick<GameTime, 'year' | 'term'>): string {
  return `${t.year}年${TERM_LABEL[t.term]}`;
}

export function timeLabel(t: GameTime): string {
  return t.week > 0 ? `${termName(t)} 第${t.week}週` : termName(t);
}

export function isFinalTerm(t: Pick<GameTime, 'year' | 'term'>): boolean {
  return t.year === BALANCE.time.years && t.term === 'fall';
}

export function nextTerm(t: GameTime): GameTime {
  return t.term === 'spring' ? { year: t.year, term: 'fall', week: 0 } : { year: t.year + 1, term: 'spring', week: 0 };
}

export function vacationAfter(term: Term): VacationKind {
  return term === 'spring' ? 'summer' : 'spring';
}

export const VACATION_LABEL: Record<VacationKind, string> = { summer: '夏休み', spring: '春休み' };

const SPRING_MONTHS = [4, 4, 4, 5, 5, 6, 6, 6, 7, 7];
const FALL_MONTHS = [10, 10, 10, 11, 11, 12, 12, 12, 1, 1];

export function calendarDate(t: GameTime): { year: number; month: number } {
  const months = t.term === 'spring' ? SPRING_MONTHS : FALL_MONTHS;
  const idx = Math.min(months.length - 1, Math.max(0, t.week - 1));
  const month = months[idx];
  const base = BALANCE.startCalendarYear + t.year - 1;
  return { year: month < 4 ? base + 1 : base, month };
}

export function weeksLeftInTerm(t: GameTime): number {
  return Math.max(0, BALANCE.time.examWeek - t.week);
}
