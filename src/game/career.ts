import { BALANCE } from '../config/balance';
import { COMPANIES, COMPANY_TIER_LABEL, getCompany } from '../data/careers';
import type { Company } from '../types/content';
import type { CareerPath, GameState } from '../types/game';
import type { Rng } from './rng';
import { cumulativeGpa, mathAptitude } from './grades';
import { addLog } from './history';
import { absWeek } from './time';

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

function gpaNorm(s: GameState): number {
  return ((cumulativeGpa(s.records) ?? 2) / 4) * 100;
}

function internValue(s: GameState): number {
  return Math.min(100, (s.counters.internships ?? 0) * 28 + (s.counters.intern ?? 0) * 1.6);
}

function profileBonus(s: GameState): number {
  const certs = Object.keys(s.flags).filter((k) => k.startsWith('cert_')).length;
  let bonus = Math.min(6, certs * 1.5);
  if (s.flags.circleLeader) bonus += 3;
  if (s.flags.exchangeDone) bonus += 4;
  else if (s.flags.shortAbroad) bonus += 1.5;
  if (s.flags.conference) bonus += 2;
  if (s.flags.seminar === 'hard') bonus += 2;
  return bonus;
}

/** Expected selection score for a company (no randomness). */
export function companyScore(s: GameState, c: Company): number {
  const values: Record<string, number> = {
    ...s.stats,
    gpa: gpaNorm(s),
    intern: internValue(s),
    jobHunt: s.progress.jobHunt,
    research: s.progress.research,
  };
  let total = 0;
  let weight = 0;
  for (const [key, w] of Object.entries(c.weights)) {
    total += (values[key] ?? 0) * (w ?? 0);
    weight += w ?? 0;
  }
  const interview = Math.max(-8, Math.min(6, s.career.interviewBonus));
  return total / Math.max(weight, 0.0001) + profileBonus(s) + interview;
}

export function passChance(s: GameState, c: Company): number {
  return sigmoid((companyScore(s, c) - c.threshold) / BALANCE.career.passSpread);
}

export function chanceLabel(p: number): { label: string; tone: 'good' | 'mid' | 'bad' } {
  if (p >= 0.7) return { label: '有望', tone: 'good' };
  if (p >= 0.4) return { label: '五分五分', tone: 'mid' };
  if (p >= 0.15) return { label: '厳しい', tone: 'bad' };
  return { label: '絶望的', tone: 'bad' };
}

const TIER_RANK: Record<Company['tier'], number> = { popular: 3, major: 2, startup: 1, solid: 0 };

/** Used when the player never picked companies: aim high where there is a real chance, plus one safety. */
export function defaultEntries(s: GameState): string[] {
  const realistic = COMPANIES.filter((c) => passChance(s, c) >= 0.3).sort(
    (a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier] || passChance(s, b) - passChance(s, a),
  );
  const picks = realistic.slice(0, 4);
  const safety = [...COMPANIES].sort((a, b) => passChance(s, b) - passChance(s, a))[0];
  if (safety && !picks.includes(safety)) picks.push(safety);
  return picks.map((c) => c.id);
}

/** Runs a hiring round. Round 1 uses the player's entries, round 2 (autumn) opens solid and startup companies. */
export function evaluateOffers(s: GameState, rng: Rng, round: 1 | 2): string {
  const decided = new Set([...s.career.offers.map((o) => o.companyId), ...s.career.rejected]);
  const pool =
    round === 1
      ? (s.career.entries.length > 0 ? s.career.entries : defaultEntries(s)).map((id) => getCompany(id)).filter((c): c is Company => !!c)
      : COMPANIES.filter((c) => (c.tier === 'solid' || c.tier === 'startup') && !decided.has(c.id));

  if (round === 1 && s.career.entries.length === 0) s.career.entries = pool.map((c) => c.id);
  s.career.hiringRound = round;

  const won: Company[] = [];
  for (const c of pool) {
    if (decided.has(c.id)) continue;
    const score = companyScore(s, c) + rng.normal(0, BALANCE.career.jobScoreNoise);
    const p = sigmoid((score - c.threshold) / BALANCE.career.passSpread);
    if (rng.chance(p)) {
      s.career.offers.push({ companyId: c.id });
      won.push(c);
    } else {
      s.career.rejected.push(c.id);
    }
  }

  if (won.length === 0) {
    addLog(s, round === 1 ? '春の本選考は全滅だった' : '秋採用でも内定は出なかった', 'career');
    return round === 1 ? '内定はひとつも出なかった。秋採用でもう一度挑戦できる。' : '今回も内定には届かなかった。';
  }
  const best = [...won].sort((a, b) => b.threshold - a.threshold)[0];
  addLog(s, `${best.name}（${best.industry}）から内定をもらった`, 'career');
  s.ceremonies.push({
    kind: 'offer',
    title: '内定',
    subtitle: `${best.name} ほか${won.length - 1 > 0 ? `${won.length - 1}社` : ''}`.replace(/ ほか$/, ''),
  });
  return `${won.map((c) => c.name).join('、')}から内定。キャリア画面で入社先を選ぼう。`;
}

export function acceptOffer(s: GameState, companyId: string): void {
  const c = getCompany(companyId);
  if (!c || !s.career.offers.some((o) => o.companyId === companyId)) return;
  s.career.accepted = companyId;
  addLog(s, `${c.name}への入社を決めた（${COMPANY_TIER_LABEL[c.tier]}）`, 'career');
}

export function gradScore(s: GameState): number {
  return (
    gpaNorm(s) * 0.25 +
    mathAptitude(s.records) * 0.2 +
    s.progress.gradPrep * 0.3 +
    s.progress.research * 0.1 +
    s.stats.english * 0.15
  );
}

