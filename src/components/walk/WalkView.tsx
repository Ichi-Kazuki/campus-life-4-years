import { AnimatePresence, motion } from 'motion/react';
import { ClipboardList, DoorOpen, House, List, MessageCircle, Moon, Sun, Sunset, Target as TargetIcon } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { getAction } from '../../data/actions';
import { getAvatar } from '../../data/characters';
import { BUILDINGS, castLines, castSpots, minatoSpot, professorSpot, PROFESSOR_LINES, slotOf, SLOT_LABEL, type TimeSlot } from '../../data/campus';
import { getCast } from '../../data/cast';
import { getGoal } from '../../data/goals';
import { actionAvailable, actionVisible, planCost } from '../../game/actions';
import { canTalkFor } from '../../game/campus';
import { weeklyAp } from '../../game/courses';
import { goalPending, goalProgress } from '../../game/goals';
import { absWeek, phaseName, termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { useMeta } from '../../stores/metaStore';
import type { GameState } from '../../types/game';
import { cn } from '../../utils/format';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';
import { CastPortrait } from '../game/CastPortrait';
import { EffectPreview } from '../game/EffectPreview';
import { OpportunityBoard, TermGoal } from '../game/PhaseChoices';
import { CourseProgressList, TaskList } from '../game/WeekPanels';
import { seasonOf } from '../game/season';
import { CampusMap, type MapNpc, type Target } from './CampusMap';
import type { Look } from './sprites';

const MINATO_LOOK: Look = { skin: '#EFC9A6', hair: '#3A2618', top: '#E07A3F', bottom: '#3E3A36', cowlick: true };
const PROF_LOOK: Look = { skin: '#EBC8A8', hair: '#A3A8AD', top: '#5E6B78', bottom: '#2B3E51' };
const CAST_LOOKS: Record<string, Look> = {
  minato: MINATO_LOOK,
  asahina: { skin: '#F4D9C4', hair: '#1C1A19', top: '#4B4FA3', bottom: '#2B3E51', long: true },
  kashiwagi: { skin: '#F2D3B8', hair: '#6B4A33', top: '#2F7A5B', bottom: '#3E3A36', long: true },
  manabe: PROF_LOOK,
};

const SLOT_ICON: Record<TimeSlot, typeof Sun> = { noon: Sun, afternoon: Sunset, night: Moon };

function playerLookOf(g: GameState): Look {
  const a = getAvatar(g.player.avatarId);
  return { skin: a.skin, hair: a.hairColor, top: a.accent, bottom: '#2B3E51', long: ['long', 'wavy', 'tied', 'bob'].includes(a.hair) };
}

type Sheet = { kind: 'building'; id: string } | { kind: 'board' } | { kind: 'gate' } | { kind: 'talk'; id: string; line: string } | { kind: 'tasks' } | null;

function BuildingSheet({ id, g, onClose }: { id: string; g: GameState; onClose: () => void }) {
  const add = useGame((s) => s.addAction);
  const b = BUILDINGS.find((x) => x.id === id)!;
  const left = weeklyAp(g).free - planCost(g.plan);
  const actions = b.actions.map((a) => getAction(a)).filter((a): a is NonNullable<typeof a> => !!a && actionVisible(a, g));
  const doneHere = g.plan.filter((p) => b.actions.includes(p)).length;
  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="sheet-title" className="text-xl font-bold">
            {b.name}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-3">{b.flavor}</p>
        </div>
        <span className="font-num shrink-0 rounded-full bg-surface-3 px-2.5 text-[12px] leading-7 font-bold">残り {left}AP</span>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {actions.map((a) => {
          const ok = actionAvailable(a, g) && a.cost <= left;
          const times = g.plan.filter((p) => p === a.id).length;
          return (
            <li key={a.id}>
              <button
                disabled={!ok}
                onClick={() => add(a.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-card border border-line bg-surface px-3.5 py-3 text-left transition-[border-color,transform] active:scale-[0.98]',
                  ok ? 'hover:border-line-strong' : 'opacity-50',
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-surface-3">
                  <Icon name={a.icon} size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[14px] font-bold">
                    {a.name}
                    {times > 0 && <span className="font-num rounded-full bg-ink px-1.5 text-[10px] leading-5 text-surface">×{times}</span>}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-ink-3">
                    {actionAvailable(a, g) ? a.description : (a.lockedText ?? 'まだできない')}
                  </span>
                  <span className="mt-1 block">
                    <EffectPreview effects={{ ...(a.stats ?? {}), ...(a.progress ?? {}) }} max={4} />
                  </span>
                </span>
                <span className="font-num shrink-0 text-[12px] font-bold text-ink-2">{a.cost}AP</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-3">選んだ行動の効果は、家に帰って週を終えたときにまとめて反映されます。</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-3">{doneHere > 0 ? `ここで${doneHere}回過ごした` : ''}</span>
        <Button variant="primary" onClick={onClose} data-autofocus>
          外に出る
        </Button>
      </div>
    </div>
  );
}

function GateSheet({ g, onClose }: { g: GameState; onClose: () => void }) {
  const advance = useGame((s) => s.advanceWalkWeek);
  const left = weeklyAp(g).free - planCost(g.plan);
  const counts = new Map<string, number>();
  for (const p of g.plan) counts.set(p, (counts.get(p) ?? 0) + 1);
  return (
    <div className="p-5 sm:p-6">
      <h2 id="sheet-title" className="flex items-center gap-2 text-xl font-bold">
        <House size={20} />
        家に帰って、今週を終える
      </h2>
      <p className="mt-2 text-[13px] text-ink-3">第{g.time.week}週にやったこと</p>
      {counts.size === 0 ? (
        <p className="mt-2 rounded-[12px] bg-surface-2 px-3 py-2.5 text-[13px]">まだ何もしていない。ゆっくり休む一週間にする？</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {[...counts].map(([id, n]) => (
            <li key={id} className="rounded-full bg-surface-3 px-2.5 text-[12px] leading-7 font-bold">
              {getAction(id)?.name}
              {n > 1 && <span className="font-num ml-1 text-ink-3">×{n}</span>}
            </li>
          ))}
        </ul>
      )}
      {left > 0 && <p className="mt-3 text-[12px] text-ink-3">残りの{left}APは休息になり、体力が少し回復します。</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          まだ残る
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            onClose();
            advance();
          }}
          data-autofocus
        >
          帰って休む
        </Button>
      </div>
    </div>
  );
}

function TalkSheet({ id, line, onClose }: { id: string; line: string; onClose: () => void }) {
  const cast = getCast(id);
  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        {cast ? (
          <CastPortrait id={id} mood="smile" size={64} />
        ) : (
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-surface-3">
            <Icon name="GraduationCap" size={26} />
          </span>
        )}
        <div className="min-w-0">
          <p id="sheet-title" className="text-[13px] font-bold text-ink-3">
            {cast ? cast.fullName : '研究棟の教授'}
          </p>
          <motion.p className="mt-1 text-[16px] leading-[1.8] font-bold" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {line}
          </motion.p>
          {!cast && <p className="mt-2 text-[12px] text-ink-3">研究棟に入ると「教授を訪ねる」ができます。</p>}
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <Button variant="primary" onClick={onClose} data-autofocus>
          {id === 'manabe' || !cast ? '失礼します' : id === 'kashiwagi' ? 'また今度、先輩' : 'またな'}
        </Button>
      </div>
    </div>
  );
}

/** Walk-mode home: the campus map with a small HUD. */
export function WalkView() {
  const g = useGameState();
  const talk = useGame((s) => s.talk);
  const updateSettings = useMeta((s) => s.updateSettings);
  const [near, setNear] = useState<Target | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const interactRef = useRef<(() => void) | null>(null);
  const talks = useRef(0);
  const [nonce, setNonce] = useState(0);

  const ap = weeklyAp(g);
  const used = planCost(g.plan);
  const left = ap.free - used;
  const slot = slotOf(used, ap.free);
  const SlotIcon = SLOT_ICON[slot];
  const pendingGoal = goalPending(g);
  const goal = getGoal(g.goal.id);
  const progress = goalProgress(g);

  const npcs = useMemo<MapNpc[]>(() => {
    const list: MapNpc[] = [];
    const m = minatoSpot(g, slot);
    if (m) list.push({ id: 'minato', name: '湊', ...m, look: MINATO_LOOK, marker: canTalkFor(g, 'minato') });
    const p = professorSpot(g, slot);
    if (p) list.push({ id: 'professor', name: '教授', ...p, look: PROF_LOOK });
    for (const c of castSpots(g, slot)) {
      const cast = getCast(c.id);
      if (cast) list.push({ id: c.id, name: cast.name, ...c.spot, look: CAST_LOOKS[c.id] ?? PROF_LOOK, marker: canTalkFor(g, c.id) });
    }
    return list;
  }, [g, slot]);

  const onInteract = useCallback(
    (t: Target) => {
      if (t.kind === 'building') setSheet({ kind: 'building', id: t.id });
      else if (t.kind === 'board') setSheet({ kind: 'board' });
      else if (t.kind === 'gate') setSheet({ kind: 'gate' });
      else if (t.kind === 'npc') {
        talks.current += 1;
        const lines = t.id === 'professor' ? PROFESSOR_LINES : castLines(g, t.id, slot);
        const line = lines[(absWeek(g.time) * 7 + talks.current * 3 + g.plan.length) % lines.length];
        if (t.id !== 'professor') talk(t.id);
        setSheet({ kind: 'talk', id: t.id, line });
      }
    },
    [g, slot, talk],
  );

  const paused = sheet !== null || g.eventQueue.length > 0 || g.lastResolution !== null || g.ceremonies.length > 0 || pendingGoal;
  const close = () => setSheet(null);

  return (
    <div className="relative -mx-3 -mt-4 h-[calc(100dvh-64px-56px-env(safe-area-inset-bottom))] overflow-hidden sm:-mx-5 md:mx-0 md:mt-0 md:h-[calc(100dvh-64px-40px)] md:rounded-panel md:border md:border-line">
      <CampusMap
        season={seasonOf(g.time)}
        slot={slot}
        playerLook={playerLookOf(g)}
        npcs={npcs}
        resetKey={`${absWeek(g.time)}:${nonce}`}
        paused={paused}
        onNear={setNear}
        onInteract={onInteract}
        interactRef={interactRef}
      />

      {/* HUD: time */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col gap-1.5">
        <div className="rounded-[14px] bg-surface/92 px-3 py-2 shadow-soft backdrop-blur">
          <p className="text-[11px] font-bold text-ink-3">
            {termName(g.time)} {phaseName(g.time.week)}
          </p>
          <p className="flex items-center gap-1.5 text-[15px] font-bold">
            第{g.time.week}週
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2 text-[12px] leading-6">
              <SlotIcon size={13} />
              {SLOT_LABEL[slot]}
            </span>
          </p>
          <div className="mt-1.5 flex items-center gap-1" aria-label={`残り${left}AP`}>
            {Array.from({ length: Math.ceil(ap.free) }, (_, i) => (
              <span key={i} className={cn('h-2 w-3.5 rounded-full', i < left ? 'bg-ginkgo' : 'bg-line')} />
            ))}
            <span className="font-num ml-1 text-[11px] text-ink-3">{left}AP</span>
          </div>
        </div>
        {goal && progress && (
          <div className="max-w-[210px] rounded-[12px] bg-surface/92 px-3 py-1.5 shadow-soft backdrop-blur">
            <p className="flex items-center gap-1 truncate text-[11px] font-bold">
              <TargetIcon size={12} />
              {goal.title}
            </p>
            <p className="font-num truncate text-[10px] text-ink-3">{progress.label}</p>
          </div>
        )}
      </div>

      {/* HUD: tools */}
      <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5">
        <button
          onClick={() => setSheet({ kind: 'tasks' })}
          className="flex items-center gap-1.5 rounded-full bg-surface/92 px-3 text-[12px] leading-9 font-bold shadow-soft backdrop-blur"
        >
          <ClipboardList size={15} />
          課題 {g.tasks.length}
        </button>
        <button
          onClick={() => setNonce((n) => n + 1)}
          className="flex items-center gap-1.5 rounded-full bg-surface/92 px-3 text-[12px] leading-9 font-bold shadow-soft backdrop-blur"
          title="動けなくなったときは、正門前に戻ります"
        >
          <House size={15} />
          正門に戻る
        </button>
        <button
          onClick={() => updateSettings({ mapMode: false })}
          className="flex items-center gap-1.5 rounded-full bg-surface/92 px-3 text-[12px] leading-9 font-bold shadow-soft backdrop-blur"
        >
          <List size={15} />
          一覧で選ぶ
        </button>
      </div>

      {/* this week so far */}
      {g.plan.length > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-2.5 max-w-[46%]">
          <p className="mb-1 text-[10px] font-bold text-white drop-shadow">今週やったこと</p>
          <div className="flex flex-wrap gap-1">
            {[...new Set(g.plan)].map((id) => {
              const n = g.plan.filter((x) => x === id).length;
              return (
                <span key={id} className="rounded-full bg-surface/92 px-2 text-[11px] leading-6 font-bold shadow-soft">
                  {getAction(id)?.name}
                  {n > 1 && <span className="font-num ml-0.5 text-ink-3">×{n}</span>}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* action button */}
      <AnimatePresence>
        {near && !paused && (
          <motion.button
            key={near.kind + near.id}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            onClick={() => interactRef.current?.()}
            className="absolute right-3 bottom-3 flex items-center gap-2 rounded-full bg-ink py-3 pr-5 pl-4 text-[14px] font-bold text-surface shadow-pop"
          >
            {near.kind === 'npc' ? <MessageCircle size={18} /> : near.kind === 'gate' ? <House size={18} /> : <DoorOpen size={18} />}
            {near.label}
          </motion.button>
        )}
      </AnimatePresence>

      {!near && g.plan.length === 0 && g.time.week === 1 && !paused && (
        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink/80 px-3 text-[12px] leading-8 font-bold whitespace-nowrap text-white">
          画面をなぞって歩く・建物の入口をタップ
        </p>
      )}

      <Modal open={pendingGoal && g.eventQueue.length === 0 && g.lastResolution === null && g.ceremonies.length === 0} labelledBy="goal-title" size="lg">
        <div className="p-4">
          <TermGoal />
        </div>
      </Modal>

      <Modal open={sheet !== null} onClose={close} labelledBy="sheet-title" size={sheet?.kind === 'board' || sheet?.kind === 'tasks' ? 'lg' : 'md'}>
        {sheet?.kind === 'building' && <BuildingSheet id={sheet.id} g={g} onClose={close} />}
        {sheet?.kind === 'gate' && <GateSheet g={g} onClose={close} />}
        {sheet?.kind === 'talk' && <TalkSheet id={sheet.id} line={sheet.line} onClose={close} />}
        {sheet?.kind === 'board' && (
          <div className="p-5">
            <h2 id="sheet-title" className="sr-only">
              掲示板
            </h2>
            <OpportunityBoard />
            {g.opportunities.offered.length === 0 && <p className="text-[13px] text-ink-3">今は新しい貼り紙はない。</p>}
            <div className="mt-4 flex justify-end">
              <Button variant="primary" onClick={close} data-autofocus>
                閉じる
              </Button>
            </div>
          </div>
        )}
        {sheet?.kind === 'tasks' && (
          <div className="flex flex-col gap-4 p-4">
            <h2 id="sheet-title" className="sr-only">
              課題と授業
            </h2>
            <TaskList />
            <CourseProgressList />
            <div className="flex justify-end">
              <Button variant="primary" onClick={close} data-autofocus>
                閉じる
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
