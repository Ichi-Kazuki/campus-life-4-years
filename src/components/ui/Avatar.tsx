import type { AvatarDef } from '../../types/content';
import { getAvatar } from '../../data/characters';
import { cn } from '../../utils/format';

function Hair({ a }: { a: AvatarDef }) {
  const fill = a.hairColor;
  switch (a.hair) {
    case 'short':
      return <path d="M19.5 28c0-8.6 5.6-14 12.5-14s12.5 5.4 12.5 14c-2.4-4.3-6.6-6.6-12.5-6.6S21.9 23.7 19.5 28z" fill={fill} />;
    case 'long':
      return <path d="M18.6 29c0-9.6 6-15.6 13.4-15.6S45.4 19.4 45.4 29v15.5c-2.2 0-3.6-1-4.4-3V30c-2-3.4-5-5.4-9-5.4s-7 2-9 5.4v11.5c-.8 2-2.2 3-4.4 3z" fill={fill} />;
    case 'bob':
      return <path d="M18.8 31c0-10.4 6-16.4 13.2-16.4S45.2 20.6 45.2 31v6.6h-4.4v-7.4c-2-3.4-5-5.6-8.8-5.6s-6.8 2.2-8.8 5.6v7.4h-4.4z" fill={fill} />;
    case 'tied':
      return (
        <g fill={fill}>
          <circle cx="42.5" cy="16.5" r="5" />
          <path d="M19.6 28.5c0-8.6 5.6-14.4 12.4-14.4s12.4 5.8 12.4 14.4c-2.6-4.6-6.6-7-12.4-7s-9.8 2.4-12.4 7z" />
        </g>
      );
    case 'curly':
      return (
        <g fill={fill}>
          {[
            [22, 22],
            [26, 17.5],
            [32, 15.5],
            [38, 17.5],
            [42, 22],
            [20.5, 27.5],
            [43.5, 27.5],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5.2" />
          ))}
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M19.6 26.5c0-8 5.6-12.8 12.4-12.8s12.4 4.8 12.4 12.8z" fill={a.accent} />
          <path d="M30 26.5h19c0 1.8-1.4 3-3.2 3H30z" fill={a.accent} opacity="0.85" />
          <circle cx="32" cy="14.4" r="1.6" fill={a.accent} />
        </g>
      );
    case 'buzz':
      return <path d="M20.2 26.5c.6-7.6 5.6-12 11.8-12s11.2 4.4 11.8 12c-3-3-7-4.4-11.8-4.4s-8.8 1.4-11.8 4.4z" fill={fill} opacity="0.92" />;
    case 'wavy':
      return (
        <path
          d="M18.8 30c0-10 6-15.8 13.2-15.8S45.2 20 45.2 30c0 4 1.2 6.6 2.4 8.6-2.4.6-4.6-.2-6-2V30c-2-3.6-5-5.6-9.6-5.6S24.4 26.4 22.4 30v6.6c-1.4 1.8-3.6 2.6-6 2 1.2-2 2.4-4.6 2.4-8.6z"
          fill={fill}
        />
      );
  }
}

export function Avatar({ id, size = 48, className, ring }: { id: string; size?: number; className?: string; ring?: boolean }) {
  const a = getAvatar(id);
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('shrink-0 rounded-full', ring && 'ring-2 ring-ginkgo ring-offset-2 ring-offset-surface', className)}
      role="img"
      aria-label="アバター"
    >
      <circle cx="32" cy="32" r="32" fill={a.bg} />
      <path d="M12 64c1.6-11 9.6-17.4 20-17.4S50.4 53 52 64z" fill={a.accent} />
      <rect x="28.4" y="37" width="7.2" height="9" rx="3" fill={a.skin} />
      <circle cx="32" cy="28.6" r="12" fill={a.skin} />
      <Hair a={a} />
    </svg>
  );
}
