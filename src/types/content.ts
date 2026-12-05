import type {
  CareerPath,
  CompanyTier,
  DepartmentId,
  FlagValue,
  GameState,
  Grade,
  Progress,
  ProgressKey,
  Slot,
  StatKey,
  Stats,
  Term,
  VacationKind,
} from './game';
import type { IconName } from './icon';
import type { Rng } from '../game/rng';

export type Condition = (s: GameState) => boolean;
export type Weight = number | ((s: GameState) => number);

/** Multipliers for action categories, used by personalities and departments. */
export type ModTag =
  | 'study'
  | 'social'
  | 'career'
  | 'rest'
  | 'english'
  | 'skill'
  | 'money'
  | 'fun'
  | 'research'
  | 'romance';

export interface Effects {
  stats?: Partial<Stats>;
  progress?: Partial<Progress>;
  flags?: Record<string, FlagValue>;
  clearFlags?: string[];
  counters?: Record<string, number>;
  understanding?: number;
  taskEffort?: number;
  apModifier?: number;
  /** Changes to relationships with the fixed cast (0–100), keyed by character id. */
  bonds?: Record<string, number>;
  schedule?: { eventId: string; inWeeks: number }[];
  log?: string;
  /** Escape hatch for logic that does not fit the declarative fields. Returns an extra line for the result text. */
  run?: (s: GameState, rng: Rng) => string | void;
}

// ───────────────────────── Courses ─────────────────────────

export type CourseTag =
  | 'math'
  | 'stats'
  | 'econ'
  | 'programming'
  | 'english'
  | 'law'
  | 'humanities'
  | 'general'
  | 'seminar'
  | 'thesis'
  | 'abroad'
  | 'business';

export interface CourseDef {
  id: string;
  name: string;
  credits: 2 | 4;
  difficulty: 1 | 2 | 3 | 4 | 5;
  rating: 1 | 2 | 3 | 4 | 5;
  workload: 1 | 2 | 3;
  evaluation: { attendance: number; assignments: number; exam: number };
  attendanceRequired: boolean;
  tags: CourseTag[];
  departments: DepartmentId[] | 'all';
  required?: DepartmentId[];
  minYear: number;
  terms: Term[];
  slots: Slot[];
  professor: string;
  description: string;
  prereq?: string;
  /** Stat growth per week attended. */
  growth?: Partial<Stats>;
  progressGrowth?: Partial<Progress>;
  requiresFlag?: string;
}

// ───────────────────────── Actions ─────────────────────────

export type ActionCategory = 'study' | 'life' | 'social' | 'career';

export interface ActionDef {
  id: string;
  name: string;
  icon: IconName;
  category: ActionCategory;
  cost: number;
  description: string;
  stats?: Partial<Stats>;
  progress?: Partial<Progress>;
  tags: ModTag[];
  studyPower?: number;
  /** Put all study power into the weakest course instead of spreading it. */
  studyFocus?: boolean;
  taskEffort?: number;
  wage?: boolean;
  available?: Condition;
  lockedText?: string;
  counter?: string;
  flavor?: string[];
  /** Also usable while studying abroad (most domestic actions are not). */
  abroad?: boolean;
  abroadOnly?: boolean;
}

// ───────────────────────── Events ─────────────────────────

export type EventCategory = 'social' | 'academic' | 'career' | 'life' | 'romance' | 'money' | 'health' | 'story';

export interface EventOutcome {
  weight?: Weight;
  text: string;
  tone?: 'good' | 'bad' | 'neutral';
  effects?: Effects;
  /** The speaker's expression in the result (events with a speaker). */
  mood?: CastMood;
}

export interface EventChoice {
  label: string;
  hint?: string;
  risk?: 'safe' | 'luck' | 'risky';
  preview?: Partial<Record<StatKey | ProgressKey, 1 | -1>>;
  requires?: Condition;
  requiresText?: string;
  outcomes: EventOutcome[];
}

export interface GameEvent {
  id: string;
  title: string;
  category: EventCategory;
  icon: IconName;
  text: string | ((s: GameState) => string);
  when?: Condition;
  fixed?: { year?: number; term?: Term; week: number };
  weight?: Weight;
  once?: boolean;
  cooldown?: number;
  /** Only fires when scheduled by another event or the engine. */
  chainOnly?: boolean;
  /** Events are suppressed while abroad unless marked 'ok' (both) or 'only' (abroad only). */
  abroad?: 'ok' | 'only';
  choices: EventChoice[];
  /** A fixed character who speaks in this event; their portrait is shown. */
  speaker?: { id: string; mood?: CastMood };
  /** Background illustration. Defaults by category. */
  scene?: SceneKind;
}

