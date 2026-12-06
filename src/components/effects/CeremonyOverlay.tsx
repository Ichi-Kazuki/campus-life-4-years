import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { BALANCE } from '../../config/balance';
import { UNIVERSITY } from '../../data/characters';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { Ceremony, CeremonyKind } from '../../types/game';
import type { IconName } from '../../types/icon';
import { cn } from '../../utils/format';
import { playSound, type SoundName } from '../../utils/sound';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { SemesterStrip } from '../ui/SemesterStrip';
import { Confetti } from './Confetti';

interface Style {
  dark: boolean;
  icon: IconName;
  sound: SoundName;
  confetti?: 'burst' | 'fall' | 'petals';
  cta: string;
  kicker?: string;
}

const STYLES: Record<CeremonyKind, Style> = {
  entrance: { dark: false, icon: 'Sprout', sound: 'fanfare', confetti: 'petals', cta: 'キャンパスへ', kicker: `WELCOME TO ${UNIVERSITY.nameEn.toUpperCase()}` },
  firstRegistration: { dark: false, icon: 'Calendar', sound: 'page', cta: '時間割を組む' },
  firstExam: { dark: false, icon: 'PenLine', sound: 'page', cta: '試験対策を始める' },
  promotion: { dark: true, icon: 'Sprout', sound: 'success', confetti: 'petals', cta: '新学期へ' },
  abroad: { dark: true, icon: 'Plane', sound: 'fanfare', confetti: 'burst', cta: '準備を始める' },
  offer: { dark: true, icon: 'Handshake', sound: 'fanfare', confetti: 'burst', cta: '入社先を選ぶ' },
  gradPass: { dark: true, icon: 'GraduationCap', sound: 'fanfare', confetti: 'burst', cta: '続ける' },
  civilPass: { dark: true, icon: 'Landmark', sound: 'fanfare', confetti: 'burst', cta: '続ける' },
  founder: { dark: true, icon: 'Rocket', sound: 'fanfare', confetti: 'burst', cta: '続ける' },
  graduation: { dark: true, icon: 'GraduationCap', sound: 'fanfare', confetti: 'petals', cta: '4年間の記録を見る', kicker: 'CONGRATULATIONS' },
  repeat: { dark: false, icon: 'Repeat', sound: 'fail', cta: '結果を見る' },
  dropout: { dark: false, icon: 'Compass', sound: 'fail', cta: '結果を見る' },
  chapter: { dark: true, icon: 'BookOpen', sound: 'page', cta: 'はじめる' },
};

const TIPS: Partial<Record<CeremonyKind, string[]>> = {
  firstRegistration: [
    '必修科目は自動で登録されます。空いたコマに選択科目を入れていきましょう。',
    `1学期の上限は${BALANCE.credits.cap}単位。卒業には4年間で${BALANCE.credits.graduation}単位が必要です。`,
    '授業が多いほど毎週の自由時間（AP）が減ります。難易度と課題量も見て選びましょう。',
  ],
  firstExam: [
    '試験対策ポイントを科目ごとに振り分けます。理解度の低い科目ほど効果的です。',
    '一夜漬けをするとポイントが増えますが、体力を大きく消耗し、寝坊の危険もあります。',
    '最終成績は出席・課題・試験の合計で決まります。',
  ],
};

function YearMark({ year }: { year: number }) {
  return (
    <div className="relative h-[150px] overflow-hidden sm:h-[200px]">
      <motion.span
        className="font-display block text-[150px] leading-none font-bold sm:text-[200px]"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {year}
      </motion.span>
    </div>
  );
}

function GraduationStrip() {
  return (
    <div className="flex w-full max-w-[420px] gap-[6px]" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className={cn('relative h-3 flex-1 overflow-hidden rounded-[3px] bg-white/15', i % 2 === 1 && 'mr-[5px]')}>
          <motion.div
            className="absolute inset-0 origin-left bg-ginkgo"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.8 + i * 0.18, duration: 0.4 }}
          />
        </div>
      ))}
    </div>
  );
}

