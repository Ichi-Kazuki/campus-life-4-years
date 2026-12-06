import { motion } from 'motion/react';
import { House, RotateCcw } from 'lucide-react';
import { Confetti } from '../components/effects/Confetti';
import { GpaChart, GrowthChart, MoneyChart, StatRadar } from '../components/game/Charts';
import { Timeline } from '../components/game/Timeline';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { GradeBadge } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { Panel } from '../components/ui/Panel';
import { ACHIEVEMENTS, getAchievement } from '../data/achievements';
import { getDepartment, getPersonality, UNIVERSITY } from '../data/characters';
import { ENDINGS, getArchetype, getEnding } from '../data/endings';
import { castEpilogues } from '../data/cast';
import { CastPortrait } from '../components/game/CastPortrait';
import { gradeDistribution, formatGpa } from '../game/grades';
import { highlights, termGpaSeries } from '../game/report';
import { useGameState } from '../hooks/useGameState';
import { useGame } from '../stores/gameStore';
import { useMeta } from '../stores/metaStore';
import type { Grade } from '../types/game';
import { cn, compactYen } from '../utils/format';
import { BALANCE } from '../config/balance';

const RANK_COLOR = { S: 'var(--ginkgo)', A: 'var(--ivy)', B: 'var(--sky)', C: 'var(--ink-3)', D: 'var(--brick)' } as const;
const TIER_LABEL = { legendary: 'レジェンダリー', great: 'グレート', good: 'グッド', neutral: 'ノーマル', bitter: 'ビター' } as const;

