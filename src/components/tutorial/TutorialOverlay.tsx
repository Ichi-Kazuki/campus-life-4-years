import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { useGame } from '../../stores/gameStore';
import { useMeta } from '../../stores/metaStore';
import { Button } from '../ui/Button';

interface Step {
  targets: string[];
  title: string;
  body: string;
}

const STEPS: Step[] = [
  { targets: ['date'], title: '今がいつかを確認', body: '学年・学期・期間はここに表示されます。1学期は「序盤・中盤・追い込み」の3期間（各3週）と、最後の試験期間で進みます。' },
  { targets: ['campus'], title: 'キャンパス', body: '建物を押すと、その場所でできる行動に絞り込めます。季節によって景色も移り変わります。' },
  { targets: ['timetable'], title: '時間割', body: '授業を押すと欠席に切り替わり、自由時間が0.5AP増えます。サボりすぎると単位を落とすので注意。' },
  { targets: ['tasks'], title: '課題の締切', body: '締切を過ぎると評価が下がり、ストレスも溜まります。「自習する」で締切の近い順に片付きます。' },
  { targets: ['goal'], title: '今学期の目標', body: '学期の初めに目標を1つ選びます。成績発表で判定され、達成するとボーナスがもらえます。' },
  { targets: ['opportunities'], title: 'この期間のチャンス', body: '期間ごとに誘いや募集が届きます。参加できるのは2つまでで、その分この期間の時間が減ります。選ばなかったチャンスは過ぎていきます。' },
  { targets: ['actions'], title: 'ここから行動を選びます', body: '時間（AP）の範囲で、同じ行動を何回選んでも構いません。何を伸ばして何を捨てるかが、4年間の分かれ道です。' },
  { targets: ['planbar'], title: 'この期間を過ごす', body: '選んだ1週間の過ごし方は、この期間の3週間くり返されます。準備ができたら「この期間を過ごす」を押しましょう。' },
  { targets: ['status', 'status-mobile'], title: 'ここで現在のステータスを確認できます', body: '体力とストレスの管理が大事です。体力が尽きたりストレスが限界を超えると、思わぬ事態が起こります。' },
  { targets: ['nav'], title: '成績・レポート・キャリア', body: '成績表やグラフ、進路の準備はメニューから。進行は自動でセーブされます。' },
];

function findTarget(ids: string[]): HTMLElement | null {
  for (const id of ids) {
    const els = document.querySelectorAll<HTMLElement>(`[data-tutorial="${id}"]`);
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

export function TutorialOverlay() {
  const done = useMeta((s) => s.tutorialDone);
  const setDone = useMeta((s) => s.setTutorialDone);
  const game = useGame((s) => s.game);
  const view = useGame((s) => s.view);
  // The walk-mode map has its own hint; this tour describes the list view.
  const mapMode = useMeta((s) => s.settings.mapMode);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const active =
    !done &&
    !mapMode &&
    !!game &&
    view === 'home' &&
    game.phase === 'planning' &&
    game.ceremonies.length === 0 &&
    game.eventQueue.length === 0 &&
    game.lastResolution === null;

  const measure = useCallback(() => {
    const el = findTarget(STEPS[step].targets);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    // Tall targets (the action grid) get a capped spotlight so the rest of the page stays readable.
    const maxH = window.innerHeight * 0.5;
    setRect({ top: r.top, left: r.left, width: r.width, height: Math.min(r.height, maxH) });
  }, [step]);

  useEffect(() => {
    if (!active) return;
    const el = findTarget(STEPS[step].targets);
    const tall = !!el && el.getBoundingClientRect().height > window.innerHeight * 0.5;
    el?.scrollIntoView({ block: tall ? 'start' : 'center', behavior: 'smooth' });
    const t = window.setTimeout(measure, 380);
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(t);
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [active, step, measure]);

  if (!active) return null;
  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const finish = () => {
    setDone(true);
    setStep(0);
  };

  const pad = 8;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const cardW = Math.min(360, vw - 24);
  let top = vh / 2 - 90;
  let left = vw / 2 - cardW / 2;
  if (rect) {
    const below = rect.top + rect.height + 14;
    const above = rect.top - 14 - 190;
    top = below + 190 < vh ? below : above > 8 ? above : Math.min(vh - 210, Math.max(8, rect.top + 16));
    left = Math.min(vw - cardW - 12, Math.max(12, rect.left + rect.width / 2 - cardW / 2));
  }

  return (
    <div className="fixed inset-0 z-[55]" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
      <AnimatePresence>
        {rect ? (
          <motion.div
            key="spot"
            className="pointer-events-none absolute rounded-[16px] ring-2 ring-ginkgo"
            initial={false}
            animate={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            style={{ boxShadow: '0 0 0 9999px rgba(10, 16, 24, 0.58)' }}
          />
        ) : (
          <motion.div key="dim" className="absolute inset-0 bg-[rgba(10,16,24,0.58)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
        )}
      </AnimatePresence>
      <motion.div
        key={step}
        className="absolute rounded-[16px] border border-line bg-surface p-5 shadow-pop"
        style={{ width: cardW, top, left }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        <p className="font-num text-[11px] font-bold text-ink-3">
          {step + 1} / {STEPS.length}
        </p>
        <h2 id="tutorial-title" className="mt-1 text-[16px] font-bold">
          {s.title}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{s.body}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={finish}>
            スキップ
          </Button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button size="sm" onClick={() => setStep(step - 1)}>
                戻る
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => (last ? finish() : setStep(step + 1))} data-autofocus>
              {last ? 'はじめる' : '次へ'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
