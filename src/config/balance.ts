import type { Grade, StatKey, Stats } from '../types/game';

/**
 * Every tunable number in the game lives here.
 * Engine code should read from BALANCE instead of hard-coding values.
 */
export const BALANCE = {
  saveVersion: 2,
  startCalendarYear: 2027,

  time: {
    weeksPerTerm: 10,
    /** The last week of each term is the exam week. */
    examWeek: 10,
    /** One turn covers this many class weeks: 1–3, 4–6, 7–9, then the exam week. */
    weeksPerPhase: 3,
    years: 4,
  },

  ap: {
    /** Hours available each week, in action points. */
    weeklyBudget: 11,
    /** Each timetable slot attended uses this many points. */
    classCostPerSlot: 0.5,
    minFree: 2,
    lowStaminaPenalty: 1,
    lowStaminaThreshold: 20,
    /** Leftover half points turn into rest. */
    leftoverStaminaPerHalf: 3,
  },

  credits: {
    graduation: 124,
    cap: 24,
    recommendedMin: 14,
    lightWarning: 12,
  },

  start: {
    stats: {
      academic: 30,
      stamina: 80,
      stress: 20,
      happiness: 60,
      money: 120000,
      social: 20,
      career: 10,
      english: 25,
      skill: 10,
      reputation: 30,
    } satisfies Stats,
    /** Points for the character creator, each point adds pointValue to the chosen stat. */
    creatorPoints: 10,
    creatorMaxPerStat: 5,
    pointValue: 3,
  },

  /** Weekly passive changes. */
  drift: {
    staminaRecovery: 11,
    stressDecay: 3.5,
    socialDecay: 0.9,
    happinessPull: 0.25,
    happinessBase: 42,
    livingCost: 9000,
    abroadLivingCost: 16000,
    scholarshipPerWeek: 9000,
    affectionDecayAfterWeeks: 3,
    affectionDecay: 4,
  },

  classes: {
    understandingPerWeek: 4.3,
    forgetWhenSkipped: 1.2,
    staminaPerCourse: 1.0,
    stressPerCourse: 0.45,
    difficultyFactor: { 1: 1.2, 2: 1.1, 3: 1, 4: 0.88, 5: 0.76 } as Record<number, number>,
    prereqPenalty: 0.7,
    academicGainPerCourse: 0.04,
    /** Scales the per-week stat growth defined on courses. */
    growthScale: 0.65,
  },

  study: {
    /** learn multiplier = base + academic/100 * scale */
    learnBase: 0.75,
    learnScale: 0.5,
    lowStaminaEfficiency: 0.75,
    highStressEfficiency: 0.85,
    highStressThreshold: 80,
    lowStaminaThreshold: 25,
    actionVariance: 0.2,
    /** Share of study power each course receives on average. */
    spreadFactor: 0.1,
  },

  tasks: {
    /** Weeks (of a term) on which a course posts an assignment, by workload. */
    schedule: { 1: [4, 8], 2: [3, 6, 8], 3: [2, 4, 6, 8] } as Record<number, number[]>,
    dueAfterWeeks: 1,
    missedStress: 3.5,
    missedReputation: 0.4,
  },

  exam: {
    basePoints: 6,
    allNighterPoints: 3,
    allNighterStamina: 32,
    allNighterStress: 14,
    allNighterOversleepChance: 0.22,
    oversleepPenalty: 28,
    /** Exam score gained from prep points, with diminishing returns. */
    prepCurve: [7, 5, 4, 3, 2, 1],
    examBase: 14,
    understandingWeight: 0.62,
    academicWeight: 0.2,
    difficultyPenalty: 3,
    lowStaminaPenalty: 8,
    highStressPenalty: 6,
    noise: 6,
    attendanceFailRate: 0.6,
  },

  grades: {
    cutoffs: [
      { grade: 'A+', min: 92 },
      { grade: 'A', min: 80 },
      { grade: 'B', min: 70 },
      { grade: 'C', min: 60 },
      { grade: 'D', min: 0 },
    ] as { grade: Grade; min: number }[],
    points: { 'A+': 4, A: 3, B: 2, C: 1, D: 0, F: 0, P: 0 } as Record<Grade, number>,
    passing: ['A+', 'A', 'B', 'C', 'P'] as Grade[],
  },

  opportunities: {
    /** Cards offered at the start of each phase. */
    offered: 3,
    /** At most this many can be taken in one phase. */
    maxTaken: 2,
    cooldownPhases: 4,
  },

  events: {
    /** Chances of a 1st, 2nd and 3rd random event, rolled once per phase. */
    phaseChances: [0.95, 0.65, 0.3],
    maxPerPhase: 3,
    defaultCooldown: 10,
    /** Positive growth from events is scaled down so events flavour a run rather than define it. */
    growthScale: 0.7,
  },

  money: {
    wagePerShift: 5300,
    wageSkillBonus: 2400,
    debtStressPerWeek: 3,
    debtHappinessPerWeek: 3,
  },

  career: {
    jobScoreNoise: 6,
    passSpread: 7,
    gradPassScore: 64,
    gradAbroadPassScore: 74,
    civilFirstScore: 60,
    civilFinalScore: 62,
    startupSuccessScore: 67,
    startupPartialScore: 50,
    pathChangeStress: 10,
    maxEntries: 6,
  },

  crisis: {
    happinessFloor: 6,
    stressCeiling: 94,
    lowCreditsCheckpoint: { year: 2, term: 'fall' as const, minCredits: 36 },
  },

  rank: {
    S: 85,
    A: 70,
    B: 55,
    C: 40,
  },
} as const;

export const STAT_KEYS: StatKey[] = [
  'academic',
  'stamina',
  'stress',
  'happiness',
  'money',
  'social',
  'career',
  'english',
  'skill',
  'reputation',
];

/** Stats that the character creator can raise. */
export const CREATOR_STATS = ['academic', 'stamina', 'social', 'english', 'skill'] as const satisfies readonly StatKey[];
