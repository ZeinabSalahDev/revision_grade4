import { Lock, Star, Trophy } from 'lucide-react';
import { ALL_BADGES, ALL_LEVELS } from '../data/curriculum';
import { PlayerProgress } from '../types/game';
import { countCompletedLevels, countTotalStars } from '../utils/gameLogic';
import { LessonIcon } from './IconMapper';
import { RobotGuide } from './RobotGuide';

interface BadgesScreenProps {
  progress: PlayerProgress;
  onGoToMap: () => void;
}

export function BadgesScreen({ progress, onGoToMap }: BadgesScreenProps) {
  const earnedSet = new Set(progress.earnedBadges);
  const earnedCount = earnedSet.size;
  const completedCount = countCompletedLevels(progress);
  const totalStars = countTotalStars(progress);

  const percent = Math.round((earnedCount / ALL_BADGES.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-500">
            Trophy Shelf · {earnedCount}/{ALL_BADGES.length} Badges · {totalStars}/{ALL_LEVELS.length * 3} Stars
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Your Badges &amp; Achievements
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToMap}
          className="btn-bevel-primary px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          Earn More Badges
        </button>
      </div>

      {/* Overall Completion Bar */}
      <div className="card-storybook rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700">
          <span>Badge Collection Progress</span>
          <span className="font-mono tabular-nums text-blue-700">
            {earnedCount}/{ALL_BADGES.length} ({percent}%)
          </span>
        </div>
        <div className="w-full h-4 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-teal-500 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.max(percent, completedCount > 0 ? 4 : 0)}%` }}
          />
        </div>
        <RobotGuide
          mood={earnedCount >= 14 ? 'celebrate' : 'idle'}
          size="sm"
          compact
          message={
            earnedCount === 0
              ? 'Pass your very first lesson to unlock your first shiny badge!'
              : earnedCount === ALL_BADGES.length
                ? 'Incredible! You collected EVERY single badge in the Digital Knowledge World!'
                : `Awesome collection! You have unlocked ${earnedCount} badges so far. Keep going!`
          }
        />
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ALL_BADGES.map((badge) => {
          const unlocked = earnedSet.has(badge.id);
          const colorStyle =
            badge.category === 'championship'
              ? 'bg-amber-400 text-slate-950'
              : badge.category === 'special'
                ? 'bg-sky-500 text-white'
                : badge.category === 'world'
                  ? badge.worldId === 'world1'
                    ? 'bg-teal-600 text-white'
                    : 'bg-indigo-600 text-white'
                  : badge.worldId === 'world1'
                    ? 'bg-teal-500 text-white'
                    : 'bg-indigo-500 text-white';

          return (
            <div
              key={badge.id}
              className={`card-storybook rounded-2xl p-5 flex flex-col items-center text-center gap-3 transition-opacity ${
                unlocked ? 'opacity-100' : 'opacity-65 bg-slate-50/70'
              }`}
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-[0_4px_0_rgba(22,36,61,0.1)] ${
                  unlocked ? colorStyle : 'bg-slate-200 text-slate-400'
                }`}
              >
                {unlocked ? (
                  <LessonIcon name={badge.icon} className="w-8 h-8" />
                ) : (
                  <Lock className="w-7 h-7" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1">
                  {badge.category === 'championship' ? (
                    <>
                      <Trophy className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                      <span>Championship</span>
                    </>
                  ) : badge.category === 'world' ? (
                    <>
                      <Star className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                      <span>World Master</span>
                    </>
                  ) : badge.category === 'special' ? (
                    <span>Special Award</span>
                  ) : (
                    <span>{badge.worldId === 'world1' ? 'Technology World' : 'Safety World'}</span>
                  )}
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 leading-tight">
                  {badge.title}
                </h2>
                <p className="text-xs text-slate-600 font-semibold leading-snug">
                  {badge.description}
                </p>
              </div>
              <span
                className={`text-xs font-bold ${
                  unlocked ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {unlocked ? 'Earned' : 'Locked'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