export function gradAbroadScore(s: GameState): number {
  return (
    s.stats.english * 0.3 +
    gpaNorm(s) * 0.25 +
    s.progress.research * 0.2 +
    s.progress.abroadPrep * 0.15 +
    s.progress.gradPrep * 0.1 +
    (s.flags.exchangeDone ? 5 : 0) +
    (s.flags.recommendation ? 4 : 0)
  );
}

export function civilFirstScore(s: GameState): number {
  return (
    s.progress.civilPrep * 0.45 +
    s.stats.academic * 0.3 +
    gpaNorm(s) * 0.15 +
    (s.player.departmentId === 'law' ? 8 : 0)
  );
}

export function civilFinalScore(s: GameState): number {
  return (
    s.progress.civilPrep * 0.25 +
    s.stats.social * 0.25 +
    s.stats.reputation * 0.2 +
    s.stats.academic * 0.15 +
    s.stats.career * 0.15 +
    (s.player.departmentId === 'law' ? 4 : 0)
  );
}

export function startupScore(s: GameState): number {
  return (
    s.progress.startupPrep * 0.35 +
    s.stats.skill * 0.25 +
    s.stats.social * 0.15 +
    s.stats.career * 0.15 +
    Math.min(10, Math.max(0, s.stats.money) / 100000) +
    (s.flags.pitchBonus as number | undefined ?? 0)
  );
}

export function rollGradExam(s: GameState, rng: Rng): string {
  const score = gradScore(s) + rng.normal(0, 5);
  if (score >= BALANCE.career.gradPassScore) {
    s.career.gradResult = 'pass';
    s.ceremonies.push({ kind: 'gradPass', title: '大学院 合格', subtitle: `${s.player.name}さん、合格おめでとうございます` });
    addLog(s, '大学院入試に合格した', 'career');
    return '受験番号が、掲示板にあった。';
  }
  s.career.gradResult = 'fail';
  addLog(s, '大学院入試は不合格だった', 'career');
  return `あと${Math.ceil(BALANCE.career.gradPassScore - score)}点ほど足りなかったらしい。`;
}

export function rollGradAbroad(s: GameState, rng: Rng): string {
  const score = gradAbroadScore(s) + rng.normal(0, 5);
  if (score >= BALANCE.career.gradAbroadPassScore) {
    s.career.gradAbroadResult = 'pass';
    s.ceremonies.push({ kind: 'gradPass', title: '海外大学院 合格', subtitle: 'Congratulations on your admission.' });
    addLog(s, '海外大学院から合格通知が届いた', 'career');
    return 'メールの1行目は "Congratulations" だった。';
  }
  s.career.gradAbroadResult = 'fail';
  addLog(s, '海外大学院は不合格だった', 'career');
  return '"We regret to inform you..." 定型文が胸に刺さる。';
}

export function rollCivilFirst(s: GameState, rng: Rng): string {
  const score = civilFirstScore(s) + rng.normal(0, 5);
  s.career.civilFirst = score >= BALANCE.career.civilFirstScore ? 'pass' : 'fail';
  if (s.career.civilFirst === 'pass') {
    addLog(s, '公務員試験の一次試験を突破した', 'career');
    return '一次試験は手応えあり。夏の面接に進める。';
  }
  addLog(s, '公務員試験の一次試験で不合格だった', 'career');
  return '一次試験の壁は厚かった。';
}

export function rollCivilFinal(s: GameState, rng: Rng): string {
  const score = civilFinalScore(s) + rng.normal(0, 5);
  if (score >= BALANCE.career.civilFinalScore) {
    s.career.civilResult = 'pass';
    s.ceremonies.push({ kind: 'civilPass', title: '最終合格', subtitle: '公務員試験' });
    addLog(s, '公務員試験に最終合格した', 'career');
    return '官報に名前が載る日が来た。';
  }
  s.career.civilResult = 'fail';
  addLog(s, '公務員試験の面接で不合格だった', 'career');
  return '面接で思うように話せなかった。';
}

export function rollStartup(s: GameState, rng: Rng): string {
  const score = startupScore(s) + rng.normal(0, 6);
  if (score >= BALANCE.career.startupSuccessScore) {
    s.career.startupResult = 'success';
    s.ceremonies.push({ kind: 'founder', title: '資金調達 成功', subtitle: '会社を立ち上げよう' });
    addLog(s, 'ピッチコンテストで優勝し、出資が決まった', 'career');
    return '審査員の一人が、その場で出資を申し出てくれた。';
  }
  if (score >= BALANCE.career.startupPartialScore) {
    s.career.startupResult = 'partial';
    addLog(s, 'ピッチコンテストで入賞した', 'career');
    return '優勝は逃したが、受託開発の依頼がいくつか舞い込んだ。';
  }
  s.career.startupResult = 'fail';
  addLog(s, 'ピッチコンテストは予選敗退だった', 'career');
  return '審査員の質問に、ひとつも答えられなかった。';
}

export function setCareerPath(s: GameState, path: CareerPath): void {
  if (s.career.path === path) return;
  const changing = s.career.path !== 'undecided';
  s.career.path = path;
  s.career.pathChangedAt = absWeek(s.time);
  if (changing) {
    s.stats.stress = Math.min(100, s.stats.stress + BALANCE.career.pathChangeStress);
  }
}

export function setEntries(s: GameState, ids: string[]): void {
  s.career.entries = ids.slice(0, BALANCE.career.maxEntries);
}

/** Selection decisions are locked once round 1 has been evaluated. */
export function entriesLocked(s: GameState): boolean {
  return s.career.hiringRound > 0;
}
