import { settleGoal } from './goals';
import { BALANCE } from '../config/balance';
import { getCourse } from '../data/courses';
import type { ActiveCourse, CourseRecord, GameState, Grade, SemesterResult } from '../types/game';
import type { Rng } from './rng';
import { addStat } from './stats';
import { attendanceRate } from './courses';
import { cumulativeGpa, earnedCredits, gradeFromScore, isPassing } from './grades';
import { addLog, takeSnapshot } from './history';
import { termName } from './time';

export function examPoints(s: GameState): number {
  let points = BALANCE.exam.basePoints;
  if (s.stats.stamina >= 60) points += 1;
  if (s.stats.stamina < 25) points -= 1;
  if (s.stats.stress > 85) points -= 1;
  return Math.max(2, points);
}

export function enterExamWeek(s: GameState): void {
  s.phase = 'exam';
  s.exam = { points: examPoints(s), prep: {}, allNighter: false };
  s.plan = [];
  if ((s.counters.examTerms ?? 0) === 0) {
    s.ceremonies.push({ kind: 'firstExam', title: '初めての試験期間', subtitle: '対策ポイントを振り分けて、試験に挑もう' });
  }
}

function prepBonus(points: number): number {
  const curve = BALANCE.exam.prepCurve;
  let total = 0;
  for (let i = 0; i < points; i++) total += curve[Math.min(i, curve.length - 1)];
  return total;
}

function assignmentRate(a: ActiveCourse): number {
  const total = a.tasksDone + a.tasksMissed;
  if (total === 0) return Math.min(1, 0.6 + a.understanding / 250);
  return a.tasksDone / total;
}

/** Completed assignments earn more when the work shows real understanding. */
function assignmentScore(a: ActiveCourse): number {
  return assignmentRate(a) * (55 + 0.45 * a.understanding);
}

/** Exam performance without noise. Used for both the forecast and the real result. */
export function expectedExamScore(s: GameState, a: ActiveCourse, prep: number, allNighter = false): number {
  const c = getCourse(a.courseId);
  const e = BALANCE.exam;
  let base = e.examBase + a.understanding * e.understandingWeight + s.stats.academic * e.academicWeight;
  if (c.tags.includes('thesis')) {
    base = s.progress.thesis * 0.7 + s.progress.research * 0.15 + s.stats.academic * 0.15;
  }
  let score = base + prepBonus(prep) - (c.difficulty - 3) * e.difficultyPenalty;
  const stamina = allNighter ? s.stats.stamina - e.allNighterStamina : s.stats.stamina;
  if (stamina < 25) score -= e.lowStaminaPenalty;
  if (s.stats.stress > 75) score -= e.highStressPenalty;
  return Math.min(100, Math.max(0, score));
}

export function expectedFinalScore(s: GameState, a: ActiveCourse, prep: number, allNighter = false): number {
  const c = getCourse(a.courseId);
  const ev = c.evaluation;
  return (
    ev.attendance * attendanceRate(a) * 100 +
    ev.assignments * assignmentScore(a) +
    ev.exam * expectedExamScore(s, a, prep, allNighter)
  );
}

export function isDisqualified(a: ActiveCourse): boolean {
  const c = getCourse(a.courseId);
  return c.attendanceRequired && attendanceRate(a) < BALANCE.exam.attendanceFailRate;
}

/** Rough grade forecast for the exam screen. */
export function forecastGrade(s: GameState, a: ActiveCourse, prep: number, allNighter = false): Grade {
  if (isDisqualified(a)) return 'F';
  return gradeFromScore(expectedFinalScore(s, a, prep, allNighter));
}

