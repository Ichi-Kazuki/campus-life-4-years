import { motion } from 'motion/react';
import { getCourse } from '../../data/courses';
import type { Slot } from '../../types/game';
import { cn } from '../../utils/format';
import { courseColor, DAYS, PERIOD_TIME, PERIODS } from './courseStyle';

export interface TimetableEntry {
  courseId: string;
  state?: 'normal' | 'skip' | 'preview' | 'conflict' | 'locked';
  note?: string;
}

/** Monday–Friday × 5 periods. Courses with two slots appear in both cells. */
export function TimetableGrid({
  entries,
  onSelect,
  compact,
  selectHint,
}: {
  entries: TimetableEntry[];
  onSelect?: (courseId: string) => void;
  compact?: boolean;
  selectHint?: string;
}) {
  const bySlot = new Map<Slot, TimetableEntry[]>();
  for (const e of entries) {
    for (const s of getCourse(e.courseId).slots) bySlot.set(s, [...(bySlot.get(s) ?? []), e]);
  }

  return (
    <div className="grid grid-cols-[28px_repeat(5,minmax(0,1fr))] gap-[5px] text-[11px]" role="table" aria-label="時間割">
      <div role="row" className="contents">
        <span />
        {DAYS.map((d) => (
          <span key={d.key} role="columnheader" className="pb-0.5 text-center font-bold text-ink-3">
            {d.label}
          </span>
        ))}
      </div>
      {PERIODS.map((p) => (
        <div role="row" className="contents" key={p}>
          <span role="rowheader" className="flex flex-col items-center justify-center leading-none text-ink-3">
            <span className="font-num text-[12px] font-bold text-ink-2">{p}</span>
            {!compact && <span className="mt-1 hidden text-[9px] sm:block">{PERIOD_TIME[p]}</span>}
          </span>
          {DAYS.map((d) => {
            const slot = `${d.key}${p}` as Slot;
            const cell = bySlot.get(slot) ?? [];
            const e = cell[0];
            const conflict = cell.length > 1;
            if (!e) {
              return <span key={slot} role="cell" className={cn('rounded-[8px] border border-dashed border-line', compact ? 'h-11' : 'h-14 sm:h-16')} />;
            }
            const c = getCourse(e.courseId);
            const color = courseColor(c);
            const skip = e.state === 'skip';
            const preview = e.state === 'preview';
            return (
              <motion.button
                key={slot}
                role="cell"
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={onSelect ? () => onSelect(e.courseId) : undefined}
                disabled={!onSelect}
                title={`${c.name}${selectHint ? `\n${selectHint}` : ''}`}
                className={cn(
                  'relative flex flex-col justify-between overflow-hidden rounded-[8px] px-1.5 py-1 text-left leading-tight transition-[transform,opacity] disabled:cursor-default',
                  compact ? 'h-11' : 'h-14 sm:h-16',
                  onSelect && 'hover:-translate-y-px',
                  conflict && 'ring-2 ring-brick',
                )}
                style={{
                  background: skip ? 'var(--surface-2)' : preview ? `color-mix(in srgb, ${color} 10%, var(--surface))` : `color-mix(in srgb, ${color} 16%, var(--surface))`,
                  border: `1px ${preview ? 'dashed' : 'solid'} color-mix(in srgb, ${color} ${skip ? 20 : 40}%, transparent)`,
                }}
              >
                <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: skip ? 'var(--line-strong)' : color }} />
                <span className={cn('line-clamp-2 pl-0.5 font-bold', skip ? 'text-ink-3 line-through' : 'text-ink')}>{c.name}</span>
                {!compact && (
                  <span className="hidden truncate pl-0.5 text-[9px] text-ink-3 sm:block">{skip ? '欠席予定' : (e.note ?? `${c.credits}単位`)}</span>
                )}
              </motion.button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
