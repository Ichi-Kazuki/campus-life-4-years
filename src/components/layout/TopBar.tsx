import { PanelRightOpen, Volume2, VolumeX } from 'lucide-react';
import { BALANCE } from '../../config/balance';
import { remainingCredits } from '../../game/courses';
import { calendarDate, TERM_LABEL, VACATION_LABEL } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useMeta } from '../../stores/metaStore';
import type { GameState } from '../../types/game';
import { yen } from '../../utils/format';
import { playSound } from '../../utils/sound';
import { AnimatedNumber } from '../ui/Meter';
import { SemesterStrip } from '../ui/SemesterStrip';

function phaseLabel(g: GameState): string {
  switch (g.phase) {
    case 'registration':
      return '履修登録';
    case 'exam':
      return '試験期間';
    case 'results':
      return '成績発表';
    case 'vacation':
      return g.vacation ? VACATION_LABEL[g.vacation.kind] : '長期休暇';
    case 'ending':
      return '卒業';
    default:
      return `第${g.time.week}週`;
  }
}

export function TopBar({ onOpenStatus }: { onOpenStatus: () => void }) {
  const g = useGameState();
  const sound = useMeta((s) => s.settings.sound);
  const update = useMeta((s) => s.updateSettings);
  const date = calendarDate({ ...g.time, week: Math.max(1, g.time.week) });
  const left = remainingCredits(g);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper/85 px-3 backdrop-blur-md sm:gap-5 sm:px-5">
      <div className="flex items-center gap-2.5" data-tutorial="date">
        <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand sm:grid" aria-hidden>
          <svg viewBox="0 0 24 24" width="17" height="17">
            <path d="M12 3c-3.6 3.2-5.6 6.4-5.6 9.6a5.6 5.6 0 0 0 11.2 0C17.6 9.4 15.6 6.2 12 3Z" fill="var(--ginkgo)" />
            <path d="M12 8v13" stroke="var(--brand)" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-num text-[26px] leading-none font-bold">{g.time.year}</span>
          <span className="text-[13px] font-bold">年</span>
        </div>
        <div className="leading-tight">
          <p className="text-[13px] font-bold">
            {TERM_LABEL[g.time.term]}
            <span className="ml-1.5 text-ink-2">{phaseLabel(g)}</span>
            {g.phase === 'planning' && <span className="ml-0.5 text-[11px] text-ink-3">/ {BALANCE.time.weeksPerTerm - 1}</span>}
          </p>
          <p className="text-[11px] text-ink-3">
            {date.year}年{date.month}月
          </p>
        </div>
      </div>

      <div className="mx-auto hidden w-full max-w-[360px] md:block">
        <SemesterStrip time={g.time} compact />
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
        <div className="hidden items-center gap-4 rounded-[12px] border border-line bg-surface px-3 py-1.5 sm:flex" data-tutorial="credits">
          <div className="leading-tight">
            <p className="text-[10px] text-ink-3">卒業まで</p>
            <p className="text-[13px] font-bold">
              <span className="font-num">{left}</span>
              <span className="ml-0.5 text-[11px] font-medium text-ink-2">単位</span>
            </p>
          </div>
          <div className="h-6 w-px bg-line" />
          <div className="leading-tight">
            <p className="text-[10px] text-ink-3">所持金</p>
            <p className={`font-num text-[13px] font-bold ${g.stats.money < 0 ? 'text-brick' : ''}`}>
              <AnimatedNumber value={g.stats.money} format={yen} />
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            update({ sound: !sound });
            if (!sound) window.setTimeout(() => playSound('select'), 20);
          }}
          className="grid h-9 w-9 place-items-center rounded-[10px] text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink"
          aria-label={sound ? '効果音をオフにする' : '効果音をオンにする'}
        >
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          onClick={onOpenStatus}
          className="grid h-9 w-9 place-items-center rounded-[10px] text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink xl:hidden"
          aria-label="ステータスを開く"
        >
          <PanelRightOpen size={18} />
        </button>
      </div>
    </header>
  );
}