export function takeExams(s: GameState, prep: Record<string, number>, allNighter: boolean, rng: Rng): void {
  // Guard against double submission (e.g. a double click) re-running the exams on an empty term.
  if (s.phase !== 'exam') return;
  const e = BALANCE.exam;
  const notes: string[] = [];
  const isAbroad = s.flags.abroadNow === true;
  const voided = s.flags.voidTerm === true;
  const prevGpa = cumulativeGpa(s.records);

  let oversleptCourse: string | null = null;
  if (allNighter) {
    s.counters.allNighter = (s.counters.allNighter ?? 0) + 1;
    if (rng.chance(e.allNighterOversleepChance) && s.active.length > 0) {
      oversleptCourse = rng.pick(s.active).courseId;
      notes.push(`一夜漬けの反動で寝坊し、${getCourse(oversleptCourse).name}の試験に遅刻した`);
    }
  }

  const records: CourseRecord[] = s.active.map((a) => {
    const c = getCourse(a.courseId);
    const examScore = Math.min(
      100,
      Math.max(0, expectedExamScore(s, a, prep[a.courseId] ?? 0, allNighter) + rng.normal(0, e.noise) - (oversleptCourse === a.courseId ? e.oversleepPenalty : 0)),
    );
    const ev = c.evaluation;
    const score = Math.round(ev.attendance * attendanceRate(a) * 100 + ev.assignments * assignmentScore(a) + ev.exam * examScore);
    let grade: Grade = isDisqualified(a) ? 'F' : gradeFromScore(score);
    if (voided) grade = 'F';
    if (isAbroad) grade = isPassing(grade) ? 'P' : grade;
    return {
      courseId: a.courseId,
      year: s.time.year,
      term: s.time.term,
      grade,
      score,
      credits: c.credits,
      attendanceRate: attendanceRate(a),
      understanding: Math.round(a.understanding),
      retake: a.retake,
    };
  });

  if (allNighter) {
    addStat(s, 'stamina', -e.allNighterStamina);
    addStat(s, 'stress', e.allNighterStress);
  }

  s.records.push(...records);
  const termGpa = cumulativeGpa(records);
  const goalLine = settleGoal(s, rng, {
    gpa: termGpa,
    allPassed: records.every((r) => isPassing(r.grade)),
    missed: s.active.reduce((n, a) => n + a.tasksMissed, 0),
  });
  if (goalLine) notes.push(goalLine);
  const newGpa = cumulativeGpa(s.records);
  const termCredits = earnedCredits(records);
  const registered = records.reduce((sum, r) => sum + r.credits, 0);
  const allPassed = records.every((r) => isPassing(r.grade));

  if (voided) {
    delete s.flags.voidTerm;
    notes.push('不正行為により、今学期の単位はすべて無効になった');
  }

  if (!isAbroad && termGpa !== null) {
    if (allPassed && registered >= 14) s.counters.fullCreditTerms = (s.counters.fullCreditTerms ?? 0) + 1;
    if (records.every((r) => r.grade === 'A' || r.grade === 'A+')) s.counters.allATerms = (s.counters.allATerms ?? 0) + 1;
    if (termGpa >= 3.999 && registered >= 12) s.counters.perfectTerms = (s.counters.perfectTerms ?? 0) + 1;
    if (termGpa >= 3.5) {
      s.counters.deanList = (s.counters.deanList ?? 0) + 1;
      notes.push('成績優秀者として学部長表彰を受けた');
    }
    if (termGpa < 2) s.flags.lowTerm = true;
    if (termGpa >= 3 && s.flags.lowTerm === true) s.flags.comeback = true;

    addStat(s, 'reputation', (termGpa - 2) * 3);
    addStat(s, 'happiness', (termGpa - 2) * 4);
    addStat(s, 'academic', records.filter((r) => r.grade === 'A+').length * 0.4);
  }

  const failed = records.filter((r) => !isPassing(r.grade));
  if (failed.length > 0 && !voided) {
    notes.push(`${failed.map((r) => getCourse(r.courseId).name).join('、')}を落とした`);
    addStat(s, 'happiness', -failed.length * 2);
  }
  if (isAbroad) notes.push(`留学先で修得した${termCredits}単位が認定された`);

  addStat(s, 'stress', -14);
  s.counters.examTerms = (s.counters.examTerms ?? 0) + 1;

  const result: SemesterResult = {
    year: s.time.year,
    term: s.time.term,
    records,
    semesterGpa: termGpa,
    prevGpa,
    newGpa,
    creditsEarned: termCredits,
    notes,
  };
  s.results = result;
  addLog(s, `${termName(s.time)}：${termCredits}単位修得${termGpa !== null ? `・GPA ${termGpa.toFixed(2)}` : ''}`, 'academic');

  s.active = [];
  s.tasks = [];
  s.exam = null;
  s.plan = [];
  s.phase = 'results';
  takeSnapshot(s, `${termName(s.time).replace('学期', '')} 成績`);
}
