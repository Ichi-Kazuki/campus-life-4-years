import { motion } from 'motion/react';
import { useMemo } from 'react';
import { createRng } from '../../game/rng';

const PALETTE = ['var(--ginkgo)', 'var(--ivy)', 'var(--sky)', 'var(--brick)', 'var(--stat-skill)', '#ffffff'];

/** Decorative particles. Positions come from a seeded RNG, so renders stay pure. */
export function Confetti({ variant = 'burst', count = 60, seed = 1, colors = PALETTE }: { variant?: 'burst' | 'fall' | 'petals'; count?: number; seed?: number; colors?: string[] }) {
  const pieces = useMemo(() => {
    const rng = createRng(seed);
    return Array.from({ length: count }, (_, i) => ({
      i,
      x: rng.range(0, 100),
      angle: rng.range(0, Math.PI * 2),
      dist: rng.range(140, 460),
      delay: rng.range(0, variant === 'burst' ? 0.2 : 4),
      duration: rng.range(variant === 'burst' ? 1.6 : 6, variant === 'burst' ? 2.6 : 11),
      size: rng.range(6, 11),
      rotate: rng.range(-540, 540),
      color: colors[Math.floor(rng.next() * colors.length)],
      drift: rng.range(-80, 80),
    }));
  }, [count, seed, variant, colors]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((p) =>
        variant === 'burst' ? (
          <motion.span
            key={p.i}
            className="absolute top-1/2 left-1/2 rounded-[2px]"
            style={{ width: p.size, height: p.size * 0.45, background: p.color }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: Math.cos(p.angle) * p.dist,
              y: [0, Math.sin(p.angle) * p.dist - 120, Math.sin(p.angle) * p.dist + 260],
              opacity: [1, 1, 0],
              rotate: p.rotate,
            }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
          />
        ) : (
          <motion.span
            key={p.i}
            className={variant === 'petals' ? 'absolute rounded-[70%_30%_70%_30%]' : 'absolute rounded-[2px]'}
            style={{ left: `${p.x}%`, width: p.size, height: p.size * (variant === 'petals' ? 0.7 : 0.45), background: p.color }}
            initial={{ top: '-5%', opacity: 0 }}
            animate={{ top: '105%', x: [0, p.drift, -p.drift / 2], opacity: [0, 1, 1, 0], rotate: p.rotate }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ),
      )}
    </div>
  );
}
