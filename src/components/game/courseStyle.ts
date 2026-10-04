import type { CourseDef } from '../../types/content';

/** Colour for a course block, derived from its main subject tag. */
export function courseColor(c: CourseDef): string {
  const t = c.tags;
  if (t.includes('seminar')) return 'var(--ginkgo)';
  if (t.includes('abroad')) return 'var(--stat-english)';
  if (t.includes('programming')) return 'var(--stat-skill)';
  if (t.includes('english')) return 'var(--stat-english)';
  if (t.includes('math') || t.includes('stats')) return 'var(--stat-academic)';
  if (t.includes('econ')) return 'var(--stat-career)';
  if (t.includes('law')) return 'var(--stat-reputation)';
  if (t.includes('business')) return 'var(--stat-money)';
  if (t.includes('humanities')) return 'var(--stat-social)';
  return 'var(--ink-3)';
}

export const DAYS = [
  { key: 'mon', label: '月' },
  { key: 'tue', label: '火' },
  { key: 'wed', label: '水' },
  { key: 'thu', label: '木' },
  { key: 'fri', label: '金' },
] as const;

export const PERIODS = [1, 2, 3, 4, 5] as const;

export const PERIOD_TIME: Record<number, string> = { 1: '9:00', 2: '10:40', 3: '13:00', 4: '14:40', 5: '16:20' };

export function slotLabel(c: CourseDef): string {
  return c.slots
    .map((s) => {
      const day = DAYS.find((d) => s.startsWith(d.key))?.label ?? '';
      return `${day}${s.slice(3)}`;
    })
    .join('・');
}
