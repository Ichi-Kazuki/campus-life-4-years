import { rollOpportunities } from './opportunities';
import { chapterOf } from '../data/chapters';
import { offerGoals } from './goals';
import { BALANCE } from '../config/balance';
import { getCourse } from '../data/courses';
import { getVacationActivity } from '../data/vacations';
import type { CourseRecord, GameState } from '../types/game';
import type { Rng } from './rng';
import { addProgress, addStat } from './stats';
import { applyEffects } from './effects';
import { checkRegistration, makeActiveCourse } from './courses';
import { rollEvents } from './events';
import { finalizeGame } from './endings';
import { cumulativeGpa, earnedCredits, gradeFromScore, hasPassed } from './grades';
import { addLog, takeSnapshot } from './history';
import { postTasks } from './tasks';
import { isFinalTerm, nextTerm, termIndex, termName, vacationAfter } from './time';

export function confirmRegistration(s: GameState, ids: string[], rng: Rng): boolean {
  if (s.phase !== 'registration' || !checkRegistration(s, ids).ok) return false;
  s.active = ids.map((id) => makeActiveCourse(s, id));
  s.tasks = [];
  s.phase = 'planning';
  s.time = { ...s.time, week: 1 };
  s.lastReport = null;
  s.results = null;
  postTasks(s);
  rollEvents(s, rng);
  rollOpportunities(s, rng);
  offerGoals(s, rng);
  const ch = chapterOf(s.time);
  if (ch) s.ceremonies.push({ kind: 'chapter', title: `第${ch.number}章　${ch.title}`, subtitle: ch.lead });
  takeSnapshot(s);
  return true;
}

function graduationCheck(s: GameState): boolean {
  return earnedCredits(s.records) >= BALANCE.credits.graduation && hasPassed(s.records, 'thesis2');
}

/** Called when the player leaves the results screen. */
export function continueFromResults(s: GameState): void {
  if (s.phase !== 'results') return;

  if (isFinalTerm(s.time)) {
    const graduated = graduationCheck(s);
    if (graduated) {
      s.flags.graduated = true;
      addLog(s, `${BALANCE.startCalendarYear + 4}年3月、翠嶺大学を卒業した`, 'milestone');
      s.ceremonies.push({ kind: 'graduation', title: '卒業おめでとう', subtitle: `${s.player.name}さん、4年間おつかれさまでした` });
    } else {
      const lack = Math.max(0, BALANCE.credits.graduation - earnedCredits(s.records));
      addLog(s, lack > 0 ? `卒業まであと${lack}単位足りなかった` : '卒業論文が認められなかった', 'milestone');
      s.ceremonies.push({ kind: 'repeat', title: '卒業見込み なし', subtitle: lack > 0 ? `卒業まであと${lack}単位` : '卒業論文が不合格でした' });
    }
    finalizeGame(s);
    return;
  }

  if (s.time.year === BALANCE.crisis.lowCreditsCheckpoint.year && s.time.term === BALANCE.crisis.lowCreditsCheckpoint.term) {
    if (earnedCredits(s.records) < BALANCE.crisis.lowCreditsCheckpoint.minCredits) {
      s.scheduled.push({ eventId: 'academic_warning', at: (termIndex(s.time) + 1) * BALANCE.time.weeksPerTerm + 1 });
    }
  }

  s.phase = 'vacation';
  s.vacation = { kind: vacationAfter(s.time.term), picks: [] };
}

function runSummerIntern(s: GameState, rng: Rng): string {
  const gpa = cumulativeGpa(s.records) ?? 2;
  const score = s.stats.career * 0.4 + s.stats.skill * 0.3 + (gpa / 4) * 100 * 0.2 + s.stats.social * 0.1 + rng.normal(0, 7);
  const bar = s.time.year >= 3 ? 38 : 32;
  if (score >= bar) {
    s.counters.internships = (s.counters.internships ?? 0) + 1;
    addStat(s, 'career', 9);
    addStat(s, 'skill', 4);
    addStat(s, 'stamina', -10);
    addProgress(s, 'jobHunt', 12);
    addLog(s, 'インターンシップに参加した', 'career');
    if (score >= bar + 18 && s.flags.longIntern !== true) {
      s.flags.longIntern = true;
      return 'インターンで高い評価を受け、長期インターンに誘われた。「長期インターン」が解放された。';
    }
    return '選考を通過し、インターンで実務を経験した。';
  }
  addStat(s, 'career', 2);
  addProgress(s, 'jobHunt', 4);
  return 'インターンの選考に落ちてしまった。エントリーシートの書き方は学べた。';
}

function runIntensive(s: GameState, rng: Rng): string {
  const score = Math.round(Math.min(100, 50 + s.stats.academic * 0.45 + rng.normal(0, 6)));
  const record: CourseRecord = {
    courseId: 'intensive',
    year: s.time.year,
    term: s.time.term,
    grade: gradeFromScore(score),
    score,
    credits: 2,
    attendanceRate: 1,
    understanding: score,
    retake: false,
  };
  s.records.push(record);
  return `集中講義の成績は${record.grade}だった。`;
}

export interface VacationOutcome {
  lines: string[];
}

export function finishVacation(s: GameState, picks: string[], rng: Rng): VacationOutcome | null {
  if (s.phase !== 'vacation' || !s.vacation) return null;
  const acts = picks.map((id) => getVacationActivity(id)).filter((a): a is NonNullable<typeof a> => !!a);
  const slots = acts.reduce((sum, a) => sum + a.slots, 0);
  if (slots > 2) return null;

  const lines: string[] = [];
  for (const a of acts) {
    if (a.cost > 0) addStat(s, 'money', -a.cost);
    applyEffects(s, a.effects, rng);
    if (a.id === 'summer_intern') lines.push(runSummerIntern(s, rng));
    else if (a.id === 'intensive') lines.push(runIntensive(s, rng));
    else if (a.id === 'job_intensive') s.totalEarned += 110000;
  }
  if (slots < 2) {
    addStat(s, 'stamina', 15);
    addStat(s, 'stress', -10);
  }

  const kind = s.vacation.kind;
  s.vacation = null;
  advanceTerm(s);
  if (kind === 'summer' && acts.length === 0) lines.push('特に予定のない夏だった。');
  return { lines };
}

function advanceTerm(s: GameState): void {
  const wasAbroad = s.flags.abroadNow === true;
  const next = nextTerm(s.time);
  const newYear = next.year !== s.time.year;
  s.time = next;
  s.phase = 'registration';
  s.plan = [];
  s.lastReport = null;

  if (wasAbroad) {
    s.flags.abroadNow = false;
    s.flags.exchangeDone = true;
    addLog(s, '交換留学を終えて帰国した', 'milestone');
  }
  if (s.flags.abroadTerm === termIndex(s.time)) {
    s.flags.abroadNow = true;
    addLog(s, '交換留学に出発した', 'milestone');
  }
  if (newYear) {
    s.ceremonies.push({ kind: 'promotion', title: `${s.time.year}年生に進級`, subtitle: termName(s.time) });
    addLog(s, `${s.time.year}年生になった`, 'milestone');
  }
  takeSnapshot(s, `${termName(s.time).replace('学期', '')} 開始`);
}

export function dropOut(s: GameState): void {
  s.flags.dropout = true;
  s.ceremonies.push({ kind: 'dropout', title: '退学', subtitle: '別の道へ' });
  finalizeGame(s);
}

export function courseName(id: string): string {
  return getCourse(id).name;
}
