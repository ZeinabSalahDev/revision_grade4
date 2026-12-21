export type WorldId = 'world1' | 'world2';

export type Screen =
  | 'home'
  | 'instructions'
  | 'map'
  | 'badges'
  | 'gameplay'
  | 'results';

export type QuestionType =
  | 'mcq'
  | 'tf'
  | 'fill'
  | 'match'
  | 'classify'
  | 'scenario';

export type DifficultyTag = 'Explorer' | 'Thinker';

export interface BaseQuestion {
  id: string;
  levelId: string;
  type: QuestionType;
  prompt: string;
  explanation: string;
  difficulty?: DifficultyTag;
  /** Optional short clue shown inside Robot Guide when answering or retrying */
  hint?: string;
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq' | 'scenario';
  scenario?: string;
  options: string[];
  correctAnswer: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'tf';
  correctAnswer: boolean;
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill';
  /** Sentence containing "____" placeholder */
  sentence: string;
  wordBank: string[];
  correctAnswer: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchQuestion extends BaseQuestion {
  type: 'match';
  pairs: MatchPair[];
}

export interface ClassifyItem {
  id: string;
  label: string;
  category: string;
}

export interface ClassifyQuestion extends BaseQuestion {
  type: 'classify';
  categories: string[];
  items: ClassifyItem[];
}

export type Question =
  | MCQQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | MatchQuestion
  | ClassifyQuestion;

export interface LevelDef {
  id: string;
  worldId: WorldId;
  order: number; // 1..6 inside world
  globalOrder: number; // 1..12 overall
  title: string;
  shortTitle: string;
  summary: string;
  icon: string; // lucide icon name key
  badgeId: string;
  badgeTitle: string;
  badgeDescription: string;
  mapPos: { x: number; y: number }; // Percentage positions on 16:9 island map
  questions: Question[];
}

export interface WorldDef {
  id: WorldId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  mapImage: string;
  accentColor: 'tech' | 'safety';
  levels: LevelDef[];
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'lesson' | 'world' | 'special' | 'championship';
  worldId?: WorldId;
}

export interface LevelProgress {
  levelId: string;
  completed: boolean;
  passed: boolean;
  bestScore: number;
  bestStars: number; // 0..3
  bestAccuracy: number; // 0..100
  perfectClear: boolean;
  attempts: number;
}

export interface ClassroomTeam {
  id: string;
  name: string;
  color: string;
  score: number;
}

export interface ClassroomSettings {
  enabled: boolean;
  unlockAllLevels: boolean;
  largeText: boolean;
  teamsEnabled: boolean;
  teams: ClassroomTeam[];
  activeTeamIndex: number;
}

export interface PlayerProgress {
  playerName: string;
  totalScore: number;
  levelProgress: Record<string, LevelProgress>;
  earnedBadges: string[];
  championshipBestScore: number;
  championshipBestPercent: number;
  championshipPassed: boolean;
  championshipAttempts: number;
  soundMuted: boolean;
  classroom: ClassroomSettings;
}

export interface LessonBreakdown {
  levelId: string;
  title: string;
  worldId: WorldId;
  correct: number;
  total: number;
}

export interface SessionResult {
  mode: 'level' | 'championship';
  levelId?: string;
  title: string;
  worldId?: WorldId;
  totalQuestions: number;
  firstTryCorrect: number;
  retriedCorrect: number;
  totalMistakes: number;
  basePoints: number;
  perfectBonus: number;
  totalPointsEarned: number;
  accuracyPercent: number;
  starsEarned: number;
  passed: boolean;
  newlyEarnedBadges: BadgeDef[];
  missedQuestions: Question[];
  breakdownByLesson: LessonBreakdown[];
  bestScoreUpdated: boolean;
}
