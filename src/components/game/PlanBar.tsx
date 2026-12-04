import { AnimatePresence, motion } from 'motion/react';
import { MoonStar, X } from 'lucide-react';
import { getAction } from '../../data/actions';
import { planCost } from '../../game/actions';
import { weeklyAp } from '../../game/courses';
import { phaseWeeks } from '../../game/time';
import { goalPending } from '../../game/goals';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { cn } from '../../utils/format';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

function ApPips({ total, used }: { total: number; used: number }) {
  const count = Math.ceil(total);
  return (
    <div className="flex items-center gap-[3px]" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const half = i === count - 1 && total % 1 !== 0;
        const filled = i < used;
        return (
          <motion.span
            key={i}
            layout
            className={cn('h-4 rounded-[4px] transition-colors', half ? 'w-1.5' : 'w-3', filled ? 'bg-ink' : 'bg-ginkgo')}
            animate={{ scale: filled ? 0.86 : 1 }}
          />
        );
      })}
    </div>
  );
}

export function PlanBar() {
  const g = useGameState();
  const removeActionAt = useGame((s) => s.removeActionAt);
  const clearPlan = useGame((s) => s.clearPlan);
  const advanceWeek = useGame((s) => s.advanceWeek);
  const ap = weeklyAp(g);
  const used = planCost(g.plan);
  const left = ap.free - used;
  const dueNow = g.tasks.filter((t) => t.dueWeek <= phaseWeeks(g.time.week).end).length;
  const plansStudy = g.plan.some((id) => (getAction(id)?.taskEffort ?? 0) > 0);
  const needsGoal = goalPending(g);
  const blocked = g.eventQueue.length > 0 || needsGoal;

  return (
    <div
      className="sticky bottom-[calc(56px+env(safe-area-inset-bottom))] z-20 -mx-3 mt-6 border-t border-line bg-paper/92 px-3 py-3 backdrop-blur-md sm:-mx-5 sm:px-5 md:bottom-0"
      data-tutorial="planbar"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap">
        <div className="order-1 flex shrink-0 items-center gap-3">
          <div className="leading-tight">
            <p className="text-[11px] text-ink-3">残り時間</p>
            <p className="font-num text-[18px] font-bold">
              {left % 1 === 0 ? left : left.toFixed(1)}
              <span className="ml-0.5 text-[11px] font-medium text-ink-3">/ {ap.free}AP</span>
            </p>
            {ap.committed > 0 && <p className="text-[10px] font-bold text-ink-3">チャンスで −{ap.committed}AP</p>}
          </div>
          <ApPips total={ap.free} used={used} />
        </div>

        <div
          className={cn(
            'order-3 min-h-9 w-full min-w-0 items-center gap-1.5 overflow-x-auto scroll-thin sm:flex lg:order-2 lg:w-auto lg:flex-1',
            g.plan.length > 0 ? 'flex' : 'hidden',
          )}
        >
          <AnimatePresence initial={false}>
            {g.plan.length === 0 && (
              <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="hidden text-[13px] text-ink-3 sm:inline">
                選んだ1週間の過ごし方を、この期間の3週間くり返します。余った時間は休息になります。
              </motion.span>
            )}
            {g.plan.map((id, i) => {
              const a = getAction(id);
              if (!a) return null;
              return (
                <motion.button
                  key={`${id}-${i}`}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => removeActionAt(i)}
                  className="group flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface pr-2 pl-2.5 text-[12px] font-bold transition-colors hover:border-brick/50"
                  aria-label={`${a.name}を計画から外す`}
                >
                  <Icon name={a.icon} size={14} className="text-ink-2" />
                  {a.name}
                  <X size={13} className="text-ink-3 group-hover:text-brick" />
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-2 lg:order-3">
          {needsGoal && (
            <span className="hidden items-center gap-1 text-[12px] font-bold text-brick sm:flex">
              <Icon name="Target" size={14} />
              学期目標を選んでください
            </span>
          )}
          {dueNow > 0 && !plansStudy && !needsGoal && (
            <span className="hidden items-center gap-1 text-[12px] font-bold text-brick sm:flex">
              <Icon name="Hourglass" size={14} />
              この期間の課題 {dueNow}件
            </span>
          )}
          {g.plan.length > 0 && (
            <Button variant="ghost" size="md" onClick={clearPlan}>
              クリア
            </Button>
          )}
          <Button
            variant="primary"
            size="lg"
            icon={<MoonStar size={18} />}
            onClick={advanceWeek}
            disabled={blocked}
            title={needsGoal ? '先に今学期の目標を選んでください' : blocked ? '先にイベントに答えてください' : undefined}
          >
            この期間を過ごす
          </Button>
        </div>
      </div>
    </div>
  );
}
