import { getCast } from '../../data/cast';
import { cn } from '../../utils/format';
import { Face, Hair, type Mood } from '../ui/Avatar';

/** A fixed character's face, with an expression. */
export function CastPortrait({ id, mood = 'normal', size = 56, className }: { id: string; mood?: Mood; size?: number; className?: string }) {
  const c = getCast(id);
  if (!c) return null;
  const a = c.look;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn('shrink-0 rounded-full', className)} role="img" aria-label={c.fullName}>
      <circle cx="32" cy="32" r="32" fill={a.bg} />
      <path d="M12 64c1.6-11 9.6-17.4 20-17.4S50.4 53 52 64z" fill={a.accent} />
      {/* collar of a shirt under the hoodie */}
      <path d="M26.4 47.4l5.6 5.8 5.6-5.8" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" opacity="0.9" />
      <rect x="28.4" y="37" width="7.2" height="9" rx="3" fill={a.skin} />
      <circle cx="32" cy="28.6" r="12" fill={a.skin} />
      <Face mood={mood} />
      <Hair a={a} />
      {a.cowlick && <path d="M33 14.6c1.2-3.6 4.4-4.8 6.6-3.8-2.6.4-4.2 1.8-4.8 4.2z" fill={a.hairColor} />}
    </svg>
  );
}
