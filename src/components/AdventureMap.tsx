import { useMemo, useState } from 'react';
import { Check, Lock, Play, Star, Trophy, Users } from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { ALL_LEVELS, WORLDS } from '../data/curriculum';
import { LevelDef, PlayerProgress, WorldId } from '../types/game';
import {
  countCompletedLevels,
  countTotalStars,
  isChampionshipUnlocked,
  isLevelUnlocked,
} from '../utils/gameLogic';
import { soundFX } from '../utils/audio';
import { LessonIcon } from './IconMapper';
import { SafeImage } from './SafeImage';

interface AdventureMapProps {
  progress: PlayerProgress;
  selectedWorldId: WorldId;
  onChangeWorld: (worldId: WorldId) => void;
  onSelectLevel: (levelId: string) => void;
  onStartChampionship: () => void;
  onOpenClassroom: () => void;
}

export function AdventureMap({
  progress,
  selectedWorldId,
  onChangeWorld,
  onSelectLevel,
  onStartChampionship,
  onOpenClassroom,
}: AdventureMapProps) {
  const world = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];

  // Default selected station = first unlocked incomplete level in current world, else level 1
  const defaultLevelId = useMemo(() => {
    const nextIncomplete = world.levels.find(
      (l) => isLevelUnlocked(l.id, progress) && !progress.levelProgress[l.id]?.passed,
    );
    return nextIncomplete?.id ?? world.levels[0].id;
  }, [world, progress]);

  const [focusedLevelId, setFocusedLevelId] = useState<string>(defaultLevelId);

  const focusedLevel: LevelDef =
    world.levels.find((l) => l.id === focusedLevelId) ??
    world.levels.find((l) => l.id === defaultLevelId) ??
    world.levels[0];

  const focusedUnlocked = isLevelUnlocked(focusedLevel.id, progress);
  const focusedStats = progress.levelProgress[focusedLevel.id];

  const totalDone = countCompletedLevels(progress);
  const totalStars = countTotalStars(progress);
  const champUnlocked = isChampionshipUnlocked(progress);
  const isTech = world.accentColor === 'tech';

  // Compute SVG polyline points connecting stations 1..6 on the 100x100 viewBox
  const pathPoints = world.levels.map((l) => `${l.mapPos.x},${l.mapPos.y}`).join(' ');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-slide-up">
      {/* Map Header & Progress Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-500">
            Adventure Map · {totalDone}/12 Lessons Passed · {totalStars}/{ALL_LEVELS.length * 3} Stars · {progress.totalScore} pts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {world.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">{world.subtitle}</p>
        </div>

        {/* World Switcher & Classroom button */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-xl bg-white border-2 border-slate-200">
            {WORLDS.map((w) => {
              const active = w.id === selectedWorldId;
              const done = w.levels.filter((l) => progress.levelProgress[l.id]?.passed).length;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    soundFX.playSelect();
                    onChangeWorld(w.id);
                    setFocusedLevelId(w.levels[0].id);
                  }}
                  className={`px-3.5 py-2 rounded-lg font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? w.accentColor === 'tech'
                        ? 'bg-teal-600 text-white'
                        : 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {w.shortTitle} ({done}/6)
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenClassroom();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border-2 border-slate-200 hover:border-indigo-300 text-slate-700 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <span>{progress.classroom.unlockAllLevels ? 'All Unlocked' : 'Classroom'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Island Map (Tablet & Desktop) */}
      <div className="hidden md:block relative w-full aspect-[16/9] max-h-[540px] rounded-3xl overflow-hidden border-2 border-white shadow-[0_8px_28px_rgba(22,36,61,0.14)] bg-sky-100">
        <SafeImage
          src={world.mapImage}
          alt={`${world.title} interactive island map`}
          className="w-full h-full object-cover"
          fallbackLabel={world.title}
        />

        {/* Soft top-left legend tint for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent pointer-events-none" />

        {/* Dashed Adventure Trail SVG */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            points={pathPoints}
            fill="none"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="1.5"
            strokeDasharray="2.4 2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={pathPoints}
            fill="none"
            stroke={isTech ? 'rgba(13,148,136,0.5)' : 'rgba(79,70,229,0.5)'}
            strokeWidth="0.65"
            strokeDasharray="2.4 2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Level Stations */}
        {world.levels.map((level) => {
          const unlocked = isLevelUnlocked(level.id, progress);
          const stats = progress.levelProgress[level.id];
          const passed = Boolean(stats?.passed);
          const stars = stats?.bestStars ?? 0;
          const isSelected = focusedLevel.id === level.id;

          return (
            <button
              key={level.id}
              type="button"
              onClick={() => {
                soundFX.playSelect();
                setFocusedLevelId(level.id);
              }}
              onDoubleClick={() => {
                if (unlocked) {
                  soundFX.playClick();
                  onSelectLevel(level.id);
                }
              }}
              style={{
                left: `${level.mapPos.x}%`,
                top: `${level.mapPos.y}%`,
              }}
              aria-label={`Level ${level.globalOrder}: ${level.title}${unlocked ? '' : ' (Locked)'}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-full transition-transform duration-150 ${
                isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'
              }`}
            >
              {/* Stars above node */}
              <div className="flex items-center gap-0.5 h-5" aria-hidden="true">
                {unlocked &&
                  [1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 drop-shadow ${
                        s <= stars
                          ? 'fill-amber-400 text-amber-600'
                          : 'fill-white/85 text-slate-400'
                      }`}
                    />
                  ))}
              </div>

              {/* Station circle */}
              <div
                className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center shadow-[0_5px_0_rgba(22,36,61,0.28)] transition-colors ${
                  passed
                    ? 'bg-emerald-500 border-white text-white'
                    : unlocked
                      ? isTech
                        ? 'bg-teal-600 border-white text-white'
                        : 'bg-indigo-600 border-white text-white'
                      : 'bg-slate-200 border-white text-slate-500'
                } ${isSelected ? 'ring-4 ring-amber-400' : ''}`}
              >
                {passed ? (
                  <Check className="w-7 h-7 stroke-[3]" aria-hidden="true" />
                ) : unlocked ? (
                  <span className="font-display text-2xl font-bold leading-none tabular-nums">
                    {level.order}
                  </span>
                ) : (
                  <Lock className="w-6 h-6" aria-hidden="true" />
                )}
              </div>

              {/* Clean label plate */}
              <span
                className={`px-2.5 py-1 rounded-xl text-xs font-display font-bold whitespace-nowrap shadow-sm border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white/95 text-slate-900 border-slate-200'
                }`}
              >
                {level.order}. {level.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Level Action Bar (Desktop & Tablet) */}
      <div className="hidden md:flex card-storybook rounded-3xl p-5 sm:p-6 items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-white ${
              focusedStats?.passed
                ? 'bg-emerald-500'
                : isTech
                  ? 'bg-teal-600'
                  : 'bg-indigo-600'
            }`}
          >
            <LessonIcon name={focusedLevel.icon} className="w-7 h-7" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
              <span>Lesson {focusedLevel.order} of 6</span>
              <span aria-hidden="true">·</span>
              <span>{focusedLevel.questions.length} Mixed Questions</span>
              {focusedStats && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 tabular-nums">
                    Best: {focusedStats.bestAccuracy}% ({focusedStats.bestScore} pts)
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 truncate">
              {focusedLevel.title}
            </h2>
            <p className="text-sm text-slate-600 font-semibold leading-snug">
              {focusedLevel.summary}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!focusedUnlocked}
          onClick={() => {
            soundFX.playClick();
            onSelectLevel(focusedLevel.id);
          }}
          className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-display font-bold text-base whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none ${
            isTech
              ? 'btn-bevel-tech bg-teal-600 hover:bg-teal-500 text-white'
              : 'btn-bevel-safety bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {focusedUnlocked ? (
            <>
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>{focusedStats?.passed ? 'Replay Level' : 'Play Level'}</span>
            </>
          ) : (
            <>
              <Lock className="w-5 h-5" aria-hidden="true" />
              <span>Pass Previous First</span>
            </>
          )}
        </button>
      </div>

      {/* Responsive Station Cards Grid (Mobile + Always Accessible Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:hidden">
        {world.levels.map((level) => {
          const unlocked = isLevelUnlocked(level.id, progress);
          const stats = progress.levelProgress[level.id];
          const stars = stats?.bestStars ?? 0;

          return (
            <button
              key={level.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                soundFX.playClick();
                onSelectLevel(level.id);
              }}
              className={`card-storybook rounded-2xl p-4 text-left flex items-start gap-3 transition-colors ${
                unlocked
                  ? 'cursor-pointer hover:border-blue-300'
                  : 'opacity-70 cursor-not-allowed bg-slate-50'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-white ${
                  stats?.passed
                    ? 'bg-emerald-500'
                    : unlocked
                      ? isTech
                        ? 'bg-teal-600'
                        : 'bg-indigo-600'
                      : 'bg-slate-300 text-slate-500'
                }`}
              >
                {unlocked ? (
                  <LessonIcon name={level.icon} className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                  <span>Lesson {level.order}</span>
                  <span className="inline-flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 leading-tight">
                  {level.title}
                </h3>
                <p className="text-xs text-slate-600 font-semibold line-clamp-2">{level.summary}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Final Championship Banner */}
      <div className="card-storybook rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5 bg-gradient-to-r from-amber-50 via-white to-sky-50 border-amber-200">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#F2F7FC] border border-amber-200 p-1.5 flex items-center justify-center">
            <SafeImage
              src={GAME_ASSETS.championshipTrophy}
              alt="Golden championship trophy"
              className="w-full h-full object-contain mix-blend-multiply"
              fallbackLabel="Cup"
            />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-amber-700">
              {progress.championshipPassed
                ? `Completed · Best Score ${progress.championshipBestPercent}%`
                : champUnlocked
                  ? 'Unlocked & Ready · 24 Mixed Questions'
                  : `${totalDone}/12 Lessons Passed · Practice Anytime`}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Final Championship Challenge
            </h2>
            <p className="text-sm text-slate-600 font-semibold">
              Covers all 12 lessons from both worlds plus the practical project with a full score report.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onStartChampionship();
          }}
          className="btn-bevel-gold inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trophy className="w-5 h-5" aria-hidden="true" />
          <span>{progress.championshipPassed ? 'Retake Final Exam' : 'Start Final Exam'}</span>
        </button>
      </div>
    </div>
  );
}
