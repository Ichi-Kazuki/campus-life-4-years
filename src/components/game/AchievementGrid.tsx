import { Lock } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements';
import { cn } from '../../utils/format';
import { Icon } from '../ui/Icon';

const RARITY: Record<string, { label: string; ring: string }> = {
  common: { label: 'コモン', ring: 'border-line' },
  rare: { label: 'レア', ring: 'border-sky/50' },
  epic: { label: 'エピック', ring: 'border-[color:var(--stat-skill)]/50' },
  legendary: { label: 'レジェンド', ring: 'border-ginkgo' },
};

/** `run` = unlocked in the current playthrough; `ever` = unlocked in any playthrough. */
export function AchievementGrid({ run, ever }: { run?: string[]; ever: Record<string, number> }) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {ACHIEVEMENTS.map((a) => {
        const thisRun = run?.includes(a.id) ?? false;
        const known = thisRun || !!ever[a.id];
        const secret = a.hidden && !known;
        return (
          <li
            key={a.id}
            className={cn(
              'flex items-start gap-3 rounded-card border bg-surface p-3.5',
              known ? RARITY[a.rarity].ring : 'border-dashed border-line',
              !known && 'opacity-70',
            )}
          >
            <span
              className={cn(
                'grid h-10 w-10 shrink-0 place-items-center rounded-[11px]',
                thisRun ? 'bg-ginkgo text-ginkgo-ink' : known ? 'bg-surface-3 text-ink' : 'bg-surface-2 text-ink-3',
              )}
            >
              {known ? <Icon name={a.icon} size={20} /> : <Lock size={16} />}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2">
                <p className="font-bold">{secret ? '？？？' : a.title}</p>
                <span className="text-[10px] font-bold text-ink-3">{RARITY[a.rarity].label}</span>
              </div>
              <p className="text-[12px] leading-relaxed text-ink-2">{secret ? '隠し実績' : a.description}</p>
              {run && known && !thisRun && <p className="mt-0.5 text-[11px] text-ink-3">過去のプレイで獲得済み</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
