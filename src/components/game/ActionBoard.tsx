import { motion } from 'motion/react';
import { Lock } from 'lucide-react';
import { ACTION_CATEGORIES } from '../../data/actions';
import { actionAvailable, planCost, visibleActions, wagePerShift } from '../../game/actions';
import { weeklyAp } from '../../game/courses';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { ActionCategory, ActionDef } from '../../types/content';
import type { GameState } from '../../types/game';
import { cn, yen } from '../../utils/format';
import { Segmented } from '../ui/Controls';
import { Icon } from '../ui/Icon';
import { EffectPreview } from './EffectPreview';

const CATEGORY_COLOR: Record<ActionCategory, string> = {
  study: 'var(--stat-academic)',
  life: 'var(--stat-stamina)',
  social: 'var(--stat-social)',
  career: 'var(--stat-career)',
};

function extras(a: ActionDef, g: GameState): string[] {
  const out: string[] = [];
  if (a.wage) out.push(`約${yen(Math.round(wagePerShift(g) / 100) * 100)}`);
  if (a.taskEffort) out.push('課題が進む');
  if (a.studyPower) out.push(a.studyFocus ? '苦手科目の理解↑' : '授業の理解↑');
  return out;
}

function ActionCard({ a, g, count, canAfford, onAdd }: { a: ActionDef; g: GameState; count: number; canAfford: boolean; onAdd: () => void }) {
  const available = actionAvailable(a, g);
  const disabled = !available || !canAfford;
  const effects = { ...(a.stats ?? {}), ...(a.progress ?? {}) };
  if (a.wage) delete (effects as Record<string, number>).money;

  return (
    <motion.button
      layout
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onClick={onAdd}
      disabled={disabled}
      className={cn(
        'group relative flex h-full flex-col gap-2 rounded-card border bg-surface p-3.5 text-left transition-[border-color,box-shadow,transform] duration-150',
        available ? 'border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft' : 'border-dashed border-line opacity-60',
        available && !canAfford && 'opacity-55 hover:translate-y-0',
        count > 0 && 'border-ink/50',
      )}
      aria-label={`${a.name}を計画に追加`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]"
          style={{ background: `color-mix(in srgb, ${CATEGORY_COLOR[a.category]} 14%, transparent)`, color: CATEGORY_COLOR[a.category] }}
        >
          {available ? <Icon name={a.icon} size={18} /> : <Lock size={16} />}
        </span>
        <span className="flex items-center gap-1">
          {count > 0 && (
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="font-num rounded-full bg-ink px-1.5 text-[10px] leading-5 text-surface">
              ×{count}
            </motion.span>
          )}
          <span className="font-num rounded-full border border-line px-1.5 text-[10px] leading-5 text-ink-2">{a.cost}AP</span>
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-[14px] font-bold leading-snug">{a.name}</p>
        <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-ink-3">{available ? a.description : (a.lockedText ?? '条件を満たしていません')}</p>
      </div>
      {available && (
        <div className="mt-auto flex flex-col gap-1.5 pt-1">
          <EffectPreview effects={effects} max={4} />
          {extras(a, g).length > 0 && (
            <span className="flex flex-wrap gap-1">
              {extras(a, g).map((x) => (
                <span key={x} className="rounded-md bg-surface-3 px-1.5 text-[10px] leading-5 font-bold text-ink-2">
                  {x}
                </span>
              ))}
            </span>
          )}
        </div>
      )}
    </motion.button>
  );
}

export function ActionBoard({ category, onCategory }: { category: ActionCategory | 'all'; onCategory: (c: ActionCategory | 'all') => void }) {
  const g = useGameState();
  const addAction = useGame((s) => s.addAction);
  const free = weeklyAp(g).free;
  const used = planCost(g.plan);
  const inCategory = visibleActions(g).filter((a) => category === 'all' || a.category === category);
  const actions = inCategory.filter((a) => actionAvailable(a, g));
  const locked = inCategory.filter((a) => !actionAvailable(a, g));

  return (
    <section data-tutorial="actions" aria-labelledby="actions-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="actions-title" className="text-[15px] font-bold">
            1週間の過ごし方を選ぶ（3週続く）
          </h2>
          <p className="text-[12px] text-ink-3">カードを押すと下の計画に追加されます。同じ行動を何回選んでも構いません。</p>
        </div>
        <Segmented<ActionCategory | 'all'>
          size="sm"
          value={category}
          onChange={onCategory}
          options={[{ value: 'all', label: 'すべて' }, ...ACTION_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))]}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-4">
        {actions.map((a) => (
          <ActionCard
            key={a.id}
            a={a}
            g={g}
            count={g.plan.filter((id) => id === a.id).length}
            canAfford={used + a.cost <= free}
            onAdd={() => addAction(a.id)}
          />
        ))}
      </div>
      {locked.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[12px] font-bold text-ink-3">まだ解放されていない行動</p>
          <ul className="flex flex-wrap gap-1.5">
            {locked.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 py-1 text-[12px] text-ink-3"
                title={a.lockedText}
              >
                <Lock size={12} />
                <span className="font-bold text-ink-2">{a.name}</span>
                <span className="hidden sm:inline">{a.lockedText}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