export function EndingScreen() {
  const g = useGameState();
  const goto = useGame((s) => s.goto);
  const quit = useGame((s) => s.quitToTitle);
  const seen = useMeta((s) => s.endings);
  const result = g.ending!;
  const ending = getEnding(result.endingId);
  const archetype = getArchetype(result.archetypeId);
  const dept = getDepartment(g.player.departmentId);
  const pers = getPersonality(g.player.personalityId);
  const dist = gradeDistribution(g.records);
  const seenCount = ENDINGS.filter((e) => seen[e.id]).length;
  const celebrate = ending.tier === 'legendary' || ending.tier === 'great';
  const epilogues = castEpilogues(g);

  return (
    <div className="min-h-dvh bg-paper">
      <section className="relative overflow-hidden bg-[#121b25] text-white">
        {celebrate && <Confetti variant="petals" count={30} seed={7} colors={['#E8B53A', '#F1C9D1', '#FFFFFF']} />}
        <div className="relative mx-auto flex max-w-[1100px] flex-col gap-8 px-5 py-12 sm:px-10 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[640px]">
            <motion.p className="text-[13px] font-bold text-white/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              あなたの大学4年間
            </motion.p>
            <motion.div
              className="mt-4 flex items-center gap-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-white/10 text-ginkgo">
                <Icon name={ending.icon} size={24} />
              </span>
              <div>
                <p className="text-[13px] font-bold text-ginkgo">{ending.subtitle}</p>
                <p className="text-[11px] text-white/50">{TIER_LABEL[ending.tier]}エンディング</p>
              </div>
            </motion.div>
            <div className="mt-4 overflow-hidden">
              <motion.h1
                className="text-[40px] leading-tight font-bold tracking-tight sm:text-[60px]"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                {ending.title}
              </motion.h1>
            </div>
            <motion.p
              className="mt-4 text-[15px] leading-[2] text-white/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              {ending.description}
            </motion.p>
          </div>

          <motion.div
            className="flex shrink-0 items-center gap-5 rounded-[20px] border border-white/10 bg-white/5 p-5"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1, type: 'spring', stiffness: 200, damping: 18 }}
          >
            <div className="text-center">
              <p className="text-[11px] font-bold text-white/50">総合評価</p>
              <p className="font-display text-[72px] leading-none font-bold" style={{ color: RANK_COLOR[result.rank] }}>
                {result.rank}
              </p>
              <p className="font-num mt-1 text-[12px] text-white/60">{result.score}点</p>
            </div>
            <div className="h-20 w-px bg-white/10" />
            <div className="max-w-[200px]">
              <p className="text-[11px] font-bold text-white/50">あなたのタイプ</p>
              <p className="mt-1 text-lg font-bold">{archetype.name}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-white/60">{archetype.description}</p>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1100px] flex-col gap-5 px-4 py-8 sm:px-10">
        <div className="flex flex-wrap items-center gap-4 rounded-panel border border-line bg-surface p-5">
          <Avatar id={g.player.avatarId} size={56} />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold">{g.player.name}</p>
            <p className="text-[13px] text-ink-3">
              {UNIVERSITY.name} {dept.name}　{pers.name}　{BALANCE.startCalendarYear}年度入学
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-4">
            {[
              ['最終GPA', formatGpa(result.finalGpa)],
              ['修得単位', `${result.credits}`],
              ['バイト収入', compactYen(g.totalEarned)],
              ['実績', `${g.achievements.length}/${ACHIEVEMENTS.length}`],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[11px] font-bold text-ink-3">{label}</p>
                <p className="font-num text-[20px] font-bold">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {epilogues.length > 0 && (
          <motion.section
            className="rounded-panel border border-line bg-surface p-5 sm:p-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            aria-labelledby="epilogue-title"
          >
            <h2 id="epilogue-title" className="text-[13px] font-bold text-ink-3">
              それぞれの、その後
            </h2>
            <ul className="mt-3 flex flex-col gap-5">
              {epilogues.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <CastPortrait id={e.id} mood="smile" size={52} />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold">{e.title}</p>
                    <p className="mt-1 text-[14px] leading-[1.9] text-ink-2">{e.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="GPAの推移">
            <GpaChart data={termGpaSeries(g)} />
            <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4 text-[12px]">
              {(['A+', 'A', 'B', 'C', 'D', 'F'] as Grade[]).map((gr) => (
                <span key={gr} className="flex items-center gap-1.5">
                  <GradeBadge grade={gr} size="sm" />
                  <span className="font-num">{dist[gr]}</span>
                </span>
              ))}
            </div>
          </Panel>
          <Panel title="最終ステータス">
            <StatRadar stats={g.stats} />
          </Panel>
        </div>

        <Panel title="4年間の成長">
          <GrowthChart history={g.history} />
        </Panel>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Panel title="所持金の推移">
            <MoneyChart history={g.history} />
          </Panel>
          <Panel title="獲得した実績">
            {g.achievements.length === 0 ? (
              <p className="text-[13px] text-ink-3">今回は実績を獲得できませんでした。</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {g.achievements.map((id) => {
                  const a = getAchievement(id);
                  if (!a) return null;
                  return (
                    <li key={id} className="flex items-center gap-1.5 rounded-full border border-line bg-surface-2 py-1 pr-3 pl-1.5 text-[12px] font-bold" title={a.description}>
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-ginkgo text-ginkgo-ink">
                        <Icon name={a.icon} size={13} />
                      </span>
                      {a.title}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <Panel title="4年間のハイライト">
          <Timeline entries={highlights(g, 60)} />
        </Panel>

        <div className="flex flex-col items-center gap-4 rounded-panel border border-line bg-surface p-6 text-center">
          <p className="text-[13px] text-ink-2">
            発見したエンディング <span className="font-num font-bold text-ink">{seenCount}</span> / {ENDINGS.length}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {ENDINGS.map((e) => (
              <span
                key={e.id}
                title={seen[e.id] ? e.title : '未発見'}
                className={cn('h-2.5 w-6 rounded-full', e.id === ending.id ? 'bg-ginkgo' : seen[e.id] ? 'bg-ink' : 'bg-line')}
              />
            ))}
          </div>
          <p className="max-w-[44ch] text-[13px] text-ink-3">別の学部、別の性格、別の選択。違う4年間を歩めば、違う結末が待っています。</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="primary" size="lg" icon={<RotateCcw size={18} />} onClick={() => goto('create')}>
              もう一度、入学する
            </Button>
            <Button size="lg" icon={<House size={18} />} onClick={quit}>
              タイトルへ
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
