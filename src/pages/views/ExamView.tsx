import { AnimatePresence, motion } from 'motion/react';
import { Minus, Moon, Plus } from 'lucide-react';
import { useState } from 'react';
import { courseColor } from '../../components/game/courseStyle';
import { Button } from '../../components/ui/Button';
import { GradeBadge } from '../../components/ui/Chip';
import { Toggle } from '../../components/ui/Controls';
import { ProgressBar } from '../../components/ui/Meter';
import { BALANCE } from '../../config/balance';
import { getCourse } from '../../data/courses';
import { attendanceRate } from '../../game/courses';
import { forecastGrade, isDisqualified } from '../../game/exams';
import { termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { cn } from '../../utils/format';
import { playSound } from '../../utils/sound';

export function ExamView() {
  const g = useGameState();
  const takeExams = useGame((s) => s.takeExams);
  const [prep, setPrep] = useState<Record<string, number>>({});
  const [allNighter, setAllNighter] = useState(false);
  const base = g.exam?.points ?? BALANCE.exam.basePoints;
  const total = base + (allNighter ? BALANCE.exam.allNighterPoints : 0);
  const used = Object.values(prep).reduce((a, b) => a + b, 0);
  const left = total - used;

  const change = (id: string, d: number) => {
    const v = (prep[id] ?? 0) + d;
    if (v < 0 || (d > 0 && left <= 0)) return;
    playSound(d > 0 ? 'select' : 'deselect');
    setPrep({ ...prep, [id]: v });
  };

  const toggleAllNighter = (v: boolean) => {
    setAllNighter(v);
    if (!v && used > base) {
      // Give back points that only existed thanks to the all-nighter, from the most-invested course.
      const next = { ...prep };
      let over = used - base;
      for (const id of Object.keys(next).sort((a, b) => next[b] - next[a])) {
        const take = Math.min(over, next[id]);
        next[id] -= take;
        over -= take;
        if (over <= 0) break;
      }
      setPrep(next);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold text-ink-3">{termName(g.time)}</p>
          <h1 className="text-2xl font-bold">試験期間</h1>
          <p className="mt-1 max-w-[60ch] text-[13px] text-ink-2">試験対策ポイントを科目に振り分けましょう。理解度が低い科目ほど、1ポイントの効果が大きく響きます。</p>
        </div>
        <div className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3">
          <div className="leading-tight">
            <p className="text-[11px] font-bold text-ink-3">残りポイント</p>
            <p className="font-num text-[28px] leading-none font-bold">
              {left}
              <span className="ml-1 text-[13px] font-medium text-ink-3">/ {total}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <motion.span key={i} layout className={cn('h-4 w-2.5 rounded-sm', i < used ? 'bg-ink' : i >= base ? 'bg-brick' : 'bg-ginkgo')} />
            ))}
          </div>
        </div>
      </header>

      <ul className="grid gap-2.5 lg:grid-cols-2">
        {g.active.map((a) => {
          const c = getCourse(a.courseId);
          const p = prep[a.courseId] ?? 0;
          const grade = forecastGrade(g, a, p, allNighter);
          const dq = isDisqualified(a);
          return (
            <li key={a.courseId} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3.5">
              <span className="h-12 w-1 shrink-0 rounded-full" style={{ background: courseColor(c) }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold">{c.name}</p>
                <p className="text-[11px] text-ink-3">
                  出席 {Math.round(attendanceRate(a) * 100)}%　課題 {a.tasksDone}/{a.tasksDone + a.tasksMissed}　試験 {Math.round(c.evaluation.exam * 100)}%
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <ProgressBar value={a.understanding} color={courseColor(c)} height={5} className="max-w-[160px]" label="理解度" />
                  <span className="font-num text-[10px] text-ink-3">理解度 {Math.round(a.understanding)}</span>
                </div>
                {dq && <p className="mt-1 text-[11px] font-bold text-brick">出席不足のため受験資格がありません</p>}
              </div>
              <div className="flex shrink-0 flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-ink-3">見込み</span>
                <AnimatePresence mode="popLayout">
                  <motion.span key={grade} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                    <GradeBadge grade={grade} />
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => change(a.courseId, -1)}
                  disabled={p === 0}
                  className="grid h-9 w-9 place-items-center rounded-[10px] border border-line text-ink-2 hover:border-ink-3 disabled:opacity-30"
                  aria-label={`${c.name}の対策を減らす`}
                >
                  <Minus size={15} />
                </button>
                <span className="font-num w-5 text-center text-[15px] font-bold">{p}</span>
                <button
                  onClick={() => change(a.courseId, 1)}
                  disabled={left <= 0 || dq}
                  className="grid h-9 w-9 place-items-center rounded-[10px] border border-line text-ink-2 hover:border-ink-3 disabled:opacity-30"
                  aria-label={`${c.name}の対策を増やす`}
                >
                  <Plus size={15} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-1 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-brick-soft text-brick">
            <Moon size={20} />
          </span>
          <div>
            <p className="font-bold">一夜漬けをする</p>
            <p className="text-[12px] text-ink-2">
              対策ポイント +{BALANCE.exam.allNighterPoints}。ただし体力を大きく消耗し、約{Math.round(BALANCE.exam.allNighterOversleepChance * 100)}%の確率で寝坊して1科目の試験に遅刻する。
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Toggle checked={allNighter} onChange={toggleAllNighter} label="一夜漬けをする" />
          <Button variant="primary" size="lg" onClick={() => takeExams(prep, allNighter)}>
            {left > 0 ? `あと${left}ポイント残して試験へ` : '試験を受ける'}
          </Button>
        </div>
      </div>
      <p className="text-[12px] text-ink-3">見込みは目安です。当日の調子で数点ぶれることがあります。</p>
    </div>
  );
}
