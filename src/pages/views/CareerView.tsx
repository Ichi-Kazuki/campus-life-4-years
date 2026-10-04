import { Check, Lock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Icon } from '../../components/ui/Icon';
import { ProgressBar } from '../../components/ui/Meter';
import { Panel } from '../../components/ui/Panel';
import { BALANCE } from '../../config/balance';
import { CAREER_PATHS, CERTIFICATIONS, COMPANIES, COMPANY_TIER_LABEL, getCompany } from '../../data/careers';
import { chanceLabel, civilFirstScore, entriesLocked, gradAbroadScore, gradScore, passChance, startupScore } from '../../game/career';
import { toeflScore } from '../../game/stats';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { CareerPath, GameState } from '../../types/game';
import { cn } from '../../utils/format';

const TONE = { good: 'ivy', mid: 'ginkgo', bad: 'brick' } as const;

function outlook(score: number, bar: number) {
  const p = 1 / (1 + Math.exp(-(score - bar) / 5));
  return chanceLabel(p);
}

function Milestones({ items }: { items: { when: string; what: string; done?: boolean }[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {items.map((m) => (
        <li key={m.what} className="flex items-center gap-3 text-[13px]">
          <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full', m.done ? 'bg-ivy text-white' : 'border border-line-strong')}>
            {m.done && <Check size={12} strokeWidth={3} />}
          </span>
          <span className="w-[92px] shrink-0 text-[12px] font-bold text-ink-3">{m.when}</span>
          <span className={m.done ? 'text-ink-3' : 'text-ink'}>{m.what}</span>
        </li>
      ))}
    </ol>
  );
}

function JobPanel({ g }: { g: GameState }) {
  const setEntries = useGame((s) => s.setEntries);
  const acceptOffer = useGame((s) => s.acceptOffer);
  const locked = entriesLocked(g);
  const toggle = (id: string) => {
    if (locked) return;
    const has = g.career.entries.includes(id);
    if (!has && g.career.entries.length >= BALANCE.career.maxEntries) return;
    setEntries(has ? g.career.entries.filter((x) => x !== id) : [...g.career.entries, id]);
  };

  return (
    <div className="flex flex-col gap-4">
      {g.career.offers.length > 0 && (
        <Panel title="内定" action={g.career.accepted ? <Chip tone="ivy">入社先決定</Chip> : <Chip tone="ginkgo">返事待ち</Chip>}>
          <ul className="flex flex-col gap-2">
            {g.career.offers.map((o) => {
              const c = getCompany(o.companyId)!;
              const accepted = g.career.accepted === c.id;
              return (
                <li key={c.id} className={cn('flex items-center gap-3 rounded-card border p-3', accepted ? 'border-ivy bg-ivy-soft/40' : 'border-line')}>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{c.name}</p>
                    <p className="text-[12px] text-ink-3">
                      {c.industry}　{COMPANY_TIER_LABEL[c.tier]}
                    </p>
                  </div>
                  {accepted ? (
                    <Chip tone="ivy" icon={<Check size={11} strokeWidth={3} />}>
                      入社予定
                    </Chip>
                  ) : (
                    <Button size="sm" variant={g.career.accepted ? 'secondary' : 'primary'} onClick={() => acceptOffer(c.id)}>
                      {g.career.accepted ? 'こちらに変更' : '入社を決める'}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      <Panel
        title="エントリー先"
        action={
          <span className="text-[12px] text-ink-3">
            {g.career.entries.length}/{BALANCE.career.maxEntries}社
          </span>
        }
      >
        <p className="mb-3 text-[12px] text-ink-3">
          {locked ? '本選考の結果が出ました。' : '4年春の本選考で受ける企業を選びます。未選択なら、手が届きそうな企業から自動でエントリーします。'}
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {COMPANIES.map((c) => {
            const chosen = g.career.entries.includes(c.id);
            const chance = chanceLabel(passChance(g, c));
            const offered = g.career.offers.some((o) => o.companyId === c.id);
            const rejected = g.career.rejected.includes(c.id);
            return (
              <li key={c.id}>
                <button
                  onClick={() => toggle(c.id)}
                  disabled={locked}
                  aria-pressed={chosen}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-card border p-3 text-left transition-colors disabled:cursor-default',
                    chosen ? 'border-ink/60 bg-surface' : 'border-line bg-surface hover:border-line-strong',
                  )}
                >
                  <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border', chosen ? 'border-ink bg-ink text-surface' : 'border-line-strong')}>
                    {chosen && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold">{c.name}</span>
                      <span className="text-[11px] text-ink-3">{COMPANY_TIER_LABEL[c.tier]}</span>
                    </span>
                    <span className="block text-[12px] text-ink-3">{c.industry}</span>
                    <span className="mt-1 block text-[11px] leading-relaxed text-ink-2">{c.description}</span>
                  </span>
                  <span className="shrink-0">
                    {offered ? <Chip tone="ivy">内定</Chip> : rejected ? <Chip>不採用</Chip> : <Chip tone={TONE[chance.tone]}>{chance.label}</Chip>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="選考スケジュール">
        <Milestones
          items={[
            { when: '3年秋 第2週', what: '合同企業説明会', done: g.time.year > 3 || (g.time.year === 3 && g.time.term === 'fall' && g.time.week > 2) },
            { when: '4年春 第2週', what: '一次面接', done: g.time.year === 4 && (g.time.term === 'fall' || g.time.week > 2) },
            { when: '4年春 第4週', what: 'グループディスカッション', done: g.time.year === 4 && (g.time.term === 'fall' || g.time.week > 4) },
            { when: '4年春 第6週', what: '最終面接', done: g.time.year === 4 && (g.time.term === 'fall' || g.time.week > 6) },
            { when: '4年春 第7週', what: '内定通知', done: g.career.hiringRound >= 1 },
            { when: '4年秋 第3週', what: '秋採用（内定がない場合）', done: g.career.hiringRound >= 2 },
          ]}
        />
      </Panel>
    </div>
  );
}

function ExamPathPanel({ g }: { g: GameState }) {
  const path = g.career.path;
  if (path === 'grad') {
    const o = outlook(gradScore(g), BALANCE.career.gradPassScore);
    return (
      <Panel title="院試の見通し" action={<Chip tone={TONE[o.tone]}>{o.label}</Chip>}>
        <p className="mb-3 text-[13px] text-ink-2">GPA、数理系科目の成績、院試対策、研究経験、英語力で評価されます。4年の夏に受験し、秋の第1週に発表です。</p>
        <Milestones
          items={[
            { when: '3年春 第6週', what: '大学院説明会', done: g.flags.gradInterest === true },
            { when: '4年 夏休み', what: '院試（筆記・面接）', done: g.time.year === 4 && g.time.term === 'fall' },
            { when: '4年秋 第1週', what: '合格発表', done: g.career.gradResult !== null },
          ]}
        />
      </Panel>
    );
  }
  if (path === 'gradAbroad') {
    const o = outlook(gradAbroadScore(g), BALANCE.career.gradAbroadPassScore);
    return (
      <Panel title="海外大学院の見通し" action={<Chip tone={TONE[o.tone]}>{o.label}</Chip>}>
        <p className="mb-3 text-[13px] text-ink-2">英語力、GPA、研究経験、出願準備が評価されます。交換留学や推薦状があると有利です。</p>
        <Milestones
          items={[
            { when: '4年秋 第2週', what: '出願書類の提出', done: g.time.year === 4 && g.time.term === 'fall' && g.time.week > 2 },
            { when: '4年秋 第8週', what: '合否通知', done: g.career.gradAbroadResult !== null },
          ]}
        />
      </Panel>
    );
  }
  if (path === 'civil') {
    const o = outlook(civilFirstScore(g), BALANCE.career.civilFirstScore);
    return (
      <Panel title="公務員試験の見通し" action={<Chip tone={TONE[o.tone]}>{o.label}</Chip>}>
        <p className="mb-3 text-[13px] text-ink-2">一次試験は試験対策と学力、面接は人柄と評判が鍵です。</p>
        <Milestones
          items={[
            { when: '4年春 第8週', what: '一次試験', done: g.career.civilFirst !== null },
            { when: '4年 夏休み', what: '面接試験', done: g.career.civilFirst === 'pass' && g.time.term === 'fall' },
            { when: '4年秋 第1週', what: '最終合格発表', done: g.career.civilResult !== null },
          ]}
        />
      </Panel>
    );
  }
  if (path === 'startup') {
    const o = outlook(startupScore(g), BALANCE.career.startupSuccessScore);
    return (
      <Panel title="起業の見通し" action={<Chip tone={TONE[o.tone]}>{o.label}</Chip>}>
        <p className="mb-3 text-[13px] text-ink-2">起業準備、スキル、仲間（友人関係）、キャリア力、そして資金。4年秋のピッチコンテストで出資を勝ち取れるか。</p>
        <Milestones items={[{ when: '4年秋 第5週', what: 'ピッチコンテスト', done: g.career.startupResult !== null }]} />
      </Panel>
    );
  }
  return null;
}

export function CareerView() {
  const g = useGameState();
  const setPath = useGame((s) => s.setCareerPath);
  const canChoose = g.time.year >= 3;
  const certs = CERTIFICATIONS.filter((c) => g.flags[`cert_${c.id}`] === true);
  const toefl = typeof g.flags.toeflScore === 'number' ? g.flags.toeflScore : null;
  const decided = g.career.accepted !== null || g.career.gradResult === 'pass' || g.career.civilResult === 'pass' || g.career.startupResult === 'success' || g.career.gradAbroadResult === 'pass';

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold">キャリア</h1>
        <p className="mt-1 text-[13px] text-ink-2">
          {canChoose ? '進路は途中で変更できますが、ストレスがかかり、準備は一からやり直しになりがちです。' : '3年生になると進路を選べます。それまでにGPA・英語・スキル・経験を積み上げておきましょう。'}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-card border border-line bg-surface p-4">
          <p className="text-[11px] font-bold text-ink-3">インターン経験</p>
          <p className="font-num mt-1 text-[24px] leading-none font-bold">{g.counters.internships ?? 0}回</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <p className="text-[11px] font-bold text-ink-3">TOEFL iBT</p>
          <p className="font-num mt-1 text-[24px] leading-none font-bold">{toefl ?? '—'}</p>
          <p className="mt-1 text-[11px] text-ink-3">推定 {toeflScore(g.stats.english)}点</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <p className="text-[11px] font-bold text-ink-3">研究経験</p>
          <p className="font-num mt-1 text-[24px] leading-none font-bold">{Math.round(g.progress.research)}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <p className="text-[11px] font-bold text-ink-3">資格</p>
          <p className="mt-1 text-[13px] font-bold leading-snug">{certs.length > 0 ? certs.map((c) => c.name).join('、') : 'なし'}</p>
        </div>
      </div>

      <Panel title="進路">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {CAREER_PATHS.map((p) => {
            const active = g.career.path === p.id;
            return (
              <button
                key={p.id}
                disabled={!canChoose || decided}
                onClick={() => setPath(p.id as CareerPath)}
                aria-pressed={active}
                className={cn(
                  'flex items-start gap-3 rounded-card border p-3.5 text-left transition-colors disabled:cursor-not-allowed',
                  active ? 'border-ink bg-surface shadow-soft' : 'border-line bg-surface hover:border-line-strong disabled:opacity-60',
                )}
              >
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-[10px]', active ? 'bg-ink text-surface' : 'bg-surface-3 text-ink-2')}>
                  {canChoose ? <Icon name={p.icon} size={18} /> : <Lock size={16} />}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{p.name}</span>
                  <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-3">{p.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Panel>

      {g.career.path === 'job' && <JobPanel g={g} />}
      <ExamPathPanel g={g} />

      {g.career.path !== 'undecided' && (
        <Panel title="準備の状況">
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ['jobHunt', '就活準備'],
                ['gradPrep', '院試対策'],
                ['civilPrep', '公務員試験対策'],
                ['startupPrep', '起業準備'],
                ['abroadPrep', '留学準備'],
                ['research', '研究経験'],
              ] as const
            ).map(([k, label]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="font-bold text-ink-2">{label}</span>
                  <span className="font-num">{Math.round(g.progress[k])}</span>
                </div>
                <ProgressBar value={g.progress[k]} color="var(--stat-career)" height={5} />
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
