import {
  BadgeDef,
  LessonBreakdown,
  PlayerProgress,
  Question,
  SessionResult,
} from '../types/game';
import {
  ALL_LEVELS,
  getBadgeById,
  getLevelById,
  WORLDS,
} from '../data/curriculum';

export const SAVE_STORAGE_KEY = 'ict_champions_save_v1';
export const POINTS_PER_CORRECT = 10;
export const PERFECT_LEVEL_BONUS = 20;
export const PERFECT_CHAMPIONSHIP_BONUS = 50;
export const PASS_THRESHOLD_PERCENT = 70; // 70% unlocks the next level cleanly for Grade 4

export function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Returns a copy of the question with its interactive options shuffled.
 */
export function prepareQuestion(question: Question): Question {
  if (question.type === 'mcq' || question.type === 'scenario') {
    return { ...question, options: shuffleArray(question.options) };
  }
  if (question.type === 'fill') {
    return { ...question, wordBank: shuffleArray(question.wordBank) };
  }
  if (question.type === 'classify') {
    return { ...question, items: shuffleArray(question.items) };
  }
  return question;
}

export function createDefaultProgress(): PlayerProgress {
  return {
    playerName: 'Tech Explorer',
    totalScore: 0,
    levelProgress: {},
    earnedBadges: [],
    championshipBestScore: 0,
    championshipBestPercent: 0,
    championshipPassed: false,
    championshipAttempts: 0,
    soundMuted: false,
    classroom: {
      enabled: false,
      unlockAllLevels: false,
      largeText: false,
      teamsEnabled: false,
      activeTeamIndex: 0,
      teams: [
        { id: 't1', name: 'Team Rockets', color: '#0D9488', score: 0 },
        { id: 't2', name: 'Team Shields', color: '#4F46E5', score: 0 },
      ],
    },
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createDefaultProgress();
    return {
      ...base,
      ...parsed,
      levelProgress: parsed.levelProgress ?? {},
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
      classroom: {
        ...base.classroom,
        ...(parsed.classroom ?? {}),
        teams:
          parsed.classroom?.teams && parsed.classroom.teams.length >= 2
            ? parsed.classroom.teams
            : base.classroom.teams,
      },
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function isLevelUnlocked(levelId: string, progress: PlayerProgress): boolean {
  if (progress.classroom.enabled && progress.classroom.unlockAllLevels) {
    return true;
  }
  const idx = ALL_LEVELS.findIndex((l) => l.id === levelId);
  if (idx <= 0) return true; // First level of World 1 is always unlocked
  const prevLevel = ALL_LEVELS[idx - 1];
  return Boolean(progress.levelProgress[prevLevel.id]?.passed);
}

export function isChampionshipUnlocked(progress: PlayerProgress): boolean {
  if (progress.classroom.enabled && progress.classroom.unlockAllLevels) {
    return true;
  }
  return ALL_LEVELS.every((l) => Boolean(progress.levelProgress[l.id]?.passed));
}

export function calculateStars(accuracyPercent: number): number {
  if (accuracyPercent >= 95) return 3;
  if (accuracyPercent >= 80) return 2;
  if (accuracyPercent >= PASS_THRESHOLD_PERCENT) return 1;
  return 0;
}

export function countTotalStars(progress: PlayerProgress): number {
  return ALL_LEVELS.reduce((sum, l) => sum + (progress.levelProgress[l.id]?.bestStars ?? 0), 0);
}

export function countCompletedLevels(progress: PlayerProgress): number {
  return ALL_LEVELS.filter((l) => progress.levelProgress[l.id]?.passed).length;
}

export function getNextUnlockedLevelId(currentLevelId: string): string | null {
  const idx = ALL_LEVELS.findIndex((l) => l.id === currentLevelId);
  if (idx === -1 || idx >= ALL_LEVELS.length - 1) return null;
  return ALL_LEVELS[idx + 1].id;
}

export function applySessionResultToProgress(
  progress: PlayerProgress,
  params: {
    mode: 'level' | 'championship';
    levelId?: string;
    questions: Question[];
    firstTryCorrectIds: Set<string>;
    retriedCorrectIds: Set<string>;
    missedQuestions: Question[];
    totalMistakes: number;
  },
): { updated: PlayerProgress; result: SessionResult } {
  const { mode, levelId, questions, firstTryCorrectIds, retriedCorrectIds, missedQuestions, totalMistakes } = params;
  const totalQuestions = questions.length;
  const firstTryCorrect = firstTryCorrectIds.size;
  const retriedCorrect = retriedCorrectIds.size;
  const accuracyPercent = totalQuestions > 0 ? Math.round((firstTryCorrect / totalQuestions) * 100) : 0;
  const starsEarned = calculateStars(accuracyPercent);
  const passed = accuracyPercent >= PASS_THRESHOLD_PERCENT;

  const basePoints = firstTryCorrect * POINTS_PER_CORRECT;
  const perfectBonus =
    totalMistakes === 0 && totalQuestions > 0
      ? mode === 'championship'
        ? PERFECT_CHAMPIONSHIP_BONUS
        : PERFECT_LEVEL_BONUS
      : 0;
  const totalPointsEarned = basePoints + perfectBonus;

  // Lesson breakdown (essential for Championship score report!)
  const map = new Map<string, LessonBreakdown>();
  for (const q of questions) {
    const lvl = getLevelById(q.levelId);
    if (!lvl) continue;
    const entry = map.get(lvl.id) ?? {
      levelId: lvl.id,
      title: lvl.shortTitle,
      worldId: lvl.worldId,
      correct: 0,
      total: 0,
    };
    entry.total += 1;
    if (firstTryCorrectIds.has(q.id)) {
      entry.correct += 1;
    }
    map.set(lvl.id, entry);
  }
  const breakdownByLesson = Array.from(map.values());

  const newlyEarnedIds = new Set<string>();
  const existingBadges = new Set(progress.earnedBadges);
  const nextLevelProgress = { ...progress.levelProgress };
  let bestScoreUpdated = false;
  let newTotalScore = progress.totalScore + totalPointsEarned;
  let nextChampBest = progress.championshipBestScore;
  let nextChampPercent = progress.championshipBestPercent;
  let nextChampPassed = progress.championshipPassed;
  let nextChampAttempts = progress.championshipAttempts;

  if (mode === 'level' && levelId) {
    const levelDef = getLevelById(levelId);
    const prev = nextLevelProgress[levelId];
    if (!prev || totalPointsEarned > prev.bestScore) {
      bestScoreUpdated = true;
    }
    nextLevelProgress[levelId] = {
      levelId,
      completed: true,
      passed: Boolean(prev?.passed) || passed,
      bestScore: Math.max(prev?.bestScore ?? 0, totalPointsEarned),
      bestStars: Math.max(prev?.bestStars ?? 0, starsEarned),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracyPercent),
      perfectClear: Boolean(prev?.perfectClear) || (totalMistakes === 0 && totalQuestions > 0),
      attempts: (prev?.attempts ?? 0) + 1,
    };

    if (passed && levelDef && !existingBadges.has(levelDef.badgeId)) {
      newlyEarnedIds.add(levelDef.badgeId);
    }
    if (totalMistakes === 0 && totalQuestions >= 6 && !existingBadges.has('badge-perfect-round')) {
      newlyEarnedIds.add('badge-perfect-round');
    }

    // Check world mastery badges
    const w1Levels = WORLDS.find((w) => w.id === 'world1')?.levels ?? [];
    if (w1Levels.length > 0 && w1Levels.every((l) => nextLevelProgress[l.id]?.passed) && !existingBadges.has('badge-world1-master')) {
      newlyEarnedIds.add('badge-world1-master');
    }
    const w2Levels = WORLDS.find((w) => w.id === 'world2')?.levels ?? [];
    if (w2Levels.length > 0 && w2Levels.every((l) => nextLevelProgress[l.id]?.passed) && !existingBadges.has('badge-world2-master')) {
      newlyEarnedIds.add('badge-world2-master');
    }
  } else if (mode === 'championship') {
    nextChampAttempts += 1;
    if (totalPointsEarned > nextChampBest) {
      nextChampBest = totalPointsEarned;
      bestScoreUpdated = true;
    }
    nextChampPercent = Math.max(nextChampPercent, accuracyPercent);
    nextChampPassed = nextChampPassed || passed;
    if (passed && !existingBadges.has('badge-championship-winner')) {
      newlyEarnedIds.add('badge-championship-winner');
    }
    if (totalMistakes === 0 && !existingBadges.has('badge-perfect-round')) {
      newlyEarnedIds.add('badge-perfect-round');
    }
  }

  const newlyEarnedBadges: BadgeDef[] = Array.from(newlyEarnedIds)
    .map((id) => getBadgeById(id))
    .filter((b): b is BadgeDef => Boolean(b));

  const updated: PlayerProgress = {
    ...progress,
    totalScore: newTotalScore,
    levelProgress: nextLevelProgress,
    earnedBadges: [...progress.earnedBadges, ...Array.from(newlyEarnedIds)],
    championshipBestScore: nextChampBest,
    championshipBestPercent: nextChampPercent,
    championshipPassed: nextChampPassed,
    championshipAttempts: nextChampAttempts,
  };

  const levelDef = levelId ? getLevelById(levelId) : undefined;
  const result: SessionResult = {
    mode,
    levelId,
    title: mode === 'championship' ? 'Final Championship' : levelDef?.title ?? 'Adventure Level',
    worldId: levelDef?.worldId,
    totalQuestions,
    firstTryCorrect,
    retriedCorrect,
    totalMistakes,
    basePoints,
    perfectBonus,
    totalPointsEarned,
    accuracyPercent,
    starsEarned,
    passed,
    newlyEarnedBadges,
    missedQuestions,
    breakdownByLesson,
    bestScoreUpdated,
  };

  return { updated, result };
}
