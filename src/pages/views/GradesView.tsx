import { GradeBadge } from '../../components/ui/Chip';
import { Panel } from '../../components/ui/Panel';
import { ProgressBar } from '../../components/ui/Meter';
import { BALANCE } from '../../config/balance';
import { getCourse } from '../../data/courses';
import { cumulativeGpa, earnedCredits, formatGpa, gradeDistribution, mathAptitude } from '../../game/grades';
import { termIndex, termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import type { CourseRecord, Grade } from '../../types/game';

const GRADE_ORDER: Grade[] = ['A+', 'A', 'B', 'C', 'D', 'F', 'P'];
const GRADE_COLOR: Record<Grade, string> = {
  'A+': 'var(--ginkgo)',
  A: 'var(--ivy)',
  B: 'var(--sky)',
  C: 'var(--ink-3)',
  D: 'var(--brick-soft)',
  F: 'var(--brick)',
  P: 'var(--line-strong)',
};

export function GradesView() {
  const g = useGameState();
  const gpa = cumulativeGpa(g.records);
  const credits = earnedCredits(g.records);
  const dist = gradeDistribution(g.records);
  const total = g.records.length;

  const terms = new Map<number, CourseRecord[]>();
  for (const r of g.records) {
    const idx = termIndex(r);
    terms.set(idx, [...(terms.get(idx) ?? []), r]);
  }
  const ordered = [...terms.entries()].sort((a, b) => b[0] - a[0]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">成績</h1>

      <div className="grid gap-3 sm:grid-cols-3">
        <Panel>
          <p className="text-[11px] font-bold text-ink-3">累積GPA</p>
          <p className="font-num text-[36px] leading-tight font-bold">{formatGpa(gpa)}</p>
          <p className="text-[12px] text-ink-3">A+ 4.0　A 3.0　B 2.0　C 1.0</p>
        </Panel>
        <Panel>
          <p className="text-[11px] font-bold text-ink-3">修得単位</p>
          <p className="font-num text-[36px] leading-tight font-bold">
            {credits}
            <span className="ml-1 text-[14px] font-medium text-ink-3">/ {BALANCE.credits.graduation}</span>
          </p>
          <ProgressBar value={(credits / BALANCE.credits.graduation) * 100} color="var(--ivy)" height={6} />
        </Panel>
        <Panel>
          <p className="text-[11px] font-bold text-ink-3">数理系科目の評価</p>
          <p className="font-num text-[36px] leading-tight font-bold">{Math.round(mathAptitude(g.records))}</p>
          <p className="text-[12px] text-ink-3">院試で重視されます</p>
        </Panel>
      </div>

      {total > 0 && (
        <Panel title="成績分布">
          <div className="flex h-4 w-full overflow-hidden rounded-full">
            {GRADE_ORDER.filter((gr) => dist[gr] > 0).map((gr) => (
              <span key={gr} style={{ width: `${(dist[gr] / total) * 100}%`, background: GRADE_COLOR[gr] }} title={`${gr}: ${dist[gr]}`} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
            {GRADE_ORDER.filter((gr) => dist[gr] > 0).map((gr) => (
              <span key={gr} className="flex items-center gap-1.5">
                <GradeBadge grade={gr} size="sm" />
                <span className="font-num">{dist[gr]}</span>
              </span>
            ))}
          </div>
        </Panel>
      )}

      {ordered.length === 0 ? (
        <Panel>
          <p className="text-[14px] text-ink-2">まだ成績はありません。学期末の試験で最初の成績がつきます。</p>
        </Panel>
      ) : (
        ordered.map(([idx, recs]) => {
          const termGpa = cumulativeGpa(recs);
          const earned = earnedCredits(recs);
          return (
            <Panel
              key={idx}
              title={termName(recs[0])}
              action={
                <span className="text-[12px] text-ink-3">
                  GPA <span className="font-num font-bold text-ink">{formatGpa(termGpa)}</span>　{earned}単位
                </span>
              }
            >
              <ul className="divide-y divide-line">
                {recs.map((r, i) => {
                  const c = getCourse(r.courseId);
                  return (
                    <li key={`${r.courseId}-${i}`} className="flex items-center gap-3 py-2.5">
                      <GradeBadge grade={r.grade} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold">
                          {c.name}
                          {r.retake && <span className="ml-2 text-[11px] font-medium text-ink-3">再履修</span>}
                        </p>
                        <p className="text-[11px] text-ink-3">
                          {r.credits}単位　{r.score}点　出席 {Math.round(r.attendanceRate * 100)}%
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          );
        })
      )}
    </div>
  );
}
