import { motion } from 'motion/react';
import { Check, Lock, Plus, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { courseColor, slotLabel } from '../../components/game/courseStyle';
import { TimetableGrid } from '../../components/game/TimetableGrid';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Segmented } from '../../components/ui/Controls';
import { Dots } from '../../components/ui/Meter';
import { BALANCE } from '../../config/balance';
import { getCourse } from '../../data/courses';
import { checkRegistration, conflictsWith, isRequired, lockedCourseIds, offeredCourses, remainingCredits, totalCredits } from '../../game/courses';
import { hasFailed } from '../../game/grades';
import { termName } from '../../game/time';
import { useGameState } from '../../hooks/useGameState';
import { useGame } from '../../stores/gameStore';
import type { CourseDef } from '../../types/content';
import type { GameState } from '../../types/game';
import { cn, percent } from '../../utils/format';
import { playSound } from '../../utils/sound';

type Filter = 'all' | 'required' | 'major' | 'general' | 'english';
type Sort = 'slot' | 'easy' | 'rating';

function category(c: CourseDef, g: GameState): Filter {
  if (isRequired(c, g)) return 'required';
  if (c.tags.includes('english')) return 'english';
  if (c.departments !== 'all') return 'major';
  return 'general';
}

function CourseCard({
  c,
  g,
  selected,
  locked,
  conflicts,
  onToggle,
  onHover,
}: {
  c: CourseDef;
  g: GameState;
  selected: boolean;
  locked: boolean;
  conflicts: string[];
  onToggle: () => void;
  onHover: (id: string | null) => void;
}) {
  const blocked = !selected && conflicts.length > 0;
  const retake = hasFailed(g.records, c.id);
  const prereqMissing = c.prereq && !g.records.some((r) => r.courseId === c.prereq && ['A+', 'A', 'B', 'C'].includes(r.grade));
  return (
    <motion.li layout onMouseEnter={() => onHover(c.id)} onMouseLeave={() => onHover(null)}>
      <div
        className={cn(
          'relative flex gap-3 overflow-hidden rounded-card border bg-surface p-3.5 transition-colors sm:p-4',
          selected ? 'border-ink/60' : 'border-line',
          blocked && 'bg-surface-2',
        )}
      >
        <span className="absolute inset-y-0 left-0 w-1" style={{ background: courseColor(c) }} />
        <div className="min-w-0 flex-1 pl-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-[15px] font-bold">{c.name}</h3>
            {isRequired(c, g) && <Chip tone="ink">必修</Chip>}
            {retake && <Chip tone="brick">再履修</Chip>}
            {!c.attendanceRequired && <Chip tone="sky">出席なし</Chip>}
            {prereqMissing && <Chip tone="ginkgo">前提科目 未修得</Chip>}
          </div>
          <p className="mt-0.5 text-[12px] text-ink-3">
            <span className="font-bold text-ink-2">{slotLabel(c)}</span>　{c.credits}単位　{c.professor}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-3">
            <span className="flex items-center gap-1.5">
              難易度 <Dots value={c.difficulty} color="var(--stat-stress)" />
            </span>
            <span className="flex items-center gap-1">
              教員評価
              <span className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={11} className={i < c.rating ? 'fill-ginkgo text-ginkgo' : 'text-line-strong'} />
                ))}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              課題量 <Dots value={c.workload} max={3} color="var(--stat-academic)" />
            </span>
          </div>
          <div className="mt-2 flex h-1.5 w-full max-w-[260px] overflow-hidden rounded-full" title="評価の内訳">
            <span style={{ width: percent(c.evaluation.attendance), background: 'var(--stat-stamina)' }} />
            <span style={{ width: percent(c.evaluation.assignments), background: 'var(--stat-academic)' }} />
            <span style={{ width: percent(c.evaluation.exam), background: 'var(--stat-skill)' }} />
          </div>
          <p className="mt-1 text-[11px] text-ink-3">
            出席 {percent(c.evaluation.attendance)}　課題 {percent(c.evaluation.assignments)}　試験 {percent(c.evaluation.exam)}
          </p>
          <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-ink-2">{c.description}</p>
          {blocked && <p className="mt-1.5 text-[12px] font-bold text-brick">{conflicts.map((id) => getCourse(id).name).join('、')}と時間が重なっています</p>}
        </div>
        <div className="shrink-0">
          {locked ? (
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-surface-3 text-ink-3" title="必修科目は自動で登録されます">
              <Lock size={16} />
            </span>
          ) : (
            <button
              onClick={onToggle}
              disabled={blocked}
              aria-pressed={selected}
              aria-label={selected ? `${c.name}の履修を取り消す` : `${c.name}を履修する`}
              className={cn(
                'grid h-9 w-9 place-items-center rounded-[10px] border transition-colors disabled:opacity-30',
                selected ? 'border-ink bg-ink text-surface' : 'border-line-strong text-ink-2 hover:border-ink hover:text-ink',
              )}
            >
              {selected ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}
            </button>
          )}
        </div>
      </div>
    </motion.li>
  );
}