export type CastMood = 'normal' | 'smile' | 'sad' | 'surprised' | 'serious';
export type SceneKind = 'campus' | 'classroom' | 'cafeteria' | 'room' | 'city' | 'night' | 'station' | 'abroad';

// ───────────────────────── Opportunities ─────────────────────────

/**
 * A one-off chance offered at the start of a phase. Taking it occupies `cost` AP of every week in the
 * phase; its effects land when the phase ends. Offered but not taken, `declined` applies instead.
 */
export interface OpportunityDef {
  id: string;
  title: string;
  description: string;
  category: ActionCategory;
  icon: IconName;
  /** AP taken from each week of the phase. */
  cost: number;
  when?: Condition;
  weight?: Weight;
  /** Phases before it can be offered again. Default 4. */
  cooldown?: number;
  once?: boolean;
  /** Abroad terms: offered only if 'ok'. */
  abroad?: 'ok';
  effects: Effects;
  /** One line for the phase report when taken. */
  result: string;
  /** What not taking it costs. Shown on the card as a warning. */
  declined?: { effects: Effects; note: string; warning: string };
  /** Short labels shown under the card, e.g. "インターン経験". */
  tags?: string[];
  /** A fixed character on the card (shows their portrait). */
  cast?: { id: string; mood?: CastMood };
}

// ───────────────────────── Term goals ─────────────────────────

export interface GoalProgress {
  current: number;
  target: number;
  /** e.g. "+5 / +8" or "¥32,000 / ¥50,000". */
  label: string;
}

export interface GoalDef {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  when?: Condition;
  /** Values remembered when the goal is chosen. */
  baseline: (s: GameState) => Record<string, number>;
  /** Progress during the term (shown in the UI). Uses the state before exams. */
  progress: (s: GameState, base: Record<string, number>) => GoalProgress;
  /** Final check, run when the term's grades come in. */
  achieved: (s: GameState, base: Record<string, number>, term: { gpa: number | null; allPassed: boolean; missed: number }) => boolean;
  reward: Effects;
  rewardText: string;
}

// ───────────────────────── Character ─────────────────────────

export interface Department {
  id: DepartmentId;
  name: string;
  nameEn: string;
  description: string;
  startStats: Partial<Stats>;
  mods: Partial<Record<ModTag, number>>;
  perks: string[];
  color: string;
}

export interface Personality {
  id: string;
  name: string;
  description: string;
  mods: Partial<Record<ModTag, number>>;
  stressMult: number;
  staminaMult: number;
  eventRate: number;
  startStats: Partial<Stats>;
  perks: string[];
  drawbacks: string[];
  icon: IconName;
}

export interface AvatarDef {
  id: string;
  hair: 'short' | 'long' | 'bob' | 'tied' | 'curly' | 'cap' | 'buzz' | 'wavy';
  hairColor: string;
  skin: string;
  bg: string;
  accent: string;
}

// ───────────────────────── Meta content ─────────────────────────

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  hidden?: boolean;
  check: (s: GameState) => boolean;
}

export interface EndingDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: IconName;
  tier: 'legendary' | 'great' | 'good' | 'neutral' | 'bitter';
  priority: number;
  condition: (s: GameState) => boolean;
}

export interface ArchetypeDef {
  id: string;
  name: string;
  description: string;
  match: (s: GameState) => number;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  tier: CompanyTier;
  threshold: number;
  weights: Partial<Record<'gpa' | StatKey | 'intern' | 'jobHunt' | 'research', number>>;
  description: string;
}

export interface CareerPathDef {
  id: CareerPath;
  name: string;
  description: string;
  icon: IconName;
  focus: string[];
}

export interface VacationActivity {
  id: string;
  name: string;
  icon: IconName;
  description: string;
  kinds: VacationKind[];
  slots: 1 | 2;
  cost: number;
  effects: Effects;
  requires?: Condition;
  requiresText?: string;
}

export interface Certification {
  id: string;
  name: string;
  threshold: number;
  difficulty: number;
  stat: StatKey;
  reward: Partial<Stats>;
}

export type GradePoints = Record<Grade, number>;
export type { ProgressKey, StatKey };
