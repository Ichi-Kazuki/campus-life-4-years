import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { CampusArt } from '../../components/game/CampusArt';
import { EffectPreview } from '../../components/game/EffectPreview';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { VACATION_ACTIVITIES } from '../../data/vacations';
import { VACATION_LABEL } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { VacationActivity } from '../../types/content';
import { cn, yen } from '../../utils/format';
import { playSound } from '../../utils/sound';

const SPECIAL_EFFECTS: Record<string, Record<string, number>> = {
  summer_intern: { career: 1, skill: 1, jobHunt: 1 },
  intensive: { academic: 1, stress: 1 },
};

export function VacationView() {
  const g = useGameState();
  const finish = useGame((s) => s.finishVacation);
  const [picks, setPicks] = useState<string[]>([]);
  const kind = g.vacation?.kind ?? 'summer';
  const activities = VACATION_ACTIVITIES.filter((a) => a.kinds.includes(kind));
  const used = picks.reduce((n, id) => n + (activities.find((a) => a.id === id)?.slots ?? 1), 0);
  const cost = picks.reduce((n, id) => n + (activities.find((a) => a.id === id)?.cost ?? 0), 0);

  const toggle = (a: VacationActivity) => {
    if (picks.includes(a.id)) {
      playSound('deselect');
      setPicks(picks.filter((x) => x !== a.id));
      return;
    }
    if (used + a.slots > 2) return;
    playSound('select');
    setPicks([...picks, a.id]);
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-panel border border-line">
        <CampusArt season={kind === 'summer' ? 'summer' : 'spring'} className="h-[150px] sm:h-[180px]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-5 text-white">
          <p className="text-[12px] font-bold opacity-80">{g.time.year}年生の長期休暇</p>
          <h1 className="text-[28px] leading-tight font-bold">{VACATION_LABEL[kind]}</h1>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[60ch] text-[13px] text-ink-2">休暇の過ごし方を2枠まで選べます。何も選ばなければ、ゆっくり休んで体力が戻ります。</p>
        <div className="flex items-center gap-2" aria-label={`使用中 ${used}/2枠`}>
          {[0, 1].map((i) => (
            <span key={i} className={cn('h-3 w-10 rounded-full transition-colors', i < used ? 'bg-ink' : 'bg-ginkgo')} />
          ))}
          <span className="ml-1 text-[12px] font-bold text-ink-2">{used}/2枠</span>
        </div>
      </div>

      <ul className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
        {activities.map((a) => {
          const selected = picks.includes(a.id);
          const meets = !a.requires || a.requires(g);
          const affordable = a.cost <= Math.max(0, g.stats.money) - (selected ? 0 : cost);
          const fits = selected || used + a.slots <= 2;
          const disabled = !selected && (!meets || !affordable || !fits);
          const effects = { ...(a.effects.stats ?? {}), ...(a.effects.progress ?? {}), ...(SPECIAL_EFFECTS[a.id] ?? {}) };
          if (a.cost > 0) (effects as Record<string, number>).money = -a.cost;
          return (
            <motion.li key={a.id} layout>
              <button
                onClick={() => toggle(a)}
                disabled={disabled}
                aria-pressed={selected}
                className={cn(
                  'relative flex h-full w-full flex-col gap-2 rounded-card border bg-surface p-4 text-left transition-[border-color,transform]',
                  selected ? 'border-ink shadow-soft' : 'border-line hover:-translate-y-0.5 hover:border-line-strong',
                  disabled && 'opacity-50 hover:translate-y-0',
                )}
              >
                {selected && (
                  <span className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-ink text-surface">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-surface-3">
                    <Icon name={a.icon} size={18} />
                  </span>
                  <div>
                    <p className="font-bold">{a.name}</p>
                    <p className="text-[11px] text-ink-3">
                      {a.slots === 2 ? '2枠使用' : '1枠'}
                      {a.cost > 0 && `　${yen(a.cost)}`}
                    </p>
                  </div>
                </div>
                <p className="text-[12px] leading-relaxed text-ink-2">{a.description}</p>
                <div className="mt-auto">
                  {meets ? <EffectPreview effects={effects} max={5} /> : <p className="text-[12px] font-bold text-brick">{a.requiresText}</p>}
                  {meets && !affordable && !selected && <p className="mt-1 text-[12px] font-bold text-brick">お金が足りない</p>}
                </div>
              </button>
            </motion.li>
          );
        })}
      </ul>

      <div className="sticky bottom-[calc(56px+env(safe-area-inset-bottom))] -mx-3 flex items-center justify-between gap-3 border-t border-line bg-paper/92 px-3 py-3 backdrop-blur-md sm:-mx-5 sm:px-5 md:bottom-0">
        <p className="text-[13px] text-ink-2">
          {cost > 0 ? (
            <>
              費用 <span className="font-num font-bold text-ink">{yen(cost)}</span>
            </>
          ) : (
            '費用はかかりません'
          )}
        </p>
        <Button variant="primary" size="lg" onClick={() => finish(picks)}>
          {picks.length === 0 ? 'のんびり過ごす' : '休暇を過ごす'}
        </Button>
      </div>
    </div>
  );
}
