import { courseColor, slotLabel } from '../../components/game/courseStyle';
import { TimetableGrid } from '../../components/game/TimetableGrid';
import { Chip } from '../../components/ui/Chip';
import { Dots, ProgressBar } from '../../components/ui/Meter';
import { Panel } from '../../components/ui/Panel';
import { getCourse } from '../../data/courses';
import { attendanceRate, weeklyAp } from '../../game/courses';
import { termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import { percent } from '../../utils/format';

export function TimetableView() {
  const g = useGameState();
  const toggleSkip = useGame((s) => s.toggleSkip);
  const setView = useGame((s) => s.setView);
  const ap = weeklyAp(g);

  if (g.active.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold">時間割</h1>
        <Panel>
          <p className="text-[14px] text-ink-2">
            {g.phase === 'registration' ? 'まだ履修登録が済んでいません。' : '今は授業のない期間です。'}
          </p>
          {g.phase === 'registration' && (
            <button className="mt-3 text-[13px] font-bold text-sky underline-offset-4 hover:underline" onClick={() => setView('home')}>
              履修登録へ進む
            </button>
          )}
        </Panel>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold text-ink-3">{termName(g.time)}</p>
          <h1 className="text-2xl font-bold">時間割</h1>
        </div>
        <p className="text-[13px] text-ink-2">
          授業 <span className="font-num font-bold text-ink">{ap.classCost}AP</span>　自由時間 <span className="font-num font-bold text-ink">{ap.free}AP</span>
        </p>
      </header>

      <Panel>
        <TimetableGrid
          entries={g.active.map((a) => ({ courseId: a.courseId, state: a.skip ? 'skip' : 'normal', note: `理解度 ${Math.round(a.understanding)}` }))}
          onSelect={g.phase === 'planning' ? toggleSkip : undefined}
          selectHint="クリックで出席・欠席を切り替え"
        />
      </Panel>

      <ul className="grid gap-2.5 lg:grid-cols-2">
        {g.active.map((a) => {
          const c = getCourse(a.courseId);
          return (
            <li key={a.courseId} className="relative overflow-hidden rounded-card border border-line bg-surface p-4">
              <span className="absolute inset-y-0 left-0 w-1" style={{ background: courseColor(c) }} />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-bold">{c.name}</p>
                  <p className="text-[12px] text-ink-3">
                    {slotLabel(c)}　{c.credits}単位　{c.professor}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {a.skip && <Chip tone="brick">欠席予定</Chip>}
                  {a.retake && <Chip tone="ginkgo">再履修</Chip>}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-[12px]">
                <div>
                  <p className="text-[11px] text-ink-3">理解度</p>
                  <ProgressBar value={a.understanding} color={courseColor(c)} height={5} />
                  <p className="font-num mt-0.5">{Math.round(a.understanding)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-3">出席率</p>
                  <p className="font-num text-[15px] font-bold">{Math.round(attendanceRate(a) * 100)}%</p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-3">課題</p>
                  <p className="font-num text-[15px] font-bold">
                    {a.tasksDone}
                    <span className="text-[11px] text-ink-3">/{a.tasksDone + a.tasksMissed}</span>
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-ink-3">
                <span className="flex items-center gap-1.5">
                  難易度 <Dots value={c.difficulty} color="var(--stat-stress)" />
                </span>
                <span>
                  評価：出席 {percent(c.evaluation.attendance)}・課題 {percent(c.evaluation.assignments)}・試験 {percent(c.evaluation.exam)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
