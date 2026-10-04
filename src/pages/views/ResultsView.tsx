import { motion } from 'motion/react';
import { useEffect } from 'react';
import { courseColor } from '../../components/game/courseStyle';
import { Button } from '../../components/ui/Button';
import { GradeBadge } from '../../components/ui/Chip';
import { AnimatedNumber } from '../../components/ui/Meter';
import { getCourse } from '../../data/courses';
import { formatGpa, isPassing } from '../../game/grades';
import { isFinalTerm, termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { cn, signed } from '../../utils/format';
import { playSound } from '../../utils/sound';

const STAGGER = 0.28;

export function ResultsView() {
  const g = useGameState();
  const next = useGame((s) => s.continueFromResults);
  const r = g.results;
  const count = r?.records.length ?? 0;

  useEffect(() => {
    if (!r) return;
    const timers = r.records.map((rec, i) =>
      window.setTimeout(() => playSound(isPassing(rec.grade) ? (rec.grade === 'A+' ? 'coin' : 'click') : 'deselect'), 500 + i * STAGGER * 1000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [r]);

  if (!r) return null;
  const summaryDelay = 0.5 + count * STAGGER + 0.2;
  const delta = r.newGpa !== null && r.prevGpa !== null ? r.newGpa - r.prevGpa : null;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <p className="text-[12px] font-bold text-ink-3">{termName(r)}</p>
        <h1 className="text-2xl font-bold">成績発表</h1>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ul className="flex flex-col gap-2">
          {r.records.map((rec, i) => {
            const c = getCourse(rec.courseId);
            const pass = isPassing(rec.grade);
            return (
              <motion.li
                key={`${rec.courseId}-${i}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * STAGGER, duration: 0.35 }}
                className={cn('flex items-center gap-3 rounded-card border bg-surface p-3.5', pass ? 'border-line' : 'border-brick/40')}
              >
                <span className="h-10 w-1 shrink-0 rounded-full" style={{ background: courseColor(c) }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{c.name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-surface-3">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: pass ? 'var(--ink-2)' : 'var(--brick)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${rec.score}%` }}
                        transition={{ delay: 0.4 + i * STAGGER, duration: 0.6 }}
                      />
                    </div>
                    <span className="font-num shrink-0 text-[11px] whitespace-nowrap text-ink-3">{rec.score}点</span>
                    <span className="shrink-0 text-[11px] whitespace-nowrap text-ink-3">{c.credits}単位</span>
                  </div>
                </div>
                <motion.span
                  initial={{ scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.5 + i * STAGGER, type: 'spring', stiffness: 320, damping: 14 }}
                >
                  <GradeBadge grade={rec.grade} size="lg" />
                </motion.span>
              </motion.li>
            );
          })}
        </ul>

        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: summaryDelay }}
          className="sticky top-20 flex flex-col gap-4 rounded-panel border border-line bg-surface p-5"
        >
          <div>
            <p className="text-[11px] font-bold text-ink-3">今学期のGPA</p>
            <p className="font-num text-[52px] leading-none font-bold">
              {r.semesterGpa === null ? '—' : <AnimatedNumber value={r.semesterGpa} format={(n) => n.toFixed(2)} />}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
            <div>
              <p className="text-[11px] font-bold text-ink-3">累積GPA</p>
              <p className="font-num text-[20px] font-bold">{formatGpa(r.newGpa)}</p>
              {delta !== null && <p className={cn('font-num text-[11px]', delta >= 0 ? 'text-ivy' : 'text-brick')}>{signed(delta, 2)}</p>}
            </div>
            <div>
              <p className="text-[11px] font-bold text-ink-3">修得単位</p>
              <p className="font-num text-[20px] font-bold">+{r.creditsEarned}</p>
            </div>
          </div>
          {r.notes.length > 0 && (
            <ul className="flex flex-col gap-1.5 border-t border-line pt-4 text-[13px] text-ink-2">
              {r.notes.map((n) => (
                <li key={n} className="flex gap-2">
                  <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-3" />
                  {n}
                </li>
              ))}
            </ul>
          )}
          <Button variant="primary" size="lg" block onClick={next}>
            {isFinalTerm(r) ? '卒業判定へ' : '休暇へ'}
          </Button>
        </motion.aside>
      </div>
    </div>
  );
}
