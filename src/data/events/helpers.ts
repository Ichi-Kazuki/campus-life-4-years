import type { GameState } from '../../types/game';
import { cumulativeGpa } from '../../game/grades';
import { termIndex } from '../../game/time';

export const notAbroad = (s: GameState) => s.flags.abroadNow !== true;
export const hasCircle = (s: GameState) => typeof s.flags.circle === 'string';
export const gpa = (s: GameState) => cumulativeGpa(s.records) ?? 0;
export const examSeason = (s: GameState) => s.time.week >= 7;
export const taskCount = (s: GameState) => s.tasks.length;
export const certCount = (s: GameState) => Object.keys(s.flags).filter((k) => k.startsWith('cert_')).length;
export const currentTermIndex = (s: GameState) => termIndex(s.time);

/** Gender-neutral names for the romance storyline. */
export const PARTNER_NAMES = ['ハルカ', 'ユウキ', 'アオイ', 'ミナト', 'ヒカル', 'マコト', 'ナツキ', 'カオル'];

export const CIRCLE_LABEL: Record<string, string> = {
  tennis: 'テニスサークル',
  band: '軽音楽部',
  study: '学術系サークル',
  volunteer: '国際ボランティア団体',
};
