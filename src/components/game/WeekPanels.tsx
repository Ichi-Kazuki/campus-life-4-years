import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { BALANCE } from '../../config/balance';
import { getCourse } from '../../data/courses';
import { STAT_META } from '../../data/stats';
import { attendanceRate, weeklyAp } from '../../game/courses';
import { phaseWeeks } from '../../game/time';
import { examPoints, forecastGrade } from '../../game/exams';
import { isPassing } from '../../game/grades';
import { GradeBadge } from '../ui/Chip';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { StatKey } from '../../types/game';
import { cn, signed, yen } from '../../utils/format';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/Meter';
import { Panel } from '../ui/Panel';
import { courseColor } from './courseStyle';
import { TimetableGrid } from './TimetableGrid';

export function WeekTimetable() {
  const g = useGameState();
  const toggleSkip = useGame((s) => s.toggleSkip);
  const ap = weeklyAp(g);
  const risky = g.active.filter((a) => {
    const c = getCourse(a.courseId);
    return c.attendanceRequired && a.held > 0 && attendanceRate(a) < 0.75;
  });

  return (
    <Panel
      title="時間割（毎週）"
      action={<span className="text-[12px] text-ink-3">授業で {ap.classCost}AP 使用</span>}
      data-tutorial="timetable"
    >
      <p className="mb-3 text-[12px] text-ink-3">授業を押すと欠席に切り替わり、自由時間が0.5AP増えます。出席率が{Math.round(BALANCE.exam.attendanceFailRate * 100)}%を切ると単位を落とします。</p>
      <div className="hidden sm:block">
        <TimetableGrid
          compact
          entries={g.active.map((a) => ({ courseId: a.courseId, state: a.skip ? 'skip' : 'normal' }))}
          onSelect={toggleSkip}
          selectHint="クリックで出席・欠席を切り替え"
        />
      </div>
      <ul className="flex flex-col gap-1.5 sm:hidden">
        {g.active.map((a) => {
          const c = getCourse(a.courseId);
          return (
            <li key={a.courseId}>
              <button
                onClick={() => toggleSkip(a.courseId)}
                className={cn('flex w-full items-center gap-2 rounded-[10px] border px-3 py-2 text-left text-[13px]', a.skip ? 'border-dashed border-line text-ink-3' : 'border-line bg-surface-2')}
              >
                <span className="h-6 w-1 rounded-full" style={{ background: a.skip ? 'var(--line-strong)' : courseColor(c) }} />
                <span className={cn('flex-1 truncate font-bold', a.skip && 'line-through')}>{c.name}</span>
                <span className="text-[11px]">{a.skip ? '欠席' : '出席'}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {risky.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1">
          {risky.map((a) => (
            <li key={a.courseId} className="flex items-center gap-2 text-[12px] font-bold text-brick">
              <Icon name="TriangleAlert" size={13} />
              {getCourse(a.courseId).name}の出席率 {Math.round(attendanceRate(a) * 100)}%
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function TaskList() {
  const g = useGameState();
  const tasks = [...g.tasks].sort((a, b) => a.dueWeek - b.dueWeek);
  return (
    <Panel title="課題" action={<span className="text-[12px] text-ink-3">{tasks.length}件</span>} data-tutorial="tasks">
      {tasks.length === 0 ? (
        <div className="flex items-center gap-2 rounded-[10px] bg-surface-2 px-3 py-3 text-[13px] text-ink-2">
          <CheckCircle2 size={16} className="text-ivy" />
          提出待ちの課題はありません
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {tasks.map((t) => {
              const c = getCourse(t.courseId);
              const urgent = t.dueWeek <= phaseWeeks(g.time.week).end;
              return (
                <motion.li
                  key={t.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  className="flex items-center gap-3 rounded-[10px] border border-line px-3 py-2"
                >
                  <span className="h-7 w-1 shrink-0 rounded-full" style={{ background: courseColor(c) }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold">{t.title}</p>
                    <p className="truncate text-[11px] text-ink-3">{c.name}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={cn('rounded-full px-2 text-[10px] leading-5 font-bold', urgent ? 'bg-brick-soft text-brick' : 'bg-surface-3 text-ink-2')}>
                      {urgent ? 'この期間が締切' : '次の期間が締切'}
                    </span>
                    <span className="flex gap-0.5" aria-label={`残りの作業量 ${t.remaining}`}>
                      {Array.from({ length: t.effort }, (_, i) => (
                        <span key={i} className={cn('h-1 w-3 rounded-full', i < t.effort - t.remaining ? 'bg-ivy' : 'bg-line-strong')} />
                      ))}
                    </span>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      <p className="mt-3 text-[11px] text-ink-3">「自習する」「図書館で勉強」で締切の近い順に片付きます。</p>
    </Panel>
  );
}

export function WeekReportCard() {
  const g = useGameState();
  const r = g.lastReport;
  if (!r) {
    return (
      <Panel title="前の期間のまとめ">
        <p className="text-[13px] text-ink-2">新しい学期が始まりました。最初の3週間の過ごし方を決めましょう。</p>
      </Panel>
    );
  }
  const keys = (Object.keys(r.deltas) as StatKey[]).filter((k) => Math.abs(r.deltas[k] ?? 0) >= 0.5 && k !== 'money');
  return (
    <Panel title="前の期間のまとめ" action={<span className="text-[12px] text-ink-3">{r.label}</span>}>
      <motion.div key={r.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {r.deltas.money !== undefined && (
            <span className={cn('font-num rounded-full px-2 text-[11px] leading-6', r.deltas.money >= 0 ? 'bg-ivy-soft text-ivy' : 'bg-brick-soft text-brick')}>
              {r.deltas.money >= 0 ? '+' : '−'}
              {yen(Math.abs(r.deltas.money))}
            </span>
          )}
          {keys.map((k) => {
            const v = r.deltas[k]!;
            const good = STAT_META[k].invert ? v < 0 : v > 0;
            return (
              <span key={k} className={cn('inline-flex items-center gap-1 rounded-full px-2 text-[11px] leading-6 font-bold', good ? 'bg-ivy-soft text-ivy' : 'bg-brick-soft text-brick')}>
                <Icon name={STAT_META[k].icon} size={11} />
                {STAT_META[k].label}
                <span className="font-num">{signed(v)}</span>
              </span>
            );
          })}
        </div>
        {r.notes.length > 0 && (
          <ul className="flex flex-col gap-1 text-[12px] text-ink-2">
            {r.notes.slice(0, 4).map((n, i) => (
              <li key={`${i}-${n}`} className="flex gap-2">
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-3" />
                {n}
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </Panel>
  );
}

/** Each course's standing so far, with the grade it would get if the exams were today. */
export function CourseProgressList() {
  const g = useGameState();
  if (g.active.length === 0 || g.flags.abroadNow === true) return null;
  const prep = Math.floor(examPoints(g) / g.active.length);
  // Classes left this term keep adding understanding, so project it to exam week (no extra study assumed).
  const weeksLeft = Math.max(0, BALANCE.time.examWeek - g.time.week);
  const projected = (a: (typeof g.active)[number]) => {
    const c = getCourse(a.courseId);
    const perWeek = BALANCE.classes.understandingPerWeek * (BALANCE.classes.difficultyFactor[c.difficulty] ?? 1);
    return { ...a, understanding: Math.min(100, a.understanding + perWeek * weeksLeft) };
  };
  const weak = g.active.filter((a) => !isPassing(forecastGrade(g, projected(a), prep))).length;
  return (
    <Panel
      title="授業の見込み"
      action={
        <span className={cn('text-[12px] font-bold', weak > 0 ? 'text-brick' : 'text-ink-3')}>
          {weak > 0 ? `単位が危ない科目 ${weak}つ` : '全科目、単位は取れそう'}
        </span>
      }
    >
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {g.active.map((a) => {
          const c = getCourse(a.courseId);
          const grade = forecastGrade(g, projected(a), prep);
          return (
            <li key={a.courseId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold">{c.name}</p>
                <ProgressBar value={a.understanding} color={courseColor(c)} height={5} label={`${c.name}の理解度`} />
                <p className="font-num mt-0.5 text-[10px] text-ink-3">
                  理解度 {Math.round(a.understanding)}　出席 {Math.round(attendanceRate(a) * 100)}%　課題 {a.tasksDone}/{a.tasksDone + a.tasksMissed}
                </p>
              </div>
              <GradeBadge grade={grade} size="sm" />
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-3">このまま授業に出続けた場合の、学期末の成績の目安です。自習や勉強会で理解度を上げ、課題を出せば良くなります。</p>
    </Panel>
  );
}
