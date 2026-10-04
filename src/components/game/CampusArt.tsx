import { motion } from 'motion/react';
import { createRng } from '../../game/rng';
import type { ActionCategory } from '../../types/content';
import type { Season } from './season';
import { cn } from '../../utils/format';


const FOLIAGE: Record<Season, { main: string; dark: string; particle: string | null }> = {
  spring: { main: '#E9B7C1', dark: '#D894A3', particle: '#F1C9D1' },
  summer: { main: '#7DAE78', dark: '#5E9160', particle: null },
  fall: { main: '#E3A92B', dark: '#C98B14', particle: '#E8B23A' },
  winter: { main: '#C9D3D6', dark: '#AEBBBF', particle: '#FFFFFF' },
};

interface Hotspot {
  id: ActionCategory;
  label: string;
}

const HOTSPOTS: Record<'library' | 'tower' | 'hall' | 'union', Hotspot> = {
  library: { id: 'study', label: '図書館' },
  tower: { id: 'career', label: 'キャリアセンター' },
  hall: { id: 'social', label: '学生会館' },
  union: { id: 'life', label: 'カフェ・バイト先' },
};

// Deterministic particles so rendering stays pure.
const PARTICLES = (() => {
  const rng = createRng(20270401);
  return Array.from({ length: 14 }, () => ({
    x: rng.range(0, 100),
    delay: rng.range(0, 9),
    duration: rng.range(9, 16),
    size: rng.range(5, 9),
    drift: rng.range(-40, 40),
    rotate: rng.range(-180, 180),
  }));
})();

const CLOUDS = [
  { top: 14, left: 8, w: 150, duration: 38 },
  { top: 26, left: 52, w: 210, duration: 46 },
  { top: 8, left: 70, w: 110, duration: 32 },
];

const WINDOWS = (() => {
  const rng = createRng(7);
  return Array.from({ length: 4 }, () => Array.from({ length: 9 }, () => rng.chance(0.38)));
})();

function Tree({ x, y, scale = 1, season }: { x: number; y: number; scale?: number; season: Season }) {
  const f = FOLIAGE[season];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-3" y="-6" width="6" height="40" rx="2" fill="var(--building-2)" />
      {season === 'winter' ? (
        <g stroke="var(--building-2)" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M0 -4 L-14 -26 M0 -10 L12 -32 M0 -18 L-4 -40" />
        </g>
      ) : (
        <g>
          <circle cx="-14" cy="-18" r="18" fill={f.dark} />
          <circle cx="12" cy="-22" r="20" fill={f.main} />
          <circle cx="-2" cy="-38" r="20" fill={f.main} />
        </g>
      )}
    </g>
  );
}

