import { ArrowDown, ArrowUp } from 'lucide-react';
import { PROGRESS_META, STAT_META } from '../../data/stats';
import type { ProgressKey, StatKey } from '../../types/game';
import { cn } from '../../utils/format';
import { Icon } from '../ui/Icon';

const STAT_KEYS = new Set(Object.keys(STAT_META));

/** Direction-only preview of what something will change. Exact numbers stay hidden on purpose. */
export function EffectPreview({
  effects,
  max = 5,
  size = 'sm',
}: {
  effects: Partial<Record<StatKey | ProgressKey, number>>;
  max?: number;
  size?: 'sm' | 'md';
}) {
  const items = Object.entries(effects)
    .filter(([, v]) => v !== undefined && v !== 0)
    .sort((a, b) => Math.abs(b[1]!) - Math.abs(a[1]!))
    .slice(0, max);

  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {items.map(([k, v]) => {
        const isStat = STAT_KEYS.has(k);
        const meta = isStat ? STAT_META[k as StatKey] : PROGRESS_META[k as ProgressKey];
        const invert = isStat && STAT_META[k as StatKey].invert;
        const up = v! > 0;
        const good = invert ? !up : up;
        const strong = Math.abs(v!) >= (k === 'money' ? 5000 : k === 'stamina' ? 15 : isStat ? 3 : 8);
        return (
          <span
            key={k}
            className={cn('inline-flex items-center gap-0.5', size === 'sm' ? 'text-[11px]' : 'text-[12px]', good ? 'text-ivy' : 'text-brick')}
            title={`${meta.label}${up ? 'が上がる' : 'が下がる'}`}
          >
            <Icon name={meta.icon} size={size === 'sm' ? 12 : 14} className="text-ink-3" />
            <span className="sr-only">{meta.label}</span>
            {up ? <ArrowUp size={11} strokeWidth={2.6} /> : <ArrowDown size={11} strokeWidth={2.6} />}
            {strong && (up ? <ArrowUp size={11} strokeWidth={2.6} className="-ml-1.5" /> : <ArrowDown size={11} strokeWidth={2.6} className="-ml-1.5" />)}
          </span>
        );
      })}
    </span>
  );
}