function CeremonyContent({ c, onDone }: { c: Ceremony; onDone: () => void }) {
  const style = STYLES[c.kind];
  const g = useGameState();
  const tips = TIPS[c.kind];

  useEffect(() => {
    playSound(style.sound);
  }, [style.sound]);

  return (
    <motion.div
      className={cn('fixed inset-0 z-[60] flex items-center justify-center overflow-hidden px-6', style.dark ? 'bg-[#121b25] text-white' : 'grid-paper bg-paper text-ink')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ceremony-title"
    >
      {style.confetti && (
        <Confetti
          variant={style.confetti}
          count={style.confetti === 'burst' ? 90 : 40}
          seed={c.title.length * 31 + c.kind.length}
          colors={style.confetti === 'petals' ? (c.kind === 'graduation' || c.kind === 'entrance' || c.kind === 'promotion' ? ['#F1C9D1', '#E9B7C1', '#FFFFFF'] : undefined) : undefined}
        />
      )}
      {c.kind === 'graduation' && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <motion.span
              key={i}
              className="absolute bottom-[-60px] text-ginkgo"
              style={{ left: `${12 + i * 12}%` }}
              initial={{ y: 0, rotate: 0, opacity: 0 }}
              animate={{ y: [-0, -520 - (i % 3) * 90, -380], rotate: [0, 200 + i * 40], opacity: [0, 1, 0] }}
              transition={{ delay: 1.6 + i * 0.12, duration: 2.4, ease: 'easeOut' }}
            >
              <Icon name="GraduationCap" size={36 + (i % 3) * 8} />
            </motion.span>
          ))}
        </div>
      )}

      <div className="relative flex w-full max-w-[640px] flex-col items-start gap-5">
        <motion.span
          className={cn('grid h-14 w-14 place-items-center rounded-[16px]', style.dark ? 'bg-white/10 text-ginkgo' : 'bg-ginkgo text-ginkgo-ink')}
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
        >
          <Icon name={style.icon} size={28} />
        </motion.span>

        {style.kicker && (
          <motion.p
            className={cn('font-display text-[12px] tracking-[0.3em]', style.dark ? 'text-white/60' : 'text-ink-3')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {style.kicker}
          </motion.p>
        )}

        {c.kind === 'promotion' && <YearMark year={g.time.year} />}

        <div className="overflow-hidden">
          <motion.h1
            id="ceremony-title"
            className={cn('font-bold tracking-tight', c.kind === 'offer' ? 'font-display text-[64px] sm:text-[96px]' : 'text-[34px] leading-tight sm:text-[52px]')}
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {c.title}
          </motion.h1>
        </div>
        {c.subtitle && (
          <motion.p
            className={cn('text-[16px] sm:text-[18px]', style.dark ? 'text-white/75' : 'text-ink-2')}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            {c.subtitle}
          </motion.p>
        )}

        {c.kind === 'graduation' && <GraduationStrip />}
        {c.kind === 'entrance' && (
          <motion.div className="w-full max-w-[420px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <SemesterStrip time={{ year: 1, term: 'spring', week: 0 }} />
            <p className="mt-2 text-[12px] text-ink-3">ここから8学期、4年間の大学生活が始まります。</p>
          </motion.div>
        )}

        {tips && (
          <motion.ul className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            {tips.map((t, i) => (
              <li key={t} className="flex gap-3 rounded-card border border-line bg-surface px-4 py-3 text-[14px] leading-relaxed">
                <span className="font-num mt-px text-[12px] font-bold text-ink-3">{i + 1}</span>
                {t}
              </li>
            ))}
          </motion.ul>
        )}

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: c.kind === 'graduation' ? 2.6 : 0.9 }}>
          <Button variant={style.dark ? 'ginkgo' : 'primary'} size="lg" onClick={onDone} data-autofocus autoFocus>
            {style.cta}
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function CeremonyOverlay() {
  const g = useGameState();
  const popCeremony = useGame((s) => s.popCeremony);
  const c = g.ceremonies[0];
  return <AnimatePresence mode="wait">{c && <CeremonyContent key={`${c.kind}-${c.title}-${g.ceremonies.length}`} c={c} onDone={popCeremony} />}</AnimatePresence>;
}
