import type { GoalDef } from '../types/content';
import type { GameState, StatKey } from '../types/game';
import { yen } from '../utils/format';

/** A goal of raising one stat by `target` during the term. */
function statGoal(o: {
  id: string;
  stat: StatKey;
  target: number;
  title: string;
  description: string;
  icon: GoalDef['icon'];
  when?: GoalDef['when'];
  reward: GoalDef['reward'];
  rewardText: string;
}): GoalDef {
  const isMoney = o.stat === 'money';
  const fmt = (n: number) => (isMoney ? yen(Math.round(n)) : `+${Math.max(0, Math.round(n))}`);
  return {
    id: o.id,
    title: o.title,
    description: o.description,
    icon: o.icon,
    when: o.when,
    baseline: (s) => ({ v: s.stats[o.stat] }),
    progress: (s, base) => {
      const current = s.stats[o.stat] - (base.v ?? 0);
      return { current, target: o.target, label: `${fmt(current)} / ${fmt(o.target)}` };
    },
    achieved: (s, base) => s.stats[o.stat] - (base.v ?? 0) >= o.target,
    reward: o.reward,
    rewardText: o.rewardText,
  };
}

const missedThisTerm = (s: GameState) => s.active.reduce((n, a) => n + a.tasksMissed, 0);
const notAbroad = (s: GameState) => s.flags.abroadNow !== true;

/**
 * Term goals. Three are offered at the start of each term and the player picks one.
 * Targets sit around the 75th percentile of a term's growth for a player who doesn't focus on it,
 * so a goal is reachable when chosen deliberately and planned for.
 */
export const GOALS: GoalDef[] = [
  {
    id: 'goal_gpa3',
    title: '学期GPA 3.0以上',
    description: '今学期は成績で結果を出す。課題も試験も手を抜かない。',
    icon: 'GraduationCap',
    when: notAbroad,
    baseline: () => ({}),
    progress: (s) => {
      const avg = s.active.length ? s.active.reduce((n, a) => n + a.understanding, 0) / s.active.length : 0;
      return { current: avg, target: 75, label: `授業の理解 平均${Math.round(avg)}（目安75）` };
    },
    achieved: (_s, _b, t) => t.gpa !== null && t.gpa >= 3.0,
    reward: { stats: { reputation: 5, happiness: 5, academic: 2 } },
    rewardText: '評判と学力が上がった',
  },
  {
    id: 'goal_full_credit',
    title: '全科目の単位を取る',
    description: '履修した授業は一つも落とさない。地味だが、4年後の自分が助かる。',
    icon: 'BadgeCheck',
    baseline: () => ({}),
    progress: (s) => {
      const weak = s.active.filter((a) => a.understanding < 50).length;
      return { current: s.active.length - weak, target: s.active.length, label: weak > 0 ? `理解が不安な科目 ${weak}つ` : '今のところ順調' };
    },
    achieved: (_s, _b, t) => t.allPassed,
    reward: { stats: { stress: -10, happiness: 4 } },
    rewardText: '気持ちに余裕ができた',
  },
  {
    id: 'goal_no_missed_tasks',
    title: '課題を1件も落とさない',
    description: 'どんなに忙しくても締切は守る。その積み重ねが信頼になる。',
    icon: 'NotebookPen',
    when: notAbroad,
    baseline: () => ({}),
    progress: (s) => {
      const missed = missedThisTerm(s);
      return { current: missed === 0 ? 1 : 0, target: 1, label: missed === 0 ? 'まだ1件も落としていない' : `${missed}件落とした` };
    },
    achieved: (_s, _b, t) => t.missed === 0,
    reward: { stats: { reputation: 5, academic: 2 } },
    rewardText: '先生たちの評価が上がった',
  },
  statGoal({
    id: 'goal_english',
    stat: 'english',
    target: 6,
    title: '英語力を伸ばす',
    description: '単語、リスニング、英会話。今学期で英語力を+6上げる。',
    icon: 'Languages',
    when: (s) => s.stats.english < 85,
    reward: { stats: { english: 3, career: 2 }, progress: { abroadPrep: 5 } },
    rewardText: '自信がつき、英語力がさらに伸びた',
  }),
  statGoal({
    id: 'goal_friends',
    stat: 'social',
    target: 8,
    title: '仲間を増やす',
    description: 'サークル、飲み会、授業のグループ。人とのつながりを+8広げる。',
    icon: 'Users',
    when: (s) => s.stats.social < 85,
    reward: { stats: { happiness: 6, stress: -6 } },
    rewardText: '毎日が少し楽しくなった',
  }),
  statGoal({
    id: 'goal_skill',
    stat: 'skill',
    target: 7,
    title: 'スキルを磨く',
    description: 'プログラミングや資格勉強で、手に職をつける。スキルを+7上げる。',
    icon: 'Code',
    when: (s) => s.stats.skill < 85,
    reward: { stats: { career: 4, reputation: 2 } },
    rewardText: '身につけたスキルが評価され、キャリア力が上がった',
  }),
  statGoal({
    id: 'goal_career',
    stat: 'career',
    target: 8,
    title: '将来に向けて動く',
    description: 'インターン、OB訪問、説明会。キャリア力を+8上げる。',
    icon: 'Briefcase',
    when: (s) => s.time.year >= 2 && s.stats.career < 85,
    reward: { stats: { reputation: 4 }, progress: { jobHunt: 8 } },
    rewardText: '動き続けた経験が自信になった',
  }),
  statGoal({
    id: 'goal_money',
    stat: 'money',
    target: 50000,
    title: '5万円貯める',
    description: '使うより稼ぐ。学期末までに所持金を5万円増やす。',
    icon: 'PiggyBank',
    reward: { stats: { happiness: 5, stress: -5 } },
    rewardText: '通帳を見るたびに安心できる',
  }),
  {
    id: 'goal_balance',
    title: '心と体を整える',
    description: '無理をしない学期にする。学期末にストレス40以下、体力50以上を保つ。',
    icon: 'Leaf',
    baseline: () => ({}),
    progress: (s) => {
      const ok = s.stats.stress <= 40 && s.stats.stamina >= 50;
      return { current: ok ? 1 : 0, target: 1, label: `ストレス${Math.round(s.stats.stress)}・体力${Math.round(s.stats.stamina)}` };
    },
    achieved: (s) => s.stats.stress <= 40 && s.stats.stamina >= 50,
    reward: { stats: { happiness: 6, stamina: 10 } },
    rewardText: '心身ともに充実した学期になった',
  },
];

export const GOAL_MAP: Record<string, GoalDef> = Object.fromEntries(GOALS.map((g) => [g.id, g]));

export function getGoal(id: string | null | undefined): GoalDef | undefined {
  return id ? GOAL_MAP[id] : undefined;
}
