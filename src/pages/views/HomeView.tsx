import { useMeta } from '../../stores/metaStore';
import { useState } from 'react';
import { ActionBoard } from '../../components/game/ActionBoard';
import { CampusArt } from '../../components/game/CampusArt';
import { seasonOf, SEASON_LABEL } from '../../components/game/season';
import { PlanBar } from '../../components/game/PlanBar';
import { OpportunityBoard, TermGoal } from '../../components/game/PhaseChoices';
import { CourseProgressList, TaskList, WeekReportCard, WeekTimetable } from '../../components/game/WeekPanels';
import { calendarDate, phaseWeeks } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import type { ActionCategory } from '../../types/content';
import type { GameState } from '../../types/game';

function headline(g: GameState): string {
  const due = g.tasks.filter((t) => t.dueWeek <= phaseWeeks(g.time.week).end).length;
  if (g.flags.abroadNow === true) return '留学先での日々。異国の空気にも少し慣れてきた。';
  if (g.time.week === 1) return '新しい学期が始まった。最初の3週間をどう過ごそう。';
  if (g.time.week >= 7) return '試験期間が近づいている。そろそろ本腰を入れたい。';
  if (due >= 2) return `この期間が締切の課題が${due}件ある。後回しにすると評価に響く。`;
  if (g.stats.stamina < 30) return '体が重い。少し休んだほうがいいかもしれない。';
  if (g.stats.stress > 75) return '最近、気が張り詰めている。息抜きも大事だ。';
  if (g.stats.money < 20000) return '財布が心もとない。バイトのシフトを増やすべきか。';
  return 'キャンパスはいつも通りの賑わい。この3週間は何に時間を使おう。';
}

function WalkModeBanner() {
  const update = useMeta((s) => s.updateSettings);
  return (
    <button
      onClick={() => update({ mapMode: true })}
      className="flex w-full items-center justify-between gap-3 rounded-panel border border-dashed border-line-strong bg-surface px-4 py-3 text-left hover:border-ink"
    >
      <span>
        <span className="block text-[14px] font-bold">キャンパスを歩いて過ごす（試作）</span>
        <span className="block text-[12px] text-ink-3">建物に入って行動し、湊や教授に会える。1週ずつ進みます。</span>
      </span>
      <span className="shrink-0 rounded-full bg-ink px-3 text-[12px] leading-8 font-bold text-surface">マップへ</span>
    </button>
  );
}

export function HomeView() {
  const g = useGameState();
  const [category, setCategory] = useState<ActionCategory | 'all'>('all');
  const season = seasonOf(g.time);
  const date = calendarDate(g.time);

  return (
    <div className="flex flex-col gap-4">
      <section className="relative overflow-hidden rounded-panel border border-line" data-tutorial="campus">
        <CampusArt
          season={season}
          className="h-[180px] sm:h-[210px]"
          onSelect={(c) => setCategory((prev) => (prev === c ? 'all' : c))}
          active={category}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 sm:p-5">
          <div className="max-w-[min(440px,70%)] rounded-[14px] bg-surface/88 px-4 py-3 shadow-soft backdrop-blur-sm">
            <p className="text-[11px] font-bold text-ink-3">
              {date.month}月　{SEASON_LABEL[season]}
            </p>
            <p className="mt-0.5 text-[13px] leading-relaxed font-bold text-ink">{headline(g)}</p>
          </div>
          <span className="hidden rounded-full bg-surface/88 px-3 py-1 text-[11px] font-bold text-ink-2 backdrop-blur-sm sm:inline">
            建物を押すと行動を絞り込めます
          </span>
        </div>
      </section>

      <WalkModeBanner />

      <TermGoal />

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <WeekTimetable />
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-1">
          <TaskList />
          <WeekReportCard />
        </div>
      </div>

      <CourseProgressList />

      <OpportunityBoard />
      <ActionBoard category={category} onCategory={setCategory} />
      <PlanBar />
    </div>
  );
}
