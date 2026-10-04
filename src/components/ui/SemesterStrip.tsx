import { motion } from 'motion/react';
import { BALANCE } from '../../config/balance';
import type { GameTime } from '../../types/game';
import { termIndex } from '../../game/time';
import { cn } from '../../utils/format';

/**
 * The 8-term strip: the spine of the whole UI. Each segment is one semester of the four years.
 */
export function SemesterStrip({
  time,
  compact,
  className,
  showLabels = true,
}: {
  time: GameTime | null;
  compact?: boolean;
  className?: string;
  showLabels?: boolean;
}) {
  const current = time ? termIndex(time) : -1;
  const weekRatio = time ? Math.min(1, Math.max(0, time.week / BALANCE.time.weeksPerTerm)) : 0;

  return (
    <div className={cn('flex w-full items-end gap-[6px]', className)} aria-label="4年間の進行状況">
      {Array.from({ length: 4 }, (_, y) => (
        <div key={y} className="flex flex-1 flex-col gap-1">
          <div className="flex gap-[3px]">
            {[0, 1].map((t) => {
              const idx = y * 2 + t;
              const done = idx < current;
              const active = idx === current;
              return (
                <div
                  key={t}
                  className={cn('relative flex-1 overflow-hidden rounded-[3px]', compact ? 'h-[6px]' : 'h-2.5', done ? 'bg-ink' : 'bg-line')}
                  title={`${y + 1}年${t === 0 ? '春' : '秋'}学期`}
                >
                  {active && (
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-ginkgo"
                      initial={false}
                      animate={{ width: `${Math.max(8, weekRatio * 100)}%` }}
                      transition={{ type: 'spring', stiffness: 90, damping: 20 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          {showLabels && (
            <span className={cn('font-num text-[10px] leading-none', y * 2 <= current && current <= y * 2 + 1 ? 'text-ink' : 'text-ink-3')}>
              {y + 1}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
