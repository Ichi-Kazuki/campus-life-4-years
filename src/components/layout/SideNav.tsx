import { motion } from 'motion/react';
import { LogOut } from 'lucide-react';
import { useGame } from '../../stores/gameStore';
import { cn } from '../../utils/format';
import { NAV_ITEMS } from './nav';

export function SideNav({ onQuit }: { onQuit: () => void }) {
  const view = useGame((s) => s.view);
  const setView = useGame((s) => s.setView);
  const game = useGame((s) => s.game);
  const offersPending = !!game && game.career.offers.length > 0 && !game.career.accepted;

  return (
    <nav
      className="sticky top-[64px] hidden h-[calc(100dvh-64px)] flex-col justify-between border-r border-line px-3 py-4 md:flex"
      aria-label="メインメニュー"
      data-tutorial="nav"
    >
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = view === item.id;
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <button
                onClick={() => setView(item.id)}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={cn(
                  'relative flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13px] font-bold transition-colors',
                  active ? 'text-ink' : 'text-ink-3 hover:bg-surface-3 hover:text-ink-2',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-[10px] border border-line bg-surface shadow-soft"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon size={18} className="relative shrink-0" />
                <span className="relative hidden truncate xl:inline">{item.label}</span>
                {item.id === 'career' && offersPending && (
                  <span className="absolute top-2 left-7 h-2 w-2 rounded-full bg-ginkgo xl:static xl:ml-auto" aria-label="内定の返事待ち" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <button
        onClick={onQuit}
        className="flex h-10 items-center gap-3 rounded-[10px] px-3 text-[13px] font-bold text-ink-3 transition-colors hover:bg-surface-3 hover:text-ink-2"
        title="タイトルへ戻る"
      >
        <LogOut size={18} className="shrink-0" />
        <span className="hidden xl:inline">タイトルへ</span>
      </button>
    </nav>
  );
}
