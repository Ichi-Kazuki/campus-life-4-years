import type { ReactNode } from 'react';
import type { Grade } from '../../types/game';
import { cn } from '../../utils/format';

type Tone = 'neutral' | 'ivy' | 'brick' | 'sky' | 'ginkgo' | 'ink';

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-ink-2',
  ivy: 'bg-ivy-soft text-ivy',
  brick: 'bg-brick-soft text-brick',
  sky: 'bg-sky-soft text-sky',
  ginkgo: 'bg-ginkgo-soft text-[color:var(--ginkgo-ink)] dark:text-ginkgo',
  ink: 'bg-brand text-brand-ink',
};

export function Chip({ tone = 'neutral', children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-bold leading-5 whitespace-nowrap', TONES[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

const GRADE_STYLE: Record<Grade, string> = {
  'A+': 'bg-ginkgo text-ginkgo-ink',
  A: 'bg-ivy text-white',
  B: 'bg-sky text-white',
  C: 'bg-surface-3 text-ink',
  D: 'bg-brick-soft text-brick',
  F: 'bg-brick text-white',
  P: 'bg-surface-3 text-ink-2',
};

export function GradeBadge({ grade, size = 'md' }: { grade: Grade; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = {
    sm: 'h-6 min-w-6 text-[11px] rounded-md',
    md: 'h-8 min-w-8 text-[13px] rounded-lg',
    lg: 'h-12 min-w-12 text-lg rounded-xl',
    xl: 'h-20 min-w-20 text-3xl rounded-2xl',
  };
  return (
    <span className={cn('inline-grid place-items-center px-1.5 font-num font-bold', GRADE_STYLE[grade], sizes[size])} aria-label={`成績 ${grade}`}>
      {grade}
    </span>
  );
}