export function CampusArt({
  season,
  className,
  onSelect,
  active,
  particles = true,
  fit = 'slice',
  clouds = false,
}: {
  season: Season;
  className?: string;
  onSelect?: (category: ActionCategory) => void;
  active?: ActionCategory | 'all';
  particles?: boolean;
  /** slice fills the box (banners); meet keeps the whole scene anchored to the bottom (tall frames). */
  fit?: 'slice' | 'meet';
  /** Slow drifting clouds for tall frames with a lot of sky. */
  clouds?: boolean;
}) {
  const interactive = !!onSelect;
  const f = FOLIAGE[season];

  const spot = (key: keyof typeof HOTSPOTS) => {
    const h = HOTSPOTS[key];
    const isActive = active === h.id;
    return {
      role: interactive ? 'button' : undefined,
      tabIndex: interactive ? 0 : undefined,
      'aria-label': interactive ? `${h.label}：${h.id === 'study' ? '学業' : h.id === 'career' ? 'キャリア' : h.id === 'social' ? '交流' : '生活'}の行動を表示` : undefined,
      onClick: interactive ? () => onSelect?.(h.id) : undefined,
      onKeyDown: interactive
        ? (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect?.(h.id);
            }
          }
        : undefined,
      className: cn(interactive && 'cursor-pointer outline-none [&:focus-visible]:opacity-90'),
      style: { opacity: active && active !== 'all' && !isActive ? 0.55 : 1, transition: 'opacity .25s' },
    };
  };

  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: 'linear-gradient(var(--sky-top), var(--sky-bottom))' }}>
      <svg
        viewBox="0 0 1200 420"
        preserveAspectRatio={fit === 'slice' ? 'xMidYMax slice' : 'xMidYMax meet'}
        className={fit === 'slice' ? 'block h-full w-full' : 'absolute bottom-0 left-0 block h-auto w-full'}
        aria-hidden={!interactive}
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" />
            <stop offset="1" stopColor="var(--sky-bottom)" />
          </linearGradient>
        </defs>
        {fit === 'slice' && <rect width="1200" height="420" fill="url(#sky)" />}
        <circle cx="1010" cy="96" r="44" fill="var(--window)" opacity="0.55" />

        {/* far skyline */}
        <g fill="var(--building-2)" opacity="0.22">
          <rect x="40" y="220" width="70" height="160" />
          <rect x="300" y="190" width="54" height="190" />
          <rect x="420" y="240" width="90" height="140" />
          <rect x="820" y="200" width="60" height="180" />
          <rect x="1120" y="230" width="80" height="150" />
        </g>
        <path d="M0 330 Q 300 300 600 322 T 1200 318 V420 H0Z" fill="var(--lawn)" opacity="0.55" />

        {/* library */}
        <motion.g {...spot('library')} whileHover={interactive ? { y: -4 } : undefined}>
          <path d="M110 232 L270 186 L430 232 Z" fill="var(--building)" />
          <rect x="120" y="232" width="300" height="128" fill="var(--building-2)" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={138 + i * 40} y="246" width="14" height="104" rx="2" fill="var(--surface)" opacity="0.85" />
          ))}
          <rect x="108" y="356" width="324" height="10" fill="var(--building)" />
        </motion.g>

        {/* clock tower */}
        <motion.g {...spot('tower')} whileHover={interactive ? { y: -4 } : undefined}>
          <path d="M540 120 L590 70 L640 120 Z" fill="var(--building)" />
          <rect x="545" y="120" width="90" height="246" fill="var(--building)" />
          <circle cx="590" cy="168" r="26" fill="var(--surface)" />
          <circle cx="590" cy="168" r="26" fill="none" stroke="var(--ginkgo)" strokeWidth="3" />
          <path d="M590 168 L590 152 M590 168 L602 174" stroke="var(--building)" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x="565" y={222 + r * 44} width="16" height="26" rx="8" fill="var(--window)" opacity={r === 1 ? 0.95 : 0.55} />
              <rect x="599" y={222 + r * 44} width="16" height="26" rx="8" fill="var(--window)" opacity={r === 2 ? 0.95 : 0.45} />
            </g>
          ))}
        </motion.g>

        {/* lecture hall / student union */}
        <motion.g {...spot('hall')} whileHover={interactive ? { y: -4 } : undefined}>
          <rect x="700" y="206" width="330" height="160" fill="var(--building-2)" />
          <rect x="700" y="198" width="330" height="10" fill="var(--building)" />
          {WINDOWS.map((row, r) =>
            row.map((lit, c) => (
              <rect
                key={`${r}-${c}`}
                x={716 + c * 34}
                y={222 + r * 34}
                width="24"
                height="22"
                rx="3"
                fill={lit ? 'var(--window)' : 'var(--surface)'}
                opacity={lit ? 0.9 : 0.16}
              />
            )),
          )}
        </motion.g>

        {/* cafe */}
        <motion.g {...spot('union')} whileHover={interactive ? { y: -4 } : undefined}>
          <rect x="1060" y="276" width="120" height="90" fill="var(--building)" />
          <path d="M1052 276 h136 l-10 22 h-116 z" fill="var(--brick)" />
          <rect x="1078" y="310" width="34" height="56" fill="var(--window)" opacity="0.85" />
          <rect x="1124" y="310" width="38" height="28" rx="3" fill="var(--surface)" opacity="0.3" />
        </motion.g>

        <Tree x={70} y={340} season={season} />
        <Tree x={470} y={344} scale={1.15} season={season} />
        <Tree x={672} y={348} scale={0.9} season={season} />
        <Tree x={1048} y={350} scale={0.8} season={season} />

        <path d="M0 372 Q 600 352 1200 372 V420 H0Z" fill="var(--lawn)" />
        <path d="M560 420 L585 366 L595 366 L640 420 Z" fill="var(--surface)" opacity="0.5" />
      </svg>

      {clouds && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2" aria-hidden>
          {CLOUDS.map((c, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/45 blur-[1px] dark:bg-white/[0.05]"
              style={{ top: `${c.top}%`, width: c.w, height: c.w * 0.32 }}
              initial={{ left: `${c.left}%` }}
              animate={{ left: [`${c.left}%`, `${c.left + 14}%`, `${c.left}%`] }}
              transition={{ duration: c.duration, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
      )}
      {particles && f.particle && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute rounded-[60%_40%_60%_40%]"
              style={{ left: `${p.x}%`, width: p.size, height: p.size * 0.75, background: f.particle! }}
              animate={{ top: ['-4%', '104%'], x: [0, p.drift], rotate: [0, p.rotate], opacity: [0, 0.9, 0.9, 0] }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
