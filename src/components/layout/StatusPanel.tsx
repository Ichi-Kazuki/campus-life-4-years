import { AnimatePresence, motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { BALANCE } from '../../config/balance';
import { getDepartment, getPersonality } from '../../data/characters';
import { bondLabel, CAST, minatoPath } from '../../data/cast';
import { PANEL_STATS, PROGRESS_META, STAT_META } from '../../data/stats';
import { cumulativeGpa, earnedCredits, formatGpa } from '../../game/grades';
import { toeicScore } from '../../game/stats';
import { useGameState } from '../../hooks/useGameState';
import type { GameState, ProgressKey, StatKey } from '../../types/game';
import { cn, signed, yen } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';
import { AnimatedNumber, ProgressBar, Ring } from '../ui/Meter';

function relevantProgress(g: GameState): ProgressKey[] {
  const keys: ProgressKey[] = [];
  const p = g.career.path;
  if (p === 'job') keys.push('jobHunt');
  if (p === 'grad' || p === 'gradAbroad') keys.push('gradPrep');
  if (p === 'gradAbroad' || g.flags.abroadApplicant === true) keys.push('abroadPrep');
  if (p === 'civil' || g.flags.civilCourse === true) keys.push('civilPrep');
  if (p === 'startup' || g.flags.startupIdea === true) keys.push('startupPrep');
  if (g.progress.research > 0) keys.push('research');
  if (g.progress.certProgress > 0) keys.push('certProgress');
  if (g.time.year >= 4 && g.flags.seminar !== undefined) keys.push('thesis');
  return [...new Set(keys)];
}

function StatRow({ k, value, delta }: { k: StatKey; value: number; delta?: number }) {
  const meta = STAT_META[k];
  const good = delta !== undefined && (meta.invert ? delta < 0 : delta > 0);
  const shown = delta !== undefined && Math.abs(delta) >= 0.5;
  return (
    <div className="group" title={meta.description}>
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span className="flex items-center gap-1.5 font-bold text-ink-2">
          <Icon name={meta.icon} size={14} style={{ color: meta.color }} />
          {meta.label}
          {k === 'english' && <span className="font-medium text-ink-3">TOEIC {toeicScore(value)}</span>}
        </span>
        <span className="flex items-center gap-1.5">
          <AnimatePresence mode="popLayout">
            {shown && (
              <motion.span
                key={`${k}-${Math.round(delta! * 10)}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn('font-num text-[10px]', good ? 'text-ivy' : 'text-brick')}
              >
                {signed(delta!)}
              </motion.span>
            )}
          </AnimatePresence>
          <AnimatedNumber value={value} className="font-num w-7 text-right text-[12px] text-ink" />
        </span>
      </div>
      <ProgressBar value={value} color={meta.color} height={5} label={meta.label} />
    </div>
  );
}

export function StatusPanel() {
  const g = useGameState();
  const gpa = cumulativeGpa(g.records);
  const credits = earnedCredits(g.records);
  const deltas = g.lastReport?.deltas ?? {};
  const dept = getDepartment(g.player.departmentId);
  const pers = getPersonality(g.player.personalityId);
  const progress = relevantProgress(g);
  const prevGpa = g.results?.prevGpa ?? null;

  const warnings: string[] = [];
  if (g.stats.stamina < BALANCE.study.lowStaminaThreshold) warnings.push('体力が少なく、行動の効率が落ちています');
  if (g.stats.stress > BALANCE.study.highStressThreshold) warnings.push('ストレスが限界に近づいています');
  if (g.stats.money < 0) warnings.push('所持金がマイナスです。生活が苦しい');

  return (
    <div className="flex flex-col gap-4 p-4" data-tutorial="status">
      <div className="flex items-center gap-3">
        <Avatar id={g.player.avatarId} size={48} />
        <div className="min-w-0">
          <p className="truncate font-bold">{g.player.name}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-3">
            <span style={{ color: dept.color }} className="font-bold">
              {dept.name}
            </span>
            <span className="inline-flex items-center gap-1">
              <Icon name={pers.icon} size={12} />
              {pers.name}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-card border border-line bg-surface p-4">
        <div>
          <p className="text-[11px] font-bold text-ink-3">累積GPA</p>
          <p className="font-num text-[38px] leading-none font-bold">
            {gpa === null ? '—' : <AnimatedNumber value={gpa} format={(n) => n.toFixed(2)} />}
          </p>
          <p className="mt-1.5 text-[11px] text-ink-3">
            {gpa !== null && prevGpa !== null && g.phase !== 'planning' ? (
              <span className={gpa >= prevGpa ? 'text-ivy' : 'text-brick'}>前学期から {signed(gpa - prevGpa, 2)}</span>
            ) : gpa === null ? (
              '最初の試験で決まります'
            ) : (
              `最高 4.00　前回 ${formatGpa(prevGpa ?? gpa)}`
            )}
          </p>
        </div>
        <Ring value={(credits / BALANCE.credits.graduation) * 100} size={72} stroke={6} color="var(--ivy)">
          <div className="text-center leading-none">
            <p className="font-num text-[15px] font-bold">{credits}</p>
            <p className="mt-0.5 text-[9px] text-ink-3">/{BALANCE.credits.graduation}単位</p>
          </div>
        </Ring>
      </div>

      <div className="flex items-center justify-between rounded-card border border-line bg-surface px-4 py-3">
        <span className="flex items-center gap-2 text-[12px] font-bold text-ink-2">
          <Icon name="Wallet" size={15} style={{ color: STAT_META.money.color }} />
          所持金
        </span>
        <span className="flex items-center gap-2">
          {deltas.money !== undefined && Math.abs(deltas.money) >= 1 && (
            <span className={cn('font-num text-[10px]', deltas.money > 0 ? 'text-ivy' : 'text-brick')}>
              {deltas.money > 0 ? '+' : '−'}
              {yen(Math.abs(deltas.money))}
            </span>
          )}
          <span className={cn('font-num text-[15px] font-bold', g.stats.money < 0 && 'text-brick')}>
            <AnimatedNumber value={g.stats.money} format={yen} />
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
        {PANEL_STATS.map((k) => (
          <StatRow key={k} k={k} value={g.stats[k]} delta={deltas[k]} />
        ))}
      </div>

      {warnings.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {warnings.map((w) => (
            <li key={w} className="flex items-start gap-2 rounded-[10px] bg-brick-soft px-3 py-2 text-[12px] font-bold text-brick">
              <Icon name="TriangleAlert" size={14} className="mt-[3px] shrink-0" />
              {w}
            </li>
          ))}
        </ul>
      )}

      {(progress.length > 0 || g.romance.status === 'crush' || g.romance.status === 'dating') && (
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
          <p className="text-[11px] font-bold text-ink-3">進行中の目標</p>
          {progress.map((k) => (
            <div key={k}>
              <div className="mb-1 flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5 font-bold text-ink-2">
                  <Icon name={PROGRESS_META[k].icon} size={13} />
                  {PROGRESS_META[k].label}
                </span>
                <span className="font-num text-[11px]">{Math.round(g.progress[k])}</span>
              </div>
              <ProgressBar value={g.progress[k]} color="var(--ink-2)" height={4} />
            </div>
          ))}
          {(g.romance.status === 'crush' || g.romance.status === 'dating') && (
            <div>
              <div className="mb-1 flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5 font-bold text-ink-2">
                  <Heart size={13} className="text-brick" />
                  {g.romance.partner}
                  <span className="font-medium text-ink-3">{g.romance.status === 'dating' ? '恋人' : '気になる人'}</span>
                </span>
                <span className="font-num text-[11px]">{Math.round(g.progress.affection)}</span>
              </div>
              <ProgressBar value={g.progress.affection} color="var(--brick)" height={4} />
            </div>
          )}
        </div>
      )}

      <CastPanel g={g} />
    </div>
  );
}

/** Relationships with the fixed cast, once met. */
function CastPanel({ g }: { g: GameState }) {
  const met = CAST.filter((c) => g.bonds[c.id] !== undefined);
  if (met.length === 0) return null;
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4" aria-label="人間関係">
      <p className="text-[11px] font-bold text-ink-3">人間関係</p>
      {met.map((c) => {
        const v = g.bonds[c.id] ?? 0;
        const away = c.id === 'minato' && minatoPath(g) === 'left';
        return (
          <div key={c.id} title={c.bio}>
            <div className="mb-1 flex items-center justify-between gap-2 text-[12px]">
              <span className="flex min-w-0 items-center gap-1.5 font-bold text-ink-2">
                <span
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold"
                  style={{ background: `color-mix(in srgb, ${c.color} 18%, transparent)`, color: c.color }}
                >
                  {c.name.slice(0, 1)}
                </span>
                <span className="truncate">{c.fullName}</span>
                <span className="shrink-0 font-medium text-ink-3">{away ? '長野' : c.role}</span>
              </span>
              <span className="shrink-0 text-[11px] font-bold" style={{ color: c.color }}>
                {bondLabel(v)}
              </span>
            </div>
            <ProgressBar value={v} color={c.color} height={4} />
          </div>
        );
      })}
    </div>
  );
}
