import type { AvatarDef, Department, Personality } from '../types/content';
import type { DepartmentId } from '../types/game';

export const UNIVERSITY = {
  name: '翠嶺大学',
  nameEn: 'Suirei University',
};

export const DEPARTMENTS: Department[] = [
  {
    id: 'econ',
    name: '経済学部',
    nameEn: 'Economics',
    description: 'ミクロ・マクロ・計量の3本柱。数学から逃げなければ、就活でも院進でも強い。',
    startStats: { academic: 4, career: 4 },
    mods: { career: 1.05 },
    perks: ['キャリア力の伸び +5%', '計量経済学で院試に強くなる'],
    color: 'var(--dept-econ)',
  },
  {
    id: 'info',
    name: '情報理工学部',
    nameEn: 'Informatics',
    description: 'プログラミングと数学漬けの4年間。課題は重いが、スキルは確実に身につく。',
    startStats: { skill: 10 },
    mods: { skill: 1.1 },
    perks: ['スキルの伸び +10%', 'スタートアップ・起業と相性が良い'],
    color: 'var(--dept-info)',
  },
  {
    id: 'law',
    name: '法学部',
    nameEn: 'Law',
    description: '条文と判例に向き合う学部。公務員試験や大手企業の法務に強い。',
    startStats: { academic: 3, reputation: 5 },
    mods: { study: 1.03 },
    perks: ['公務員試験の評価 +15%', '評判の初期値が高い'],
    color: 'var(--dept-law)',
  },
  {
    id: 'intl',
    name: '国際教養学部',
    nameEn: 'Global Studies',
    description: '授業の半分が英語。留学が前提のカリキュラムで、世界に出たい人向け。',
    startStats: { english: 12 },
    mods: { english: 1.1 },
    perks: ['英語力の伸び +10%', '交換留学の選考で有利'],
    color: 'var(--dept-intl)',
  },
];

export const PERSONALITIES: Personality[] = [
  {
    id: 'diligent',
    name: '努力家',
    description: 'コツコツ積み上げるのが得意。ただし遊びで気が晴れにくい。',
    mods: { study: 1.15, fun: 0.88 },
    stressMult: 1,
    staminaMult: 1,
    eventRate: 0,
    startStats: { academic: 3 },
    perks: ['勉強系の効果 +15%'],
    drawbacks: ['遊びによる幸福度・ストレス解消 −12%'],
    icon: 'NotebookPen',
  },
  {
    id: 'sociable',
    name: '社交的',
    description: '人の輪の中心にいるタイプ。机に向かうのは少し苦手。',
    mods: { social: 1.2, fun: 1.05, study: 0.9 },
    stressMult: 1,
    staminaMult: 1,
    eventRate: 0.04,
    startStats: { social: 8 },
    perks: ['友人関係の伸び +20%', '交流イベントが少し増える'],
    drawbacks: ['勉強系の効果 −10%'],
    icon: 'MessageCircle',
  },
  {
    id: 'easygoing',
    name: 'マイペース',
    description: 'プレッシャーに強く、自分のリズムを崩さない。焦りがない分、就活は出遅れがち。',
    mods: { rest: 1.15, career: 0.9 },
    stressMult: 0.8,
    staminaMult: 1,
    eventRate: 0,
    startStats: { stress: -8 },
    perks: ['ストレスの溜まり方 −20%', '休息の効果 +15%'],
    drawbacks: ['キャリア系の効果 −10%'],
    icon: 'Coffee',
  },
  {
    id: 'ambitious',
    name: '野心家',
    description: '上を目指すエネルギーの塊。その分、自分を追い込みやすい。',
    mods: { career: 1.15, skill: 1.08 },
    stressMult: 1.15,
    staminaMult: 1,
    eventRate: 0,
    startStats: { career: 6 },
    perks: ['キャリア系の効果 +15%', 'スキルの伸び +8%'],
    drawbacks: ['ストレスの溜まり方 +15%'],
    icon: 'Target',
  },
  {
    id: 'curious',
    name: '好奇心旺盛',
    description: '何にでも首を突っ込む。新しい出会いは多いが、体力の消耗も激しい。',
    mods: { english: 1.1, research: 1.12, skill: 1.04 },
    stressMult: 1,
    staminaMult: 1.12,
    eventRate: 0.1,
    startStats: { english: 3 },
    perks: ['英語・研究の効果 +10%', 'イベントの発生率が上がる'],
    drawbacks: ['体力の消耗 +12%'],
    icon: 'Telescope',
  },
];

export const AVATARS: AvatarDef[] = [
  { id: 'a1', hair: 'short', hairColor: '#2A2421', skin: '#F2D3B8', bg: '#CFE0D6', accent: '#2F7A5B' },
  { id: 'a2', hair: 'long', hairColor: '#3B2A22', skin: '#F4D9C4', bg: '#E5D8EA', accent: '#7A5AA6' },
  { id: 'a3', hair: 'bob', hairColor: '#1F1B1A', skin: '#EBC8A8', bg: '#D6E3F0', accent: '#3A6EA5' },
  { id: 'a4', hair: 'curly', hairColor: '#4A3426', skin: '#C99A76', bg: '#F1E3C8', accent: '#C08A1E' },
  { id: 'a5', hair: 'tied', hairColor: '#5A3B2B', skin: '#F6DCC7', bg: '#F3D9D2', accent: '#C0533A' },
  { id: 'a6', hair: 'cap', hairColor: '#2A2421', skin: '#E2B793', bg: '#D3E5E5', accent: '#2F7F86' },
  { id: 'a7', hair: 'buzz', hairColor: '#1C1A19', skin: '#B8835F', bg: '#E0E4D0', accent: '#5E7A2E' },
  { id: 'a8', hair: 'wavy', hairColor: '#8A6A4A', skin: '#F3D5BD', bg: '#E4DDF0', accent: '#5866A8' },
];

export const DEFAULT_NAMES = ['水瀬 陽', '桜井 葵', '橘 遥', '神谷 湊', '一ノ瀬 楓', '高槻 律', '早瀬 光', '朝倉 結'];

export function getDepartment(id: DepartmentId): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0];
}

export function getPersonality(id: string): Personality {
  return PERSONALITIES.find((p) => p.id === id) ?? PERSONALITIES[0];
}

export function getAvatar(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
