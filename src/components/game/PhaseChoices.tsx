import { motion } from 'motion/react';
import { Check, TriangleAlert } from 'lucide-react';
import { BALANCE } from '../../config/balance';
import { getGoal } from '../../data/goals';
import { getOpportunity } from '../../data/opportunities';
import { planCost } from '../../game/actions';
import { weeklyAp } from '../../game/courses';
import { goalPending, goalProgress } from '../../game/goals';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { ActionCategory, Effects, OpportunityDef } from '../../types/content';
import type { GameState, ProgressKey, StatKey } from '../../types/game';
import { cn } from '../../utils/format';
import { Icon } from '../ui/Icon';
import { EffectPreview } from './EffectPreview';
import { CastPortrait } from './CastPortrait';

const CATEGORY_COLOR: Record<ActionCategory, string> = {
  study: 'var(--stat-academic)',
  life: 'var(--stat-stamina)',
  social: 'var(--stat-social)',
  career: 'var(--stat-career)',
};

const CATEGORY_LABEL: Record<ActionCategory, string> = { study: '学業', life: '生活', social: '交流', career: 'キャリア' };

function previewOf(e: Effects): Partial<Record<StatKey | ProgressKey, number>> {
  return { ...(e.stats ?? {}), ...(e.progress ?? {}) };
}

// ───────────────────────── Term goal ─────────────────────────

