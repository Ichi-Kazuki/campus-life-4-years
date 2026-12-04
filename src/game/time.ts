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

const P = BALANCE.time.weeksPerPhase;

export const PHASE_NAMES = ['序盤', '中盤', '追い込み'] as const;
export const PHASE_COUNT = Math.ceil((BALANCE.time.examWeek - 1) / P);

/** 1-based phase of the term for a class week (1–3 → 1, 4–6 → 2, 7–9 → 3). Exam week is PHASE_COUNT + 1. */
export function phaseOf(week: number): number {
  if (week <= 0) return 0;
  if (week >= BALANCE.time.examWeek) return PHASE_COUNT + 1;
  return Math.ceil(week / P);
}

/** First and last class week of the phase that contains `week`. */
export function phaseWeeks(week: number): { start: number; end: number } {
  const phase = Math.max(1, phaseOf(week));
  const start = (phase - 1) * P + 1;
  return { start, end: Math.min(BALANCE.time.examWeek - 1, start + P - 1) };
}

export function phaseName(week: number): string {
  const phase = phaseOf(week);
  if (phase <= 0) return '';
  if (phase > PHASE_COUNT) return '試験期間';
  return PHASE_NAMES[phase - 1] ?? `第${phase}期`;
}

/** Short label for a moment in the term, e.g. "中盤（4〜6週）". */
export function phaseLabel(week: number): string {
  const phase = phaseOf(week);
  if (phase <= 0) return '';
  if (phase > PHASE_COUNT) return '試験期間';
  const { start, end } = phaseWeeks(week);
  return `${phaseName(week)}（${start}〜${end}週）`;
}

export function timeLabel(t: GameTime): string {
  return t.week > 0 ? `${termName(t)} ${phaseName(t.week)}` : termName(t);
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
