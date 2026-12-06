export type Term = 'spring' | 'fall';

export type StatKey =
  | 'academic'
  | 'stamina'
  | 'stress'
  | 'happiness'
  | 'money'
  | 'social'
  | 'career'
  | 'english'
  | 'skill'
  | 'reputation';

export type ProgressKey =
  | 'research'
  | 'jobHunt'
  | 'gradPrep'
  | 'civilPrep'
  | 'startupPrep'
  | 'abroadPrep'
  | 'certProgress'
  | 'affection'
  | 'thesis';

export type Stats = Record<StatKey, number>;
export type Progress = Record<ProgressKey, number>;

export type Grade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' | 'P';

export type Phase = 'registration' | 'planning' | 'exam' | 'results' | 'vacation' | 'ending';

export type CareerPath = 'undecided' | 'job' | 'grad' | 'gradAbroad' | 'civil' | 'startup';

export type FlagValue = boolean | number | string;

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';
export type Period = 1 | 2 | 3 | 4 | 5;
export type Slot = `${DayKey}${Period}`;

export type DepartmentId = 'econ' | 'info' | 'law' | 'intl';

export type Gender = 'male' | 'female' | 'none';

export interface PlayerProfile {
  name: string;
  avatarId: string;
  gender: Gender;
  departmentId: DepartmentId;
  personalityId: string;
}

export interface GameTime {
  year: number;
  term: Term;
  week: number;
}

export interface ActiveCourse {
  courseId: string;
  understanding: number;
  attended: number;
  held: number;
  /** Planned absence. Persists week to week until the player toggles it back. */
  skip: boolean;
  tasksDone: number;
  tasksMissed: number;
  retake: boolean;
}

export interface CourseRecord {
  courseId: string;
  year: number;
  term: Term;
  grade: Grade;
  score: number;
  credits: number;
  attendanceRate: number;
  understanding: number;
  retake: boolean;
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  effort: number;
  remaining: number;
  postedWeek: number;
  dueWeek: number;
}

export interface ScheduledEvent {
  eventId: string;
  at: number;
}

export type LogKind = 'milestone' | 'event' | 'academic' | 'career' | 'achievement' | 'romance';

export interface LogEntry {
  at: number;
  year: number;
  term: Term;
  week: number;
  text: string;
  kind: LogKind;
}

export interface Snapshot {
  t: number;
  label: string;
  gpa: number | null;
  money: number;
  happiness: number;
  stress: number;
  stamina: number;
  skill: number;
  academic: number;
  english: number;
  career: number;
  social: number;
  reputation: number;
}

export interface WeekReport {
  label: string;
  deltas: Partial<Record<StatKey, number>>;
  notes: string[];
  tasksCompleted: number;
  tasksMissed: number;
  attended: number;
  skipped: number;
}

export type CompanyTier = 'popular' | 'major' | 'solid' | 'startup';

export interface Offer {
  companyId: string;
}

export type ExamOutcome = 'pass' | 'fail' | null;

export interface CareerState {
  path: CareerPath;
  pathChangedAt: number | null;
  entries: string[];
  offers: Offer[];
  rejected: string[];
  accepted: string | null;
  interviewBonus: number;
  gradResult: ExamOutcome;
  gradAbroadResult: ExamOutcome;
  civilFirst: ExamOutcome;
  civilResult: ExamOutcome;
  startupResult: 'success' | 'partial' | 'fail' | null;
  hiringRound: number;
}

export type RomanceStatus = 'none' | 'crush' | 'dating' | 'ex';

export interface RomanceState {
  status: RomanceStatus;
  partner: string | null;
  weeksSinceDate: number;
}

export interface ExamState {
  points: number;
  prep: Record<string, number>;
  allNighter: boolean;
}

export interface SemesterResult {
  year: number;
  term: Term;
  records: CourseRecord[];
  semesterGpa: number | null;
  prevGpa: number | null;
  newGpa: number | null;
  creditsEarned: number;
  notes: string[];
}

export type VacationKind = 'summer' | 'spring';

export interface VacationState {
  kind: VacationKind;
  picks: string[];
}

export type CeremonyKind =
  | 'entrance'
  | 'firstRegistration'
  | 'firstExam'
  | 'promotion'
  | 'abroad'
  | 'offer'
  | 'gradPass'
  | 'civilPass'
  | 'founder'
  | 'graduation'
  | 'repeat'
  | 'dropout'
  | 'chapter';

export interface Ceremony {
  kind: CeremonyKind;
  title: string;
  subtitle?: string;
}

export interface EventResolution {
  eventId: string;
  choiceLabel: string;
  text: string;
  tone: 'good' | 'bad' | 'neutral';
  deltas: Partial<Record<StatKey, number>>;
  extra: string[];
  mood?: 'normal' | 'smile' | 'sad' | 'surprised' | 'serious';
}

export interface EndingResult {
  endingId: string;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
  score: number;
  archetypeId: string;
  finalGpa: number | null;
  credits: number;
}

export interface OpportunityState {
  offered: string[];
  taken: string[];
}

export interface GoalState {
  /** Candidates to choose from at the start of the term; empty once chosen. */
  choices: string[];
  id: string | null;
  base: Record<string, number>;
}

export interface GameState {
  version: number;
  runId: string;
  createdAt: number;
  updatedAt: number;
  rng: number;
  player: PlayerProfile;
  time: GameTime;
  phase: Phase;
  stats: Stats;
  progress: Progress;
  active: ActiveCourse[];
  records: CourseRecord[];
  tasks: Task[];
  plan: string[];
  flags: Record<string, FlagValue>;
  counters: Record<string, number>;
  eventQueue: string[];
  scheduled: ScheduledEvent[];
  eventLog: Record<string, number>;
  lastResolution: EventResolution | null;
  history: Snapshot[];
  log: LogEntry[];
  achievements: string[];
  career: CareerState;
  romance: RomanceState;
  apModifier: number;
  lastReport: WeekReport | null;
  exam: ExamState | null;
  results: SemesterResult | null;
  vacation: VacationState | null;
  ceremonies: Ceremony[];
  ending: EndingResult | null;
  totalEarned: number;
  opportunities: OpportunityState;
  goal: GoalState;
  /** Relationship with each fixed character, 0–100. Missing = not met yet. */
  bonds: Record<string, number>;
}
