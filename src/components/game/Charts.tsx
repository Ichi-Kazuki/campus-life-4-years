import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import { BALANCE } from '../../config/balance';
import { STAT_META } from '../../data/stats';
import type { Snapshot, StatKey, Stats } from '../../types/game';
import { GROWTH_KEYS, tLabel } from './chartUtils';
import { compactYen } from '../../utils/format';

const W = BALANCE.time.weeksPerTerm;
const TERM_TICKS = Array.from({ length: 8 }, (_, i) => i * W);

const axisTick = { fill: 'var(--ink-3)', fontSize: 11 };

function TooltipBox({ active, payload, label, format }: TooltipContentProps & { format?: (v: number, key: string) => string }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-[10px] border border-line bg-surface px-3 py-2 text-[12px] shadow-pop">
      <p className="mb-1 font-bold text-ink-2">{typeof label === 'number' ? tLabel(label) : label}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-ink">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-ink-2">{p.name}</span>
          <span className="font-num ml-auto pl-3 font-bold">{format ? format(Number(p.value), String(p.dataKey)) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

function XTerm() {
  return (
    <XAxis
      dataKey="t"
      type="number"
      domain={[0, 8 * W]}
      ticks={TERM_TICKS}
      tickFormatter={(t: number) => tLabel(t).replace(/ .*$/, '')}
      tick={axisTick}
      axisLine={{ stroke: 'var(--line)' }}
      tickLine={false}
      interval={0}
      minTickGap={4}
    />
  );
}

export function GrowthChart({ history, height = 240 }: { history: Snapshot[]; height?: number }) {
  const last = history[history.length - 1];
  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px]" aria-label="凡例">
        {GROWTH_KEYS.map((k) => (
          <li key={k} className="flex items-center gap-1.5 text-ink-2">
            <span className="h-[3px] w-4 rounded-full" style={{ background: STAT_META[k].color }} />
            {STAT_META[k].label}
            <span className="font-num font-bold text-ink">{last ? Math.round(last[k as keyof Snapshot] as number) : '—'}</span>
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={history} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="0" vertical={false} />
          <XTerm />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip content={(p) => <TooltipBox {...p} />} cursor={{ stroke: 'var(--line-strong)' }} />
          {GROWTH_KEYS.map((k) => (
            <Line key={k} type="monotone" dataKey={k} name={STAT_META[k].label} stroke={STAT_META[k].color} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface)' }} isAnimationActive />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SingleTrend({
  history,
  dataKey,
  label,
  color,
  height = 180,
  domain = [0, 100],
}: {
  history: Snapshot[];
  dataKey: keyof Snapshot;
  label: string;
  color: string;
  height?: number;
  domain?: [number, number];
}) {
  const id = `fill-${String(dataKey)}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={history} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={0.22} />
            <stop offset="1" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XTerm />
        <YAxis domain={domain} ticks={[0, 50, 100]} tick={axisTick} axisLine={false} tickLine={false} />
        <Tooltip content={(p) => <TooltipBox {...p} />} cursor={{ stroke: 'var(--line-strong)' }} />
        <Area type="monotone" dataKey={dataKey} name={label} stroke={color} strokeWidth={2} fill={`url(#${id})`} activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface)' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function MoneyChart({ history, height = 200 }: { history: Snapshot[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={history} margin={{ top: 6, right: 8, bottom: 0, left: 8 }}>
        <defs>
          <linearGradient id="fill-money" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--stat-money)" stopOpacity={0.25} />
            <stop offset="1" stopColor="var(--stat-money)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XTerm />
        <YAxis tickFormatter={(v: number) => compactYen(v)} tick={axisTick} axisLine={false} tickLine={false} width={64} />
        <ReferenceLine y={0} stroke="var(--brick)" strokeDasharray="4 4" />
        <Tooltip content={(p) => <TooltipBox {...p} format={(v) => compactYen(v)} />} cursor={{ stroke: 'var(--line-strong)' }} />
        <Area type="monotone" dataKey="money" name="所持金" stroke="var(--stat-money)" strokeWidth={2} fill="url(#fill-money)" activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface)' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export interface TermGpaPoint {
  label: string;
  term: number | null;
  cumulative: number | null;
}

/** Term GPA as bars, cumulative GPA as a line — same 0–4 scale, one axis. */
export function GpaChart({ data, height = 220 }: { data: TermGpaPoint[]; height?: number }) {
  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-4 text-[12px] text-ink-2" aria-label="凡例">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-sky-soft ring-1 ring-sky/40" />
          学期GPA
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-[3px] w-4 rounded-full bg-ink" />
          累積GPA
        </li>
      </ul>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: 'var(--line)' }} tickLine={false} interval={0} />
          <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip
            content={(p) => <TooltipBox {...p} format={(v) => v.toFixed(2)} />}
            cursor={{ fill: 'var(--surface-3)', opacity: 0.5 }}
          />
          <Bar dataKey="term" name="学期GPA" fill="var(--sky-soft)" stroke="var(--sky)" strokeOpacity={0.4} radius={[4, 4, 0, 0]} maxBarSize={36} />
          <Line type="monotone" dataKey="cumulative" name="累積GPA" stroke="var(--ink)" strokeWidth={2} dot={{ r: 4, fill: 'var(--ink)', stroke: 'var(--surface)', strokeWidth: 2 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatRadar({ stats, height = 260 }: { stats: Stats; height?: number }) {
  const keys: StatKey[] = ['academic', 'social', 'career', 'english', 'skill', 'reputation', 'happiness'];
  const data = keys.map((k) => ({ stat: STAT_META[k].label, value: Math.round(stats[k]) }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--line)" />
        <PolarAngleAxis dataKey="stat" tick={{ fill: 'var(--ink-2)', fontSize: 11, fontWeight: 700 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar dataKey="value" name="ステータス" stroke="var(--ink)" strokeWidth={2} fill="var(--ginkgo)" fillOpacity={0.28} dot={{ r: 3, fill: 'var(--ink)' }} />
        <Tooltip content={(p) => <TooltipBox {...p} />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
