import { ArrowRight, Map as MapIcon, RotateCcw, Star, Trophy } from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { getLevelById } from '../data/curriculum';
import { SessionResult } from '../types/game';
import { getNextUnlockedLevelId, PASS_THRESHOLD_PERCENT } from '../utils/gameLogic';
import { soundFX } from '../utils/audio';
import { LessonIcon } from './IconMapper';
import { RobotGuide } from './RobotGuide';
import { SafeImage } from './SafeImage';

interface ResultsScreenProps {
  result: SessionResult;
  onReplay: () => void;
  onRetryMissed: () => void;
  onNextLevel: (nextLevelId: string) => void;
  onStartChampionship: () => void;
  onBackToMap: () => void;
}

export function ResultsScreen({
  result,
  onReplay,
  onRetryMissed,
  onNextLevel,
  onStartChampionship,
  onBackToMap,
}: ResultsScreenProps) {
  const nextLevelId =
    result.mode === 'level' && result.levelId && result.passed
      ? getNextUnlockedLevelId(result.levelId)
      : null;
  const nextLevelDef = nextLevelId ? getLevelById(nextLevelId) : null;

  const isChampionship = result.mode === 'championship';
  const w1Breakdown = result.breakdownByLesson.filter((b) => b.worldId === 'world1');
  const w2Breakdown = result.breakdownByLesson.filter((b) => b.worldId === 'world2');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-slide-up">
      {/* Main Celebration Card */}
      <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-5 relative overflow-hidden">
        {/* Confetti accents on pass */}
        {result.passed && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 flex justify-around">
            {['bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-indigo-400', 'bg-amber-300', 'bg-teal-400'].map(
              (c, idx) => (
                <span
                  key={idx}
                  className={`w-3 h-3 rounded-sm ${c} animate-confetti`}
                  style={{ animationDelay: `${idx * 70}ms` }}
                />
              ),
            )}
          </div>
        )}

        {isChampionship ? (
          <div className="w-28 h-28 mx-auto rounded-3xl bg-[#F2F7FC] border-2 border-amber-200 p-2">
            <SafeImage
              src={GAME_ASSETS.championshipTrophy}
              alt="Golden ICT Championship Trophy"
              className="w-full h-full object-contain mix-blend-multiply"
              fallbackLabel="Trophy"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-12 h-12 sm:w-14 sm:h-14 transition-transform ${
                  s <= result.starsEarned
                    ? 'fill-amber-400 text-amber-500 animate-pop-in'
                    : 'fill-slate-100 text-slate-300'
                }`}
                style={{ animationDelay: `${s * 90}ms` }}
                aria-hidden="true"
              />
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-sm font-bold text-slate-500">
            {isChampionship ? 'Final Championship Report' : result.title}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {result.passed
              ? result.totalMistakes === 0
                ? 'Perfect Score! Zero Mistakes!'
                : isChampionship
                  ? 'You Are an ICT Champion!'
                  : 'Level Passed! Great Work!'
              : 'Good Practice! Try Again!'}
          </h1>
          <p className="text-sm sm:text-base font-semibold text-slate-600">
            {result.passed
              ? result.mode === 'level' && nextLevelDef
                ? `You unlocked ${nextLevelDef.title}!`
                : 'Your score and stars have been saved.'
              : `Score ${PASS_THRESHOLD_PERCENT}% or more on first tries to earn a star and unlock the next level.`}
          </p>
        </div>

        {/* Score Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
            <div className="text-xs font-bold text-blue-700">Accuracy</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-blue-900 tabular-nums">
              {result.accuracyPercent}%
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-700">First-Try Right</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-900 tabular-nums">
              {result.firstTryCorrect}/{result.totalQuestions}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <div className="text-xs font-bold text-amber-700">Perfect Bonus</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-amber-900 tabular-nums">
              +{result.perfectBonus}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
            <div className="text-xs font-bold text-indigo-700">Points Earned</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-indigo-900 tabular-nums">
              +{result.totalPointsEarned}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          {nextLevelDef && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onNextLevel(nextLevelDef.id);
              }}
              className="btn-bevel-primary inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-base cursor-pointer"
            >
              <span>Next Level</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
          {result.mode === 'level' && !nextLevelDef && result.passed && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onStartChampionship();
              }}
              className="btn-bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base cursor-pointer"
            >
              <Trophy className="w-5 h-5" aria-hidden="true" />
              <span>Take Final Championship</span>
            </button>
          )}
          {result.missedQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onRetryMissed();
              }}
              className="btn-bevel-gold inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Practice {result.missedQuestions.length} Missed</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onReplay();
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-300 text-slate-800 font-display font-bold text-base cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToMap();
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-400 text-slate-700 font-display font-bold text-base cursor-pointer"
          >
            <MapIcon className="w-4 h-4" aria-hidden="true" />
            <span>Adventure Map</span>
          </button>
        </div>
      </div>

      {/* Newly Earned Badges */}
      {result.newlyEarnedBadges.length > 0 && (
        <section className="card-storybook rounded-3xl p-6 space-y-4 bg-gradient-to-r from-amber-50 to-sky-50 border-amber-200">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            New Badges Unlocked!
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result.newlyEarnedBadges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-amber-200"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <LessonIcon name={badge.icon} className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display font-bold text-slate-900">{badge.title}</div>
                  <div className="text-xs font-semibold text-slate-600">{badge.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Comprehensive Score Report by Lesson (for Final Championship) */}
      {isChampionship && result.breakdownByLesson.length > 0 && (
        <section className="card-storybook rounded-3xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Full First-Term Score Report
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              See which lessons you mastered and which ones to review next.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'World 1: The Technology World', rows: w1Breakdown, bar: 'bg-teal-500' },
              { label: 'World 2: Digital Safety World & Project', rows: w2Breakdown, bar: 'bg-indigo-500' },
            ].map((group) => (
              <div key={group.label} className="space-y-3">
                <h3 className="font-display text-lg font-bold text-slate-900">{group.label}</h3>
                <div className="space-y-2.5">
                  {group.rows.map((row) => {
                    const pct = row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0;
                    return (
                      <div key={row.levelId} className="space-y-1">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700">
                          <span>{row.title}</span>
                          <span className="font-mono tabular-nums">
                            {row.correct}/{row.total} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 70 ? group.bar : 'bg-amber-400'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <RobotGuide
        mood={result.passed ? 'celebrate' : 'encouraging'}
        size="sm"
        compact
        message={
          result.passed
            ? 'Fantastic exploring! Ready to discover the next challenge on the map?'
            : 'Every mistake helps your brain grow stronger. Hit Practice Missed to try those tricky questions again!'
        }
      />
    </div>
  );
}
