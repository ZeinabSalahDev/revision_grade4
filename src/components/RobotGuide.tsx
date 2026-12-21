import { GAME_ASSETS } from '../data/assets';
import { SafeImage } from './SafeImage';

export type RobotMood = 'idle' | 'happy' | 'encouraging' | 'thinking' | 'celebrate';

interface RobotGuideProps {
  mood?: RobotMood;
  message: string;
  size?: 'sm' | 'md' | 'lg';
  speaker?: string;
  className?: string;
  compact?: boolean;
}

export function RobotGuide({
  mood = 'idle',
  message,
  size = 'md',
  speaker = 'Byte',
  className = '',
  compact = false,
}: RobotGuideProps) {
  const animClass =
    mood === 'celebrate' || mood === 'happy'
      ? 'animate-celebrate'
      : mood === 'encouraging'
        ? 'animate-gentle-shake'
        : 'animate-float-slow';

  const sizeClass =
    size === 'lg'
      ? 'w-28 h-28 sm:w-36 sm:h-36'
      : size === 'sm'
        ? 'w-14 h-14 sm:w-16 sm:h-16'
        : 'w-20 h-20 sm:w-24 sm:h-24';

  const bubbleTint =
    mood === 'happy' || mood === 'celebrate'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
      : mood === 'encouraging'
        ? 'bg-amber-50 border-amber-200 text-amber-950'
        : 'bg-white border-sky-200 text-slate-800';

  return (
    <div className={`flex items-center gap-3 sm:gap-4 ${className}`}>
      <div
        className={`relative shrink-0 rounded-full bg-[#F2F7FC] border-2 border-sky-200 overflow-hidden flex items-center justify-center shadow-[0_3px_0_rgba(14,116,144,0.12)] ${sizeClass} ${animClass}`}
      >
        <SafeImage
          src={GAME_ASSETS.robotByte}
          alt="Byte, your friendly robot guide"
          className="w-full h-full object-cover mix-blend-multiply scale-105"
          fallbackLabel="Byte"
        />
      </div>
      <div
        className={`relative rounded-2xl border-2 px-4 py-3 shadow-[0_3px_0_rgba(22,36,61,0.05)] transition-colors ${bubbleTint} ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
      >
        <div className="font-display font-semibold text-xs text-slate-500 mb-0.5">
          {speaker}
        </div>
        <p className="leading-snug font-semibold">{message}</p>
      </div>
    </div>
  );
}
