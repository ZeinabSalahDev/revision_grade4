import { ArrowRight, BookOpen, Play, Shield, Star, Trophy, Users, Volume2, VolumeX, Cpu } from 'lucide-react';
import { GAME_ASSETS } from '../data/assets';
import { ALL_BADGES, ALL_LEVELS, WORLDS } from '../data/curriculum';
import { PlayerProgress, WorldId } from '../types/game';
import {
  countCompletedLevels,
  countTotalStars,
  isChampionshipUnlocked,
} from '../utils/gameLogic';
import { soundFX } from '../utils/audio';
import { RobotGuide } from './RobotGuide';
import { SafeImage } from './SafeImage';

interface HomeScreenProps {
  progress: PlayerProgress;
  onPlayMap: (worldId?: WorldId) => void;
  onOpenInstructions: () => void;
  onOpenBadges: () => void;
  onOpenClassroom: () => void;
  onStartChampionship: () => void;
  onToggleSound: () => void;
}

export function HomeScreen({
  progress,
  onPlayMap,
  onOpenInstructions,
  onOpenBadges,
  onOpenClassroom,
  onStartChampionship,
  onToggleSound,
}: HomeScreenProps) {
  const completedCount = countCompletedLevels(progress);
  const totalStars = countTotalStars(progress);
  const maxStars = ALL_LEVELS.length * 3;
  const champUnlocked = isChampionshipUnlocked(progress);

  const w1Done = WORLDS[0].levels.filter((l) => progress.levelProgress[l.id]?.passed).length;
  const w2Done = WORLDS[1].levels.filter((l) => progress.levelProgress[l.id]?.passed).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-slide-up">
      {/* Compact Classroom & Sound utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2 text-slate-600 font-semibold">
          <span>Grade 4 ICT</span>
          <span aria-hidden="true">·</span>
          <span>First Term Adventure</span>
          {progress.classroom.enabled && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-700 font-bold">Classroom Mode Active</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenClassroom();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <span>Classroom Setup</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-slate-700 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {progress.soundMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>Sound On</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-center gap-5 py-2">
          <div className="space-y-3">
            <p className="text-sm font-bold text-blue-700 tracking-wide">
              The Great Knowledge Adventure
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 leading-[1.08] text-balance">
              Save the Digital Knowledge World!
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-semibold max-w-prose">
              Join Byte on a Grade 4 mission across two colorful islands. Solve 12 lesson quests, earn stars and badges, and conquer the Final Championship!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onPlayMap();
              }}
              className="btn-bevel-primary inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>{completedCount > 0 ? 'Continue Adventure' : 'Start Adventure'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenInstructions();
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-300 text-slate-800 font-display font-semibold text-base whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <BookOpen className="w-5 h-5 text-blue-600" aria-hidden="true" />
              <span>How to Play</span>
            </button>
          </div>

          <RobotGuide
            mood={completedCount === 12 ? 'celebrate' : 'idle'}
            size="sm"
            compact
            message={
              completedCount === 0
                ? 'Hi Explorer! Ready for Lesson 1: Tools of Scientific Exploration?'
                : completedCount === 12
                  ? 'You finished all 12 lessons! Try the Final Championship for the golden trophy!'
                  : `Great job! You have completed ${completedCount} of 12 lessons. Let’s keep exploring!`
            }
          />
        </div>

        <div className="lg:col-span-7 flex">
          <div className="relative w-full rounded-3xl overflow-hidden border-2 border-white shadow-[0_8px_24px_rgba(22,36,61,0.12)] bg-sky-100">
            <SafeImage
              src={GAME_ASSETS.heroBanner}
              alt="Digital Knowledge Island showing Technology World, Digital Safety World, and the Championship Trophy Peak"
              className="w-full h-full object-cover min-h-[240px] lg:min-h-[380px]"
              fallbackLabel="Digital Knowledge World"
            />
          </div>
        </div>
      </section>

      {/* Progress Strip — Full-Width Row Below Hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Explorer progress">
        <div className="card-storybook rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-bold text-slate-500">Total Score</span>
          <span className="font-display text-2xl sm:text-3xl font-bold text-blue-700 tabular-nums">
            {progress.totalScore} pts
          </span>
        </div>
        <div className="card-storybook rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-bold text-slate-500">Stars Collected</span>
          <span className="font-display text-2xl sm:text-3xl font-bold text-amber-600 tabular-nums inline-flex items-center gap-1.5">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" aria-hidden="true" />
            {totalStars}/{maxStars}
          </span>
        </div>
        <div className="card-storybook rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-bold text-slate-500">Lessons Passed</span>
          <span className="font-display text-2xl sm:text-3xl font-bold text-teal-700 tabular-nums">
            {completedCount}/12
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onOpenBadges();
          }}
          className="card-storybook rounded-2xl p-4 sm:p-5 flex flex-col gap-1 text-left hover:border-amber-300 transition-colors cursor-pointer"
        >
          <span className="text-xs font-bold text-slate-500">Badges Earned</span>
          <span className="font-display text-2xl sm:text-3xl font-bold text-indigo-700 tabular-nums">
            {progress.earnedBadges.length}/{ALL_BADGES.length}
          </span>
        </button>
      </section>

      {/* Two Worlds + Final Championship Preview */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Choose Your Adventure
          </h2>
          <span className="text-sm font-semibold text-slate-500 hidden sm:inline">
            2 Worlds · 12 Lessons · 1 Championship
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* World 1 Card */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onPlayMap('world1');
            }}
            className="card-storybook rounded-3xl overflow-hidden text-left flex flex-col hover:border-teal-400 transition-colors cursor-pointer group"
          >
            <div className="relative h-40 w-full bg-teal-50 overflow-hidden">
              <SafeImage
                src={GAME_ASSETS.worldTechIsland}
                alt="The Technology World adventure map"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                fallbackLabel="Technology World"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col gap-2">
              <div className="text-xs font-bold text-teal-700 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>World 1 · {w1Done}/6 Passed</span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                The Technology World
              </h3>
              <p className="text-sm text-slate-600 font-semibold leading-snug flex-1">
                Exploration tools, computer parts, operating systems, assistive tech, fixes, and graphs.
              </p>
              <div className="pt-2 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700">
                <span>Explore World 1</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </div>
          </button>

          {/* World 2 Card */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onPlayMap('world2');
            }}
            className="card-storybook rounded-3xl overflow-hidden text-left flex flex-col hover:border-indigo-400 transition-colors cursor-pointer group"
          >
            <div className="relative h-40 w-full bg-indigo-50 overflow-hidden">
              <SafeImage
                src={GAME_ASSETS.worldSafetyIsland}
                alt="The Digital Safety World adventure map"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                fallbackLabel="Digital Safety World"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col gap-2">
              <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>World 2 · {w2Done}/6 Passed</span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                The Digital Safety World
              </h3>
              <p className="text-sm text-slate-600 font-semibold leading-snug flex-1">
                Online risks, digital ethics, smart searching, cyber help, security, and the practical project.
              </p>
              <div className="pt-2 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700">
                <span>Explore World 2</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </div>
          </button>

          {/* Final Championship Card */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onStartChampionship();
            }}
            className="card-storybook rounded-3xl overflow-hidden text-left flex flex-col hover:border-amber-400 transition-colors cursor-pointer group"
          >
            <div className="relative h-40 w-full bg-[#F2F7FC] flex items-center justify-center overflow-hidden p-3">
              <SafeImage
                src={GAME_ASSETS.championshipTrophy}
                alt="Golden ICT Championship trophy"
                className="h-full w-auto object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                fallbackLabel="Championship"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col gap-2">
              <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {progress.championshipPassed
                    ? `Champion · Best ${progress.championshipBestPercent}%`
                    : champUnlocked
                      ? 'Ready to Play · 24 Questions'
                      : 'Complete 12 Lessons or Practice'}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Final Championship
              </h3>
              <p className="text-sm text-slate-600 font-semibold leading-snug flex-1">
                Big mixed challenge covering every lesson in both units plus the practical project with a full score report.
              </p>
              <div className="pt-2 inline-flex items-center gap-1.5 text-sm font-bold text-amber-700">
                <span>{champUnlocked ? 'Enter Championship' : 'Open Challenge'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
