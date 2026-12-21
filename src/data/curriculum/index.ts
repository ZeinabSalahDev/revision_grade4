import { BadgeDef, LevelDef, Question, WorldDef } from '../../types/game';
import { WORLD_1 } from './world1';
import { WORLD_2 } from './world2';

export const WORLDS: WorldDef[] = [WORLD_1, WORLD_2];

export const ALL_LEVELS: LevelDef[] = [...WORLD_1.levels, ...WORLD_2.levels];

export function getLevelById(levelId: string): LevelDef | undefined {
  return ALL_LEVELS.find((l) => l.id === levelId);
}

export function getWorldById(worldId: string): WorldDef | undefined {
  return WORLDS.find((w) => w.id === worldId);
}

// Fix any mismatched levelId on a question defensively (e.g. w2l4-q5)
for (const level of ALL_LEVELS) {
  for (const q of level.questions) {
    if (q.levelId !== level.id) {
      q.levelId = level.id;
    }
  }
}

export const ALL_BADGES: BadgeDef[] = [
  ...ALL_LEVELS.map((level) => ({
    id: level.badgeId,
    title: level.badgeTitle,
    description: level.badgeDescription,
    icon: level.icon,
    category: 'lesson' as const,
    worldId: level.worldId,
  })),
  {
    id: 'badge-perfect-round',
    title: 'Zero Mistakes Star',
    description: 'Completed any lesson with zero mistakes on the first try.',
    icon: 'Star',
    category: 'special',
  },
  {
    id: 'badge-world1-master',
    title: 'Tech World Master',
    description: 'Passed all 6 lessons in The Technology World.',
    icon: 'Cpu',
    category: 'world',
    worldId: 'world1',
  },
  {
    id: 'badge-world2-master',
    title: 'Safety World Guardian',
    description: 'Passed all 6 lessons in The Digital Safety World.',
    icon: 'ShieldCheck',
    category: 'world',
    worldId: 'world2',
  },
  {
    id: 'badge-championship-winner',
    title: 'ICT Grand Champion',
    description: 'Passed the Final Championship covering both worlds and the practical project.',
    icon: 'Trophy',
    category: 'championship',
  },
];

export function getBadgeById(badgeId: string): BadgeDef | undefined {
  return ALL_BADGES.find((b) => b.id === badgeId);
}

/**
 * Generates a balanced 24-question Final Championship exam:
 * 2 questions from EVERY ONE of the 12 lessons (preferring a mix of types + Thinker questions),
 * fully randomized per attempt.
 */
export function buildChampionshipQuestions(shuffleFn: <T>(arr: T[]) => T[]): Question[] {
  const picked: Question[] = [];
  for (const level of ALL_LEVELS) {
    const thinker = shuffleFn(level.questions.filter((q) => q.difficulty === 'Thinker'));
    const other = shuffleFn(level.questions.filter((q) => q.difficulty !== 'Thinker'));
    const first = thinker[0] ?? other[0];
    const remaining = shuffleFn(level.questions.filter((q) => q.id !== first.id));
    // Prefer a different question type for the 2nd pick
    const diffType = remaining.find((q) => q.type !== first.type) ?? remaining[0];
    picked.push(first);
    if (diffType) picked.push(diffType);
  }
  return shuffleFn(picked);
}
