import { motion, useSpring, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { cn } from '../../utils/format';

/** Horizontal bar. `value` is 0–100. */
export function ProgressBar({
  value,
  color = 'var(--ink)',
  height = 6,
  className,
  track = 'bg-surface-3',
  label,
}: {
  value: number;
  color?: string;
  height?: number;
  className?: string;
  track?: string;
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('relative w-full overflow-hidden rounded-full', track, className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ width: `${v}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
      />
    </div>
  );
}

/** Smoothly counts toward `value`. Renders a motion value, so no React re-render per frame. */
export function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toString(),
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const spring = useSpring(value, { stiffness: 90, damping: 20 });
  const text = useTransform(spring, (n) => format(n));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{text}</motion.span>;
}

/** Circular progress ring. */
export function Ring({
  value,
  size = 64,
  stroke = 6,
  color = 'var(--ink)',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Small dots for 1–5 ratings (difficulty, workload). */
export function Dots({ value, max = 5, color = 'var(--ink)' }: { value: number; max?: number; color?: string }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-label={`${value} / ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className="h-[6px] w-[6px] rounded-full"
          style={{ background: i < value ? color : 'var(--surface-3)' }}
        />
      ))}
    </span>
  );
}
