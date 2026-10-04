import { CREATOR_STATS } from '../../config/balance';
import { getDepartment, getPersonality, UNIVERSITY } from '../../data/characters';
import { STAT_META } from '../../data/stats';
import type { DepartmentId, Stats } from '../../types/game';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/Meter';
import { BALANCE } from '../../config/balance';

function studentNumber(name: string, dept: DepartmentId): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const code = { econ: 'E', info: 'I', law: 'L', intl: 'G' }[dept];
  return `${BALANCE.startCalendarYear % 100}${code}${String(h % 10000).padStart(4, '0')}`;
}

export function StudentCard({
  name,
  avatarId,
  departmentId,
  personalityId,
  stats,
}: {
  name: string;
  avatarId: string;
  departmentId: DepartmentId;
  personalityId: string;
  stats: Stats;
}) {
  const dept = getDepartment(departmentId);
  const pers = getPersonality(personalityId);
  return (
    <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface shadow-pop">
      <div className="flex items-center justify-between px-5 py-3 text-brand-ink" style={{ background: dept.color }}>
        <div className="leading-tight">
          <p className="text-[12px] font-bold opacity-90">{UNIVERSITY.name}</p>
          <p className="text-[10px] opacity-75">STUDENT ID CARD</p>
        </div>
        <span className="font-num text-[11px] opacity-90">{BALANCE.startCalendarYear}年度入学</span>
      </div>
      <div className="flex gap-4 p-5">
        <div className="rounded-[14px] bg-surface-2 p-1.5">
          <Avatar id={avatarId} size={84} className="rounded-[10px]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-ink-3">氏名</p>
          <p className="truncate text-xl font-bold">{name || '名前未設定'}</p>
          <p className="mt-1 text-[11px] text-ink-3">所属</p>
          <p className="text-[13px] font-bold">
            {dept.name}
            <span className="ml-1.5 text-[11px] font-medium text-ink-3">{dept.nameEn}</span>
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-[12px] text-ink-2">
            <Icon name={pers.icon} size={14} />
            {pers.name}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 border-t border-dashed border-line px-5 py-4">
        {CREATOR_STATS.map((k) => (
          <div key={k} className="grid grid-cols-[72px_1fr_32px] items-center gap-2 text-[12px]">
            <span className="flex items-center gap-1.5 text-ink-2">
              <Icon name={STAT_META[k].icon} size={13} style={{ color: STAT_META[k].color }} />
              {STAT_META[k].label}
            </span>
            <ProgressBar value={stats[k]} color={STAT_META[k].color} height={5} />
            <span className="font-num text-right text-[11px]">{Math.round(stats[k])}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between bg-surface-2 px-5 py-2.5">
        <span className="font-num text-[12px] tracking-[0.2em] text-ink-2">{studentNumber(name || 'student', departmentId)}</span>
        <svg width="84" height="18" aria-hidden>
          {Array.from({ length: 28 }, (_, i) => (
            <rect key={i} x={i * 3} y="0" width={i % 3 === 0 ? 2 : 1} height="18" fill="var(--ink-2)" />
          ))}
        </svg>
      </div>
    </div>
  );
}
