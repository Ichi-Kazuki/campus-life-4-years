import type { LogEntry, LogKind } from '../../types/game';
import { TERM_LABEL } from '../../game/time';
import { cn } from '../../utils/format';

const KIND_COLOR: Record<LogKind, string> = {
  milestone: 'var(--ginkgo)',
  academic: 'var(--stat-academic)',
  career: 'var(--stat-career)',
  romance: 'var(--brick)',
  event: 'var(--ink-3)',
  achievement: 'var(--stat-skill)',
};

export function Timeline({ entries, dark }: { entries: LogEntry[]; dark?: boolean }) {
  if (entries.length === 0) return <p className="text-[13px] text-ink-3">まだ記録はありません。</p>;
  const termOf = (e: LogEntry) => `${e.year}年${TERM_LABEL[e.term]}`;
  return (
    <ol className="relative flex flex-col">
      {entries.map((e, i) => {
        const term = termOf(e);
        const showTerm = i === 0 || termOf(entries[i - 1]) !== term;
        return (
          <li key={`${e.at}-${i}`} className="grid grid-cols-[84px_16px_1fr] gap-x-3">
            <span className={cn('pt-0.5 text-right text-[11px] font-bold', dark ? 'text-white/50' : 'text-ink-3')}>{showTerm ? term : ''}</span>
            <span className="relative flex justify-center">
              <span className={cn('absolute top-0 bottom-0 w-px', dark ? 'bg-white/15' : 'bg-line')} />
              <span className="relative mt-[7px] h-2.5 w-2.5 rounded-full ring-4" style={{ background: KIND_COLOR[e.kind], ['--tw-ring-color' as string]: dark ? '#121b25' : 'var(--surface)' }} />
            </span>
            <p className={cn('pb-3 text-[13px] leading-relaxed', e.kind === 'milestone' ? 'font-bold' : '', dark ? 'text-white/85' : 'text-ink')}>{e.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
