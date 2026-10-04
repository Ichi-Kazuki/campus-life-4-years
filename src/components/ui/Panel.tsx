import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/format';

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  action?: ReactNode;
  padded?: boolean;
  as?: 'section' | 'div' | 'aside';
}

export function Panel({ title, action, padded = true, as: Tag = 'section', className, children, ...rest }: PanelProps) {
  const hasHeader = Boolean(title || action);
  return (
    <Tag className={cn('rounded-panel border border-line bg-surface', className)} {...rest}>
      {hasHeader && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-1">
          {title && <h2 className="text-[15px] font-bold text-ink">{title}</h2>}
          {action}
        </header>
      )}
      <div className={cn(padded && 'px-5 pb-5', padded && (hasHeader ? 'pt-2' : 'pt-5'))}>{children}</div>
    </Tag>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-[15px] font-bold text-ink">{children}</h2>
      {aside && <div className="text-[12px] text-ink-3">{aside}</div>}
    </div>
  );
}
