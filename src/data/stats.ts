import type { ProgressKey, StatKey } from '../types/game';
import type { IconName } from '../types/icon';

export interface StatMeta {
  label: string;
  icon: IconName;
  /** CSS custom property holding the stat colour. */
  color: string;
  /** Higher is worse (stress). */
  invert?: boolean;
  description: string;
}

export const STAT_META: Record<StatKey, StatMeta> = {
  academic: {
    label: '学力',
    icon: 'Brain',
    color: 'var(--stat-academic)',
    description: '授業の理解の速さと試験の地力。自習や図書館で伸びる。',
  },
  stamina: {
    label: '体力',
    icon: 'Battery',
    color: 'var(--stat-stamina)',
    description: '行動の原資。低いと効率が落ち、体調を崩しやすくなる。',
  },
  stress: {
    label: 'ストレス',
    icon: 'Flame',
    color: 'var(--stat-stress)',
    invert: true,
    description: '溜まりすぎると幸福度が下がり、燃え尽きの危険がある。',
  },
  happiness: {
    label: '幸福度',
    icon: 'Smile',
    color: 'var(--stat-happiness)',
    description: '大学生活の満足度。友人、余裕、思い出で上がる。',
  },
  money: {
    label: '所持金',
    icon: 'Wallet',
    color: 'var(--stat-money)',
    description: '生活費で毎週減っていく。マイナスになると生活が苦しくなる。',
  },
  social: {
    label: '友人関係',
    icon: 'Users',
    color: 'var(--stat-social)',
    description: '友人とのつながり。放っておくと少しずつ薄れる。',
  },
  career: {
    label: 'キャリア力',
    icon: 'Briefcase',
    color: 'var(--stat-career)',
    description: '社会で通用する経験値。インターンや就活で伸びる。',
  },
  english: {
    label: '英語力',
    icon: 'Languages',
    color: 'var(--stat-english)',
    description: 'TOEIC・TOEFLのスコアに直結する。留学や外資系の条件。',
  },
  skill: {
    label: 'スキル',
    icon: 'Code',
    color: 'var(--stat-skill)',
    description: 'プログラミングや資格など、手に職となる専門スキル。',
  },
  reputation: {
    label: '評判',
    icon: 'Star',
    color: 'var(--stat-reputation)',
    description: '教員や学生からの評価。推薦や研究の誘いにつながる。',
  },
};

export const PROGRESS_META: Record<ProgressKey, { label: string; icon: IconName }> = {
  research: { label: '研究経験', icon: 'Microscope' },
  jobHunt: { label: '就活準備', icon: 'Briefcase' },
  gradPrep: { label: '院試対策', icon: 'GraduationCap' },
  civilPrep: { label: '公務員試験対策', icon: 'Landmark' },
  startupPrep: { label: '起業準備', icon: 'Rocket' },
  abroadPrep: { label: '留学準備', icon: 'Plane' },
  certProgress: { label: '資格勉強', icon: 'BadgeCheck' },
  affection: { label: '親密度', icon: 'Heart' },
  thesis: { label: '卒論の進捗', icon: 'ScrollText' },
};

/** Stats shown as bars in the status panel, in display order. */
export const PANEL_STATS: StatKey[] = [
  'academic',
  'stamina',
  'stress',
  'happiness',
  'social',
  'career',
  'english',
  'skill',
  'reputation',
];
