import type { CareerPathDef, Certification, Company } from '../types/content';
import type { CompanyTier } from '../types/game';

export const CAREER_PATHS: CareerPathDef[] = [
  {
    id: 'job',
    name: '民間企業に就職',
    description: '3年秋から説明会とES、4年春に本選考。インターン経験と準備量がものを言う。',
    icon: 'Briefcase',
    focus: ['就活準備', 'キャリア力', 'インターン', 'GPA'],
  },
  {
    id: 'grad',
    name: '大学院に進学',
    description: '4年夏の院試が勝負。GPAと数理系科目の成績、研究経験が評価される。',
    icon: 'GraduationCap',
    focus: ['院試対策', 'GPA', '数理科目の成績', '研究経験'],
  },
  {
    id: 'gradAbroad',
    name: '海外大学院に進学',
    description: '最難関。TOEFLとGPA、研究経験、推薦状。4年秋に出願して冬に結果が出る。',
    icon: 'Earth',
    focus: ['英語力', 'GPA', '研究経験', '留学準備'],
  },
  {
    id: 'civil',
    name: '公務員を目指す',
    description: '4年春に一次試験、夏に面接。学力と試験対策の積み上げ勝負。',
    icon: 'Landmark',
    focus: ['公務員試験対策', '学力', '評判'],
  },
  {
    id: 'startup',
    name: '起業する',
    description: '4年秋のピッチコンテストで資金を得られるか。スキルと仲間、行動量が鍵。',
    icon: 'Rocket',
    focus: ['起業準備', 'スキル', '友人関係', 'キャリア力'],
  },
];

export const COMPANY_TIER_LABEL: Record<CompanyTier, string> = {
  popular: '人気企業',
  major: '大手企業',
  solid: '優良企業',
  startup: 'スタートアップ',
};

export const COMPANIES: Company[] = [
  {
    id: 'shichiyo',
    name: '七洋商事',
    industry: '総合商社',
    tier: 'popular',
    threshold: 87,
    weights: { social: 0.2, english: 0.2, career: 0.2, jobHunt: 0.25, gpa: 0.15 },
    description: '就職人気ランキング常連。体力と語学、人間力をすべて求められる。',
  },
  {
    id: 'lumen',
    name: 'ルーメン・コンサルティング',
    industry: '外資系コンサル',
    tier: 'popular',
    threshold: 88,
    weights: { gpa: 0.25, career: 0.2, english: 0.15, skill: 0.1, jobHunt: 0.2, intern: 0.1 },
    description: 'ケース面接で地頭を試される。インターン経由の内定が多い。',
  },
  {
    id: 'cloudnest',
    name: 'クラウドネスト',
    industry: 'メガベンチャー',
    tier: 'popular',
    threshold: 86,
    weights: { skill: 0.35, career: 0.2, intern: 0.2, jobHunt: 0.15, gpa: 0.1 },
    description: '若手に裁量を与える急成長IT企業。技術力と実務経験を重視。',
  },
  {
    id: 'soukai',
    name: '蒼海フィナンシャル',
    industry: 'メガバンク',
    tier: 'major',
    threshold: 71,
    weights: { gpa: 0.2, social: 0.2, career: 0.2, jobHunt: 0.3, reputation: 0.1 },
    description: '安定と待遇。誠実さとコミュニケーション力を見られる。',
  },
  {
    id: 'hokushin',
    name: '北辰電機',
    industry: '大手メーカー',
    tier: 'major',
    threshold: 71,
    weights: { gpa: 0.2, skill: 0.15, career: 0.2, jobHunt: 0.3, reputation: 0.15 },
    description: '世界シェアを持つ電機メーカー。真面目さと専門性が評価される。',
  },
  {
    id: 'nexus',
    name: 'ネクサス通信',
    industry: '大手IT・通信',
    tier: 'major',
    threshold: 72,
    weights: { skill: 0.25, gpa: 0.15, career: 0.2, jobHunt: 0.3, english: 0.1 },
    description: '国内最大級の通信インフラ。技術職も総合職も人気。',
  },
  {
    id: 'tsubame',
    name: 'つばめ鉄道',
    industry: 'インフラ',
    tier: 'major',
    threshold: 70,
    weights: { gpa: 0.2, reputation: 0.2, career: 0.2, jobHunt: 0.3, social: 0.1 },
    description: '地域の暮らしを支える鉄道会社。誠実さと協調性を重視。',
  },
  {
    id: 'chuo',
    name: '中央精機',
    industry: 'BtoBメーカー',
    tier: 'solid',
    threshold: 55,
    weights: { jobHunt: 0.4, gpa: 0.2, career: 0.2, reputation: 0.2 },
    description: '知る人ぞ知る高シェア部品メーカー。離職率が低い。',
  },
  {
    id: 'himawari',
    name: 'ひまわり食品',
    industry: '食品',
    tier: 'solid',
    threshold: 53,
    weights: { jobHunt: 0.4, social: 0.3, career: 0.3 },
    description: '誰もが知るお菓子のメーカー。人柄重視の面接。',
  },
  {
    id: 'midori',
    name: 'みどり信用金庫',
    industry: '地域金融',
    tier: 'solid',
    threshold: 50,
    weights: { jobHunt: 0.4, gpa: 0.3, reputation: 0.3 },
    description: '地元密着の金融機関。転勤が少なく働きやすい。',
  },
  {
    id: 'nova',
    name: 'Nova Labs',
    industry: 'AIスタートアップ',
    tier: 'startup',
    threshold: 62,
    weights: { skill: 0.5, intern: 0.2, career: 0.2, jobHunt: 0.1 },
    description: 'シリーズBの生成AI企業。スキルさえあれば学年は問わない。',
  },
  {
    id: 'tsumugi',
    name: 'ツムギ',
    industry: 'HRテック',
    tier: 'startup',
    threshold: 57,
    weights: { skill: 0.3, social: 0.3, career: 0.3, jobHunt: 0.1 },
    description: '社員40人の成長企業。カルチャーフィットを何より大事にする。',
  },
];

export function getCompany(id: string): Company | undefined {
  return COMPANIES.find((c) => c.id === id);
}

export const CERTIFICATIONS: Certification[] = [
  { id: 'itpass', name: 'ITパスポート', threshold: 35, difficulty: 30, stat: 'skill', reward: { skill: 3, career: 2 } },
  { id: 'fp', name: 'FP技能士2級', threshold: 55, difficulty: 45, stat: 'academic', reward: { career: 3, skill: 2 } },
  { id: 'boki', name: '日商簿記2級', threshold: 70, difficulty: 55, stat: 'academic', reward: { career: 4, skill: 3 } },
  { id: 'stat2', name: '統計検定2級', threshold: 70, difficulty: 55, stat: 'academic', reward: { skill: 3, academic: 2 } },
  { id: 'fe', name: '基本情報技術者', threshold: 85, difficulty: 62, stat: 'skill', reward: { skill: 6, career: 3 } },
];