/** Goal picker at the start of a term, then a compact progress line for the rest of it. */
export function TermGoal() {
  const g = useGameState();
  const choose = useGame((s) => s.chooseGoal);

  if (goalPending(g)) {
    return (
      <section aria-labelledby="goal-title" data-tutorial="goal" className="rounded-panel border-2 border-ink/80 bg-surface p-4 sm:p-5">
        <div className="mb-3">
          <h2 id="goal-title" className="flex items-center gap-1.5 text-[15px] font-bold">
            <Icon name="Target" size={17} />
            今学期の目標を1つ選ぶ
          </h2>
          <p className="text-[12px] text-ink-3">学期末の成績発表で判定されます。達成するとボーナスがもらえます。</p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {g.goal.choices.map((id) => {
            const goal = getGoal(id);
            if (!goal) return null;
            return (
              <motion.button
                key={id}
                whileTap={{ scale: 0.97 }}
                onClick={() => choose(id)}
                className="flex flex-col gap-2 rounded-card border border-line bg-surface p-3.5 text-left transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft"
              >
                <span className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-ginkgo/25 text-ink">
                    <Icon name={goal.icon} size={16} />
                  </span>
                  <span className="text-[14px] font-bold leading-snug">{goal.title}</span>
                </span>
                <span className="text-[12px] leading-relaxed text-ink-3">{goal.description}</span>
                <span className="mt-auto flex items-center gap-1.5 pt-1 text-[11px] font-bold text-ink-2">
                  達成すると
                  <EffectPreview effects={previewOf(goal.reward)} max={3} />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>
    );
  }

  const goal = getGoal(g.goal.id);
  const p = goalProgress(g);
  if (!goal || !p) return null;
  const ratio = p.target > 0 ? Math.max(0, Math.min(1, p.current / p.target)) : 0;
  return (
    <section data-tutorial="goal" className="flex items-center gap-3 rounded-panel border border-line bg-surface px-4 py-3" aria-label="今学期の目標">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-ginkgo/25 text-ink">
        <Icon name={goal.icon} size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-ink-3">今学期の目標</p>
        <p className="truncate text-[14px] font-bold">{goal.title}</p>
      </div>
      <div className="w-[42%] max-w-[260px] shrink-0">
        <div className="h-2 overflow-hidden rounded-full bg-surface-3">
          <motion.div className="h-full rounded-full bg-ink" initial={false} animate={{ width: `${ratio * 100}%` }} />
        </div>
        <p className="font-num mt-1 truncate text-right text-[11px] text-ink-2">{p.label}</p>
      </div>
    </section>
  );
}

// ───────────────────────── Opportunities ─────────────────────────

function OpportunityCard({
  o,
  taken,
  canTake,
  reason,
  onToggle,
}: {
  o: OpportunityDef;
  taken: boolean;
  canTake: boolean;
  reason: string | null;
  onToggle: () => void;
}) {
  const disabled = !taken && !canTake;
  const color = CATEGORY_COLOR[o.category];
  return (
    <motion.button
      layout
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={taken}
      className={cn(
        'relative flex h-full flex-col gap-2 rounded-card border bg-surface p-3.5 text-left transition-[border-color,box-shadow,opacity,transform] duration-150',
        taken ? 'border-ink shadow-soft ring-2 ring-ink/80' : 'border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft',
        disabled && 'opacity-55 hover:translate-y-0',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        {o.cast ? (
          <CastPortrait id={o.cast.id} mood={o.cast.mood} size={40} />
        ) : (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]" style={{ background: `color-mix(in srgb, ${color} 14%, transparent)`, color }}>
            <Icon name={o.icon} size={18} />
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="rounded-full px-1.5 text-[10px] leading-5 font-bold" style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}>
            {CATEGORY_LABEL[o.category]}
          </span>
          <span className="font-num rounded-full border border-line px-1.5 text-[10px] leading-5 text-ink-2">毎週{o.cost}AP</span>
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-[14px] font-bold leading-snug">{o.title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-ink-3">{o.description}</p>
      </div>
      <div className="mt-auto flex flex-col gap-1.5 pt-1">
        <EffectPreview effects={previewOf(o.effects)} max={5} />
        {o.tags && o.tags.length > 0 && (
          <span className="flex flex-wrap gap-1">
            {o.tags.map((t) => (
              <span key={t} className="rounded-md bg-surface-3 px-1.5 text-[10px] leading-5 font-bold text-ink-2">
                {t}
              </span>
            ))}
          </span>
        )}
        {o.declined?.warning && !taken && (
          <span className="flex items-center gap-1 text-[11px] font-bold text-brick">
            <TriangleAlert size={12} />
            {o.declined.warning}
          </span>
        )}
        <span
          className={cn(
            'mt-1 flex h-8 items-center justify-center gap-1 rounded-full text-[12px] font-bold',
            taken ? 'bg-ink text-surface' : 'border border-line text-ink-2',
          )}
        >
          {taken ? (
            <>
              <Check size={14} strokeWidth={2.6} />
              参加する（押すと取り消し）
            </>
          ) : (
            (reason ?? 'このチャンスに乗る')
          )}
        </span>
      </div>
    </motion.button>
  );
}

function blockReason(g: GameState, o: OpportunityDef, freeAfterPlan: number): string | null {
  if (g.opportunities.taken.length >= BALANCE.opportunities.maxTaken) return `選べるのは${BALANCE.opportunities.maxTaken}つまで`;
  if (o.cost > freeAfterPlan) return '時間が足りない（行動を減らす）';
  return null;
}

/** This phase's opportunities: take up to two, the rest pass by. */
export function OpportunityBoard() {
  const g = useGameState();
  const toggle = useGame((s) => s.toggleOpportunity);
  const offered = g.opportunities.offered.map((id) => getOpportunity(id)).filter((o): o is OpportunityDef => o !== undefined);
  if (g.phase !== 'planning' || offered.length === 0) return null;

  const freeAfterPlan = weeklyAp(g).free - planCost(g.plan);

  return (
    <section aria-labelledby="opp-title" data-tutorial="opportunities">
      <div className="mb-3">
        <h2 id="opp-title" className="text-[15px] font-bold">
          この期間のチャンス
          <span className="font-num ml-2 text-[12px] font-medium text-ink-3">
            {g.opportunities.taken.length}/{BALANCE.opportunities.maxTaken}
          </span>
        </h2>
        <p className="text-[12px] text-ink-3">
          {BALANCE.opportunities.maxTaken}つまで選べます。参加すると、この期間は毎週その分の時間を使います。選ばなかったチャンスは過ぎていきます。
        </p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {offered.map((o) => {
          const taken = g.opportunities.taken.includes(o.id);
          const reason = taken ? null : blockReason(g, o, freeAfterPlan);
          return <OpportunityCard key={o.id} o={o} taken={taken} canTake={reason === null} reason={reason} onToggle={() => toggle(o.id)} />;
        })}
      </div>
    </section>
  );
}
