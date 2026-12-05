import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { EVENT_CATEGORY_LABEL, getEvent } from '../../data/events';
import { STAT_META } from '../../data/stats';
import { choiceAvailable, eventText } from '../../game/events';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { EventChoice, GameEvent, SceneKind } from '../../types/content';
import { getCast } from '../../data/cast';
import { CastPortrait } from './CastPortrait';
import { EventScene } from './EventScene';
import { DEFAULT_SCENE } from './scene';
import { seasonOf } from './season';
import type { GameState, StatKey } from '../../types/game';
import { cn, signed, yen } from '../../utils/format';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';
import { EffectPreview } from './EffectPreview';

const RISK: Record<NonNullable<EventChoice['risk']>, { label: string; tone: 'ivy' | 'ginkgo' | 'brick' }> = {
  safe: { label: '堅実', tone: 'ivy' },
  luck: { label: '運次第', tone: 'ginkgo' },
  risky: { label: 'ハイリスク', tone: 'brick' },
};

const CATEGORY_COLOR: Record<GameEvent['category'], string> = {
  social: 'var(--stat-social)',
  academic: 'var(--stat-academic)',
  career: 'var(--stat-career)',
  life: 'var(--stat-stamina)',
  romance: 'var(--brick)',
  money: 'var(--stat-money)',
  health: 'var(--stat-stress)',
  story: 'var(--ginkgo)',
};

function sceneOf(ev: GameEvent, g: GameState): SceneKind {
  if (ev.scene) return ev.scene;
  if (g.flags.abroadNow === true && ev.category !== 'story') return 'abroad';
  return DEFAULT_SCENE[ev.category];
}

function EventHeader({ ev, g }: { ev: GameEvent; g: GameState }) {
  const color = CATEGORY_COLOR[ev.category];
  const speaker = ev.speaker ? getCast(ev.speaker.id) : undefined;
  return (
    <div className="relative overflow-hidden pb-4">
      <div className="relative">
        <EventScene scene={sceneOf(ev, g)} season={seasonOf(g.time)} night={ev.icon === 'Moon'} sign={ev.speaker?.id === 'minato' ? '長野 方面' : undefined} />
        {speaker && (
          <motion.div
            className="absolute -bottom-7 left-5 flex items-end gap-2"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
              delay: 0.1,
            }}
          >
            <CastPortrait id={speaker.id} mood={ev.speaker!.mood} size={64} className="ring-4 ring-surface" />
            <span className="mb-1 rounded-full bg-surface px-2.5 text-[12px] leading-6 font-bold shadow-soft">{speaker.fullName}</span>
          </motion.div>
        )}
      </div>
      <div className={cn('relative flex items-center gap-2 px-6', speaker ? 'pt-10' : 'pt-4')}>
        <span
          className="grid h-10 w-10 place-items-center rounded-[12px]"
          style={{
            background: `color-mix(in srgb, ${color} 16%, transparent)`,
            color,
          }}
        >
          <Icon name={ev.icon} size={20} />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-bold" style={{ color }}>
            {EVENT_CATEGORY_LABEL[ev.category]}
          </p>
          <h2 id="event-title" className="text-xl font-bold">
            {ev.title}
          </h2>
        </div>
      </div>
      <p className="relative mt-4 px-6 text-[15px] leading-[1.9] text-ink">{eventText(ev, g)}</p>
    </div>
  );
}

