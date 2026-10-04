import type { GameState, LogKind } from '../types/game';
import { cumulativeGpa } from './grades';
import { absWeek, termName } from './time';

export function addLog(s: GameState, text: string, kind: LogKind = 'event'): void {
  s.log.push({ at: absWeek(s.time), year: s.time.year, term: s.time.term, week: s.time.week, text, kind });
}

export function takeSnapshot(s: GameState, label?: string): void {
  const t = absWeek(s.time);
  const snap = {
    t,
    label: label ?? `${termName(s.time).replace('学期', '')}${s.time.week > 0 ? ` ${s.time.week}週` : ''}`,
    gpa: cumulativeGpa(s.records),
    money: s.stats.money,
    happiness: Math.round(s.stats.happiness),
    stress: Math.round(s.stats.stress),
    stamina: Math.round(s.stats.stamina),
    skill: Math.round(s.stats.skill),
    academic: Math.round(s.stats.academic),
    english: Math.round(s.stats.english),
    career: Math.round(s.stats.career),
    social: Math.round(s.stats.social),
    reputation: Math.round(s.stats.reputation),
  };
  const last = s.history[s.history.length - 1];
  if (last && last.t === t) s.history[s.history.length - 1] = snap;
  else s.history.push(snap);
}
