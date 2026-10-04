import { GpaChart, GrowthChart, MoneyChart, SingleTrend, StatRadar } from '../../components/game/Charts';
import { GROWTH_KEYS, tLabel } from '../../components/game/chartUtils';
import { Timeline } from '../../components/game/Timeline';
import { Panel } from '../../components/ui/Panel';
import { BALANCE } from '../../config/balance';
import { STAT_META } from '../../data/stats';
import { cumulativeGpa, earnedCredits, formatGpa } from '../../game/grades';
import { highlights, termGpaSeries } from '../../game/report';
import { useGameState } from '../../hooks/useGameState';
import { compactYen } from '../../utils/format';

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <p className="text-[11px] font-bold text-ink-3">{label}</p>
      <p className="font-num mt-1 text-[24px] leading-none font-bold">{value}</p>
      {sub && <p className="mt-1.5 text-[11px] text-ink-3">{sub}</p>}
    </div>
  );
}

export function ReportView() {
  const g = useGameState();
  const history = g.history;
  const gpaSeries = termGpaSeries(g);
  const termEnds = history.filter((h, i) => i === history.length - 1 || Math.floor(history[i + 1].t / BALANCE.time.weeksPerTerm) !== Math.floor(h.t / BALANCE.time.weeksPerTerm));

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold">大学生活レポート</h1>
        <p className="mt-1 text-[13px] text-ink-2">入学からこれまでの歩みを振り返ります。</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="累積GPA" value={formatGpa(cumulativeGpa(g.records))} sub={`${g.records.length}科目の成績`} />
        <Tile label="修得単位" value={`${earnedCredits(g.records)}`} sub={`卒業要件 ${BALANCE.credits.graduation}単位`} />
        <Tile label="アルバイト収入" value={compactYen(g.totalEarned)} sub={`シフト ${g.counters.job ?? 0}回`} />
        <Tile label="経過した週" value={`${g.counters.weeks ?? 0}`} sub={`実績 ${g.achievements.length}個`} />
      </div>

      <div className="grid gap-4 2xl:grid-cols-2">
        <Panel title="GPAの推移">
          {gpaSeries.length > 0 ? <GpaChart data={gpaSeries} /> : <p className="py-10 text-center text-[13px] text-ink-3">最初の学期末試験のあとに表示されます</p>}
        </Panel>
        <Panel title="成長の軌跡">
          <GrowthChart history={history} />
          <details className="mt-3 text-[12px]">
            <summary className="cursor-pointer font-bold text-ink-2">数値で見る</summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left">
                <thead className="text-ink-3">
                  <tr>
                    <th className="py-1 font-bold">時期</th>
                    {GROWTH_KEYS.map((k) => (
                      <th key={k} className="py-1 font-bold">
                        {STAT_META[k].label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-num">
                  {termEnds.map((h) => (
                    <tr key={h.t} className="border-t border-line">
                      <td className="py-1 font-sans">{tLabel(h.t)}</td>
                      {GROWTH_KEYS.map((k) => (
                        <td key={k} className="py-1">
                          {h[k as keyof typeof h] as number}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>
      </div>

      <Panel title="所持金の推移">
        <MoneyChart history={history} />
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="幸福度">
          <SingleTrend history={history} dataKey="happiness" label="幸福度" color="var(--stat-happiness)" />
        </Panel>
        <Panel title="ストレス">
          <SingleTrend history={history} dataKey="stress" label="ストレス" color="var(--stat-stress)" />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title="現在のステータス">
          <StatRadar stats={g.stats} />
        </Panel>
        <Panel title="大学生活の記録">
          <div className="max-h-[360px] overflow-y-auto pr-1 scroll-thin">
            <Timeline entries={[...highlights(g)].reverse()} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
