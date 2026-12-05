import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { STAT_META } from '../../data/stats';
import { absWeek, calendarDate, phaseName, termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import type { StatKey, WeekReport } from '../../types/game';
import { cn, signed, yen } from '../../utils/format';
import { seasonOf } from '../game/season';
import { Icon } from '../ui/Icon';

const SEASON_BG = {
  spring: 'linear-gradient(160deg, #F7D9E1 0%, #CFE3F2 100%)',
  summer: 'linear-gradient(160deg, #BDE3F5 0%, #E6F5FB 100%)',
  fall: 'linear-gradient(160deg, #F3CF97 0%, #FBEBD5 100%)',
  winter: 'linear-gradient(160deg, #C7D4E2 0%, #F2F5F8 100%)',
} as const;

interface Shown {
  report: WeekReport;
  title: string;
  date: string;
  season: keyof typeof SEASON_BG;
  /** The phase that just ended. */
  from: string;
}

/**
 * A short full-screen beat between phases: the calendar moves on and the biggest changes of the
 * phase that just ended are shown. Tap anywhere to skip.
 */
export function PhaseTransition() {
  const g = useGameState();
  // Every game action copies the whole state, so reports are compared by the phase they belong to,
  // not by object identity. The phase present when the screen opened (e.g. after Continue) is not announced.
  const key = g.lastReport ? `${absWeek(g.time)}:${g.lastReport.label}` : null;
  const [initial] = useState(key);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const report = g.lastReport;
  const active = key !== null && key !== initial && key !== dismissed && g.phase === 'planning';

  let shown: Shown | null = null;
  if (active && report) {
    const d = calendarDate(g.time);
    shown = {
      report,
      title: `${termName(g.time)} ${phaseName(g.time.week)}`,
      date: `${d.year}年${d.month}月`,
      season: seasonOf(g.time),
      from: report.label,
    };
  }

  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => setDismissed(key), 2600);
    return () => window.clearTimeout(t);
  }, [active, key]);

  const top = shown
    ? (Object.entries(shown.report.deltas) as [StatKey, number][])
        .filter(([k, v]) => (k === 'money' ? Math.abs(v) >= 1000 : Math.abs(v) >= 1))
        .sort((a, b) => (b[0] === 'money' ? Math.abs(b[1]) / 5000 : Math.abs(b[1])) - (a[0] === 'money' ? Math.abs(a[1]) / 5000 : Math.abs(a[1])))
        .slice(0, 4)
    : [];
  const headline = shown?.report.notes.find((n) => !n.startsWith('課題を') && !n.startsWith('授業を')) ?? shown?.report.notes[0];

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          key={shown.title + shown.date}
          className="fixed inset-0 z-[70] grid cursor-pointer place-items-center p-6"
          style={{ background: SEASON_BG[shown.season] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          onClick={() => setDismissed(key)}
          role="status"
          aria-live="polite"
        >
          <div className="flex w-full max-w-[460px] flex-col items-center text-center text-[#1C2B3A]">
            <motion.p
              className="text-[12px] font-bold opacity-60"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.6, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {shown.from} が過ぎた
            </motion.p>
            <div className="relative mt-3 h-[92px] w-[150px]" style={{ perspective: 600 }}>
              <div className="absolute inset-0 rounded-[14px] bg-white shadow-[0_10px_30px_rgba(28,43,58,.18)]" />
              <motion.div
                className="absolute inset-x-0 top-0 h-1/2 origin-bottom rounded-t-[14px] bg-[#E07A3F]"
                initial={{ rotateX: 0 }}
                animate={{ rotateX: -180, opacity: [1, 1, 0] }}
                transition={{ duration: 0.7, delay: 0.25, ease: 'easeIn' }}
              />
              <div className="absolute inset-0 grid place-items-center">
                <span className="font-num text-[30px] font-bold">{shown.date.replace(/^\d+年/, '')}</span>
              </div>
            </div>
            <motion.h2
              className="mt-4 text-[26px] font-bold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 }}
            >
              {shown.title}
            </motion.h2>
            {headline && (
              <motion.p
                className="mt-2 text-[14px] leading-relaxed opacity-80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ delay: 1 }}
              >
                {headline}
              </motion.p>
            )}
            {top.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {top.map(([k, v], i) => {
                  const good = STAT_META[k].invert ? v < 0 : v > 0;
                  return (
                    <motion.span
                      key={k}
                      initial={{ opacity: 0, scale: 0.7, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: 1.15 + i * 0.12, type: 'spring', stiffness: 320, damping: 18 }}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 text-[12px] leading-7 font-bold',
                        good ? 'text-[#2F7A5B]' : 'text-[#B5442E]',
                      )}
                    >
                      <Icon name={STAT_META[k].icon} size={12} />
                      {STAT_META[k].label}
                      <span className="font-num">{k === 'money' ? `${v > 0 ? '+' : '−'}${yen(Math.abs(v))}` : signed(v)}</span>
                    </motion.span>
                  );
                })}
              </div>
            )}
            <motion.p className="mt-6 text-[11px] opacity-50" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ delay: 1.6 }}>
              タップで進む
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