export function RegistrationView() {
  const g = useGameState();
  const confirm = useGame((s) => s.confirmRegistration);
  const offered = useMemo(() => offeredCourses(g), [g]);
  const locked = useMemo(() => lockedCourseIds(g, offered), [g, offered]);
  const [selected, setSelected] = useState<string[]>(locked);
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('slot');
  const [hover, setHover] = useState<string | null>(null);
  const abroad = g.flags.abroadNow === true;

  const check = checkRegistration(g, selected);
  const credits = totalCredits(selected);
  const slots = selected.reduce((n, id) => n + getCourse(id).slots.length, 0);
  const freeAp = Math.max(BALANCE.ap.minFree, BALANCE.ap.weeklyBudget - slots * BALANCE.ap.classCostPerSlot);
  const remaining = remainingCredits(g);

  const list = offered
    .filter((c) => filter === 'all' || category(c, g) === filter)
    .sort((a, b) => {
      const req = Number(isRequired(b, g)) - Number(isRequired(a, g));
      if (req !== 0) return req;
      if (sort === 'easy') return a.difficulty - b.difficulty;
      if (sort === 'rating') return b.rating - a.rating;
      return a.slots[0].localeCompare(b.slots[0]);
    });

  const counts = (f: Filter) => offered.filter((c) => f === 'all' || category(c, g) === f).length;
  const toggle = (id: string) => {
    if (locked.includes(id)) return;
    setSelected((s) => {
      const on = s.includes(id);
      playSound(on ? 'deselect' : 'select');
      return on ? s.filter((x) => x !== id) : [...s, id];
    });
  };

  const previewId = hover && !selected.includes(hover) ? hover : null;
  const entries = [
    ...selected.map((id) => ({ courseId: id, state: locked.includes(id) ? ('locked' as const) : ('normal' as const) })),
    ...(previewId ? [{ courseId: previewId, state: 'preview' as const }] : []),
  ];

  const capRatio = Math.min(1, credits / BALANCE.credits.cap);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <p className="text-[12px] font-bold text-ink-3">{termName(g.time)}</p>
        <h1 className="text-2xl font-bold">{abroad ? '留学先の履修登録' : '履修登録'}</h1>
        <p className="max-w-[60ch] text-[13px] text-ink-2">
          {abroad
            ? '提携校の科目は自動で登録されています。修得した単位は帰国後に認定されます（GPAには含まれません）。'
            : `卒業まであと${remaining}単位。授業を詰め込むほど、毎週の自由時間は減っていきます。`}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
        <section className="flex flex-col gap-3">
          {!abroad && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented<Filter>
                size="sm"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'すべて', count: counts('all') },
                  { value: 'required', label: '必修', count: counts('required') },
                  { value: 'major', label: '専門', count: counts('major') },
                  { value: 'general', label: '教養', count: counts('general') },
                  { value: 'english', label: '語学', count: counts('english') },
                ]}
              />
              <Segmented<Sort>
                size="sm"
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'slot', label: '曜日順' },
                  { value: 'easy', label: '易しい順' },
                  { value: 'rating', label: '評価順' },
                ]}
              />
            </div>
          )}
          <ul className="flex flex-col gap-2">
            {list.map((c) => (
              <CourseCard
                key={c.id}
                c={c}
                g={g}
                selected={selected.includes(c.id)}
                locked={locked.includes(c.id)}
                conflicts={conflictsWith(c.id, selected)}
                onToggle={() => toggle(c.id)}
                onHover={setHover}
              />
            ))}
            {list.length === 0 && <li className="rounded-card border border-dashed border-line p-6 text-center text-[13px] text-ink-3">この条件に合う科目はありません</li>}
          </ul>
        </section>

        <aside className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-4 sm:p-5 lg:sticky lg:top-20">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold text-ink-3">履修単位</p>
              <p className="font-num text-[32px] leading-none font-bold">
                {credits}
                <span className="ml-1 text-[13px] font-medium text-ink-3">/ {BALANCE.credits.cap}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold text-ink-3">毎週の自由時間</p>
              <p className="font-num text-[22px] leading-none font-bold">
                {freeAp}
                <span className="ml-0.5 text-[12px] font-medium text-ink-3">AP</span>
              </p>
            </div>
          </div>
          <div className="relative h-2.5 overflow-hidden rounded-full bg-surface-3" aria-hidden>
            <span
              className="absolute inset-y-0 bg-ivy-soft"
              style={{ left: `${(BALANCE.credits.recommendedMin / BALANCE.credits.cap) * 100}%`, width: `${((22 - BALANCE.credits.recommendedMin) / BALANCE.credits.cap) * 100}%` }}
            />
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: credits > BALANCE.credits.cap ? 'var(--brick)' : 'var(--ink)' }}
              animate={{ width: `${capRatio * 100}%` }}
            />
          </div>
          <p className="-mt-2 text-[11px] text-ink-3">緑の帯が目安（{BALANCE.credits.recommendedMin}〜22単位）</p>

          <div className="hidden sm:block">
            <TimetableGrid entries={entries} onSelect={(id) => toggle(id)} selectHint="クリックで履修を取り消し" />
          </div>

          {(check.errors.length > 0 || check.warnings.length > 0) && (
            <ul className="flex flex-col gap-1.5">
              {check.errors.map((e) => (
                <li key={e} className="rounded-[10px] bg-brick-soft px-3 py-2 text-[12px] font-bold text-brick">
                  {e}
                </li>
              ))}
              {check.warnings.map((w) => (
                <li key={w} className="rounded-[10px] bg-ginkgo-soft px-3 py-2 text-[12px] font-bold text-[color:var(--ginkgo-ink)] dark:text-ginkgo">
                  {w}
                </li>
              ))}
            </ul>
          )}

          <Button variant="primary" size="lg" block disabled={!check.ok} onClick={() => confirm(selected)}>
            {selected.length}科目で履修を確定する
          </Button>
        </aside>
      </div>

      <div className="sticky bottom-[calc(56px+env(safe-area-inset-bottom))] z-20 -mx-3 flex items-center gap-3 border-t border-line bg-paper/92 px-3 py-3 backdrop-blur-md sm:-mx-5 sm:px-5 md:bottom-0 lg:hidden">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-num text-[18px] font-bold">
            {credits}
            <span className="ml-0.5 text-[11px] font-medium text-ink-3">/ {BALANCE.credits.cap}単位</span>
          </p>
          <p className={cn('truncate text-[11px]', check.ok ? 'text-ink-3' : 'font-bold text-brick')}>
            {check.ok ? `自由時間 ${freeAp}AP` : check.errors[0]}
          </p>
        </div>
        <Button variant="primary" size="lg" disabled={!check.ok} onClick={() => confirm(selected)}>
          履修を確定
        </Button>
      </div>
    </div>
  );
}
