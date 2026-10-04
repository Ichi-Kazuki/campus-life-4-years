import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, ChartSpline, House, LayoutGrid, LogOut, UserRound, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useGame, type View } from '../../stores/gameStore';
import { cn } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { NAV_ITEMS } from './nav';
import { SideNav } from './SideNav';
import { StatusPanel } from './StatusPanel';
import { TopBar } from './TopBar';

function Drawer({ open, onClose, side, children, label }: { open: boolean; onClose: () => void; side: 'left' | 'right'; children: ReactNode; label: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[var(--scrim)]" onClick={onClose} aria-hidden />
          <motion.aside
            role="dialog"
            aria-label={label}
            className={cn(
              'absolute top-0 bottom-0 flex w-[min(360px,90vw)] flex-col overflow-y-auto bg-paper shadow-pop scroll-thin',
              side === 'right' ? 'right-0' : 'left-0',
            )}
            initial={{ x: side === 'right' ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: side === 'right' ? '100%' : '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur">
              <p className="text-sm font-bold">{label}</p>
              <button onClick={onClose} className="rounded-lg p-1.5 text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="閉じる">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const BOTTOM: { id: View | 'status' | 'menu'; label: string; icon: typeof House }[] = [
  { id: 'home', label: 'ホーム', icon: House },
  { id: 'timetable', label: '時間割', icon: CalendarDays },
  { id: 'status', label: 'ステータス', icon: UserRound },
  { id: 'report', label: 'レポート', icon: ChartSpline },
  { id: 'menu', label: 'メニュー', icon: LayoutGrid },
];

export function GameLayout({ children }: { children: ReactNode }) {
  const view = useGame((s) => s.view);
  const setView = useGame((s) => s.setView);
  const quitToTitle = useGame((s) => s.quitToTitle);
  const [statusOpen, setStatusOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);

  return (
    <div className="min-h-dvh">
      <TopBar onOpenStatus={() => setStatusOpen(true)} />
      <div className="mx-auto grid max-w-[1680px] md:grid-cols-[72px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_320px]">
        <SideNav onQuit={() => setConfirmQuit(true)} />
        <main className="min-w-0 px-3 pt-4 pb-28 sm:px-5 md:pb-10">{children}</main>
        <aside className="sticky top-16 hidden h-[calc(100dvh-64px)] overflow-y-auto border-l border-line scroll-thin xl:block" aria-label="ステータス">
          <StatusPanel />
        </aside>
      </div>

      <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="メインメニュー">
        <ul className="grid grid-cols-5">
          {BOTTOM.map((b) => {
            const active = b.id === view || (b.id === 'status' && statusOpen) || (b.id === 'menu' && menuOpen);
            const Icon = b.icon;
            return (
              <li key={b.id}>
                <button
                  onClick={() => {
                    if (b.id === 'status') setStatusOpen(true);
                    else if (b.id === 'menu') setMenuOpen(true);
                    else setView(b.id);
                  }}
                  className={cn('flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[10px] font-bold', active ? 'text-ink' : 'text-ink-3')}
                  data-tutorial={b.id === 'status' ? 'status-mobile' : undefined}
                >
                  <Icon size={20} />
                  {b.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <Drawer open={statusOpen} onClose={() => setStatusOpen(false)} side="right" label="ステータス">
        <StatusPanel />
      </Drawer>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" label="メニュー">
        <ul className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setView(item.id);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    'flex h-12 w-full items-center gap-3 rounded-[12px] px-3 text-sm font-bold',
                    view === item.id ? 'bg-surface text-ink shadow-soft' : 'text-ink-2',
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              </li>
            );
          })}
          <li className="mt-2 border-t border-line pt-2">
            <button
              onClick={() => {
                setMenuOpen(false);
                setConfirmQuit(true);
              }}
              className="flex h-12 w-full items-center gap-3 rounded-[12px] px-3 text-sm font-bold text-ink-2"
            >
              <LogOut size={18} />
              タイトルへ戻る
            </button>
          </li>
        </ul>
      </Drawer>

      <Modal open={confirmQuit} onClose={() => setConfirmQuit(false)} size="sm">
        <div className="p-6">
          <h3 className="text-lg font-bold">タイトルに戻りますか？</h3>
          <p className="mt-2 text-sm text-ink-2">進行状況は自動でセーブされています。タイトルの「CONTINUE」から再開できます。</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setConfirmQuit(false)}>続ける</Button>
            <Button variant="primary" onClick={quitToTitle}>
              タイトルへ
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
