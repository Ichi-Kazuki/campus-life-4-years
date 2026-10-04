import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useToasts } from '../../stores/toastStore';
import { cn } from '../../utils/format';
import { Icon } from '../ui/Icon';

const RARITY_LABEL = { common: 'コモン', rare: 'レア', epic: 'エピック', legendary: 'レジェンド' } as const;

export function ToastHost() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed top-3 right-3 left-3 z-[70] flex flex-col items-end gap-2 sm:top-4 sm:right-4 sm:left-auto" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const achievement = t.kind === 'achievement';
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className={cn(
                'pointer-events-auto flex w-full max-w-[340px] items-start gap-3 overflow-hidden rounded-[14px] border bg-surface p-3 pr-2 shadow-pop',
                achievement ? 'border-ginkgo/60' : 'border-line',
              )}
              role="status"
            >
              <div
                className={cn(
                  'relative grid h-10 w-10 shrink-0 place-items-center rounded-[11px]',
                  achievement ? 'bg-ginkgo text-ginkgo-ink' : t.kind === 'warning' ? 'bg-brick-soft text-brick' : 'bg-ivy-soft text-ivy',
                )}
              >
                {t.icon && <Icon name={t.icon} size={20} />}
                {achievement && (
                  <motion.span
                    className="absolute inset-0 rounded-[11px] ring-2 ring-ginkgo"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 1.1, repeat: 1 }}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-ink-3">
                  {achievement ? `実績を獲得${t.rarity ? `　${RARITY_LABEL[t.rarity]}` : ''}` : t.kind === 'success' ? 'お知らせ' : '通知'}
                </p>
                <p className="truncate text-sm font-bold text-ink">{t.title}</p>
                {t.body && <p className="text-[12px] leading-snug text-ink-2">{t.body}</p>}
              </div>
              <button onClick={() => dismiss(t.id)} className="rounded-md p-1 text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="閉じる">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