function ChoiceList({ ev, g, onChoose }: { ev: GameEvent; g: GameState; onChoose: (i: number) => void }) {
  return (
    <div className="flex flex-col gap-2 px-6 pb-6">
      {ev.choices.map((c, i) => {
        const ok = choiceAvailable(c, g);
        const risk = c.risk ? RISK[c.risk] : null;
        return (
          <motion.button
            key={c.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.06 }}
            onClick={() => ok && onChoose(i)}
            disabled={!ok}
            className={cn(
              'group flex items-center gap-3 rounded-card border p-3.5 text-left transition-[border-color,background-color,transform]',
              ok ? 'border-line bg-surface hover:-translate-y-px hover:border-ink/40 hover:bg-surface-2' : 'border-dashed border-line bg-surface-2 opacity-60',
            )}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-bold">{c.label}</span>
                {risk && ok && <Chip tone={risk.tone}>{risk.label}</Chip>}
              </div>
              {(c.hint || !ok) && <p className="mt-0.5 text-[12px] text-ink-3">{ok ? c.hint : (c.requiresText ?? '条件を満たしていません')}</p>}
              {ok && c.preview && (
                <div className="mt-1.5">
                  <EffectPreview effects={Object.fromEntries(Object.entries(c.preview).map(([k, v]) => [k, (v ?? 0) * 1]))} />
                </div>
              )}
            </div>
            {ok && <ChevronRight size={18} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />}
          </motion.button>
        );
      })}
    </div>
  );
}

function ResolutionView({ g, onContinue }: { g: GameState; onContinue: () => void }) {
  const r = g.lastResolution!;
  const ev = getEvent(r.eventId);
  const keys = (Object.keys(r.deltas) as StatKey[]).filter((k) => Math.abs(r.deltas[k] ?? 0) >= 0.5);
  const toneStyle = r.tone === 'good' ? 'bg-ivy-soft text-ivy' : r.tone === 'bad' ? 'bg-brick-soft text-brick' : 'bg-surface-3 text-ink-2';
  return (
    <div className="p-6">
      <div className="flex items-center gap-2">
        {ev && <Icon name={ev.icon} size={16} className="text-ink-3" />}
        <p className="text-[12px] font-bold text-ink-3">{ev?.title}</p>
      </div>
      <p className="mt-1 text-[13px] text-ink-2">「{r.choiceLabel}」を選んだ</p>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn('mt-4 flex gap-3 rounded-card px-4 py-4', toneStyle)}>
        {ev?.speaker && <CastPortrait id={ev.speaker.id} mood={r.mood ?? ev.speaker.mood} size={52} className="mt-0.5" />}
        <div className="min-w-0">
          <p className="text-[15px] leading-[1.9] font-bold">{r.text}</p>
          {r.extra.map((x) => (
            <p key={x} className="mt-2 text-[13px] leading-relaxed font-medium">
              {x}
            </p>
          ))}
        </div>
      </motion.div>
      {keys.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {keys.map((k, i) => {
            const v = r.deltas[k]!;
            const good = STAT_META[k].invert ? v < 0 : v > 0;
            return (
              <motion.span
                key={k}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 text-[12px] leading-7 font-bold',
                  good ? 'border-ivy/30 text-ivy' : 'border-brick/30 text-brick',
                )}
              >
                <Icon name={STAT_META[k].icon} size={12} />
                {STAT_META[k].label}
                <span className="font-num">{k === 'money' ? `${v > 0 ? '+' : '−'}${yen(Math.abs(v))}` : signed(v)}</span>
              </motion.span>
            );
          })}
        </div>
      )}
      <div className="mt-6 flex justify-end">
        <Button variant="primary" size="lg" onClick={onContinue} data-autofocus>
          続ける
        </Button>
      </div>
    </div>
  );
}

export function EventModal() {
  const g = useGameState();
  const resolveEvent = useGame((s) => s.resolveEvent);
  const dismissResolution = useGame((s) => s.dismissResolution);
  const ev = g.eventQueue[0] ? getEvent(g.eventQueue[0]) : undefined;
  const showResolution = g.lastResolution !== null;
  const open = g.ceremonies.length === 0 && (showResolution || !!ev);

  return (
    <Modal open={open} labelledBy="event-title" size="md">
      <AnimatePresence initial={false}>
        {showResolution ? (
          <motion.div key={`res-${g.lastResolution!.eventId}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ResolutionView g={g} onContinue={dismissResolution} />
          </motion.div>
        ) : ev ? (
          <motion.div key={`ev-${ev.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <EventHeader ev={ev} g={g} />
            <ChoiceList ev={ev} g={g} onChoose={resolveEvent} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Modal>
  );
}
