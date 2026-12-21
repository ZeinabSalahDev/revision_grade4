import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  ClassroomSettings,
  ClassifyQuestion,
  FillBlankQuestion,
  MatchQuestion,
  Question,
  QuestionType,
} from '../types/game';
import { getLevelById } from '../data/curriculum';
import { POINTS_PER_CORRECT, shuffleArray } from '../utils/gameLogic';
import { soundFX } from '../utils/audio';
import { RobotGuide, RobotMood } from './RobotGuide';

interface GameplayScreenProps {
  mode: 'level' | 'championship';
  title: string;
  levelId?: string;
  questions: Question[];
  soundMuted: boolean;
  classroom: ClassroomSettings;
  onToggleSound: () => void;
  onAwardTeamPoint: (points: number) => void;
  onAdvanceTeamTurn: () => void;
  onComplete: (summary: {
    firstTryCorrectIds: Set<string>;
    retriedCorrectIds: Set<string>;
    missedQuestions: Question[];
    totalMistakes: number;
  }) => void;
  onExit: () => void;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice',
  tf: 'True or False',
  fill: 'Fill in the Blank',
  match: 'Matching',
  classify: 'Sort into Groups',
  scenario: 'Real-Life Scenario',
};

const PAIR_COLORS = [
  'bg-sky-100 border-sky-400 text-sky-900',
  'bg-emerald-100 border-emerald-400 text-emerald-900',
  'bg-amber-100 border-amber-400 text-amber-900',
  'bg-indigo-100 border-indigo-400 text-indigo-900',
];

export function GameplayScreen({
  mode,
  title,
  levelId,
  questions,
  soundMuted,
  classroom,
  onToggleSound,
  onAwardTeamPoint,
  onAdvanceTeamTurn,
  onComplete,
  onExit,
}: GameplayScreenProps) {
  const [queue, setQueue] = useState<Question[]>(questions);
  const [index, setIndex] = useState(0);
  const [isRetryPhase, setIsRetryPhase] = useState(false);

  // Tracking accuracy on first try
  const [firstTryCorrectIds, setFirstTryCorrectIds] = useState<Set<string>>(() => new Set());
  const [retriedCorrectIds, setRetriedCorrectIds] = useState<Set<string>>(() => new Set());
  const [missedPool, setMissedPool] = useState<Question[]>([]);
  const [missedIdsOnce, setMissedIdsOnce] = useState<Set<string>>(() => new Set());
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [streak, setStreak] = useState(0);

  // Per-question answer state
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [teacherRevealed, setTeacherRevealed] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  // MCQ / TF / Fill selection state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Matching state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({}); // leftId -> rightId
  const [wrongMatchFlash, setWrongMatchFlash] = useState(false);
  const [matchHadMistake, setMatchHadMistake] = useState(false);

  // Classify state
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placedMap, setPlacedMap] = useState<Record<string, string>>({}); // itemId -> category

  const currentQuestion = queue[index];

  // Shuffle right-hand column once per matching question
  const shuffledRightPairs = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'match') return [];
    return shuffleArray(currentQuestion.pairs);
  }, [currentQuestion]);

  // Reset per-question interactive state
  const resetQuestionUI = useCallback(() => {
    setAnswered(false);
    setIsCorrect(false);
    setShowHint(false);
    setTeacherRevealed(false);
    setSelectedOption(null);
    setSelectedLeftId(null);
    setMatchedMap({});
    setWrongMatchFlash(false);
    setMatchHadMistake(false);
    setSelectedItemId(null);
    setPlacedMap({});
  }, []);

  const recordOutcome = useCallback(
    (correct: boolean) => {
      if (!currentQuestion || answered) return;
      setAnswered(true);
      setIsCorrect(correct);

      if (correct) {
        soundFX.playCorrect();
        setBurstKey((k) => k + 1);
        setStreak((s) => s + 1);
        if (!isRetryPhase) {
          setFirstTryCorrectIds((prev) => new Set(prev).add(currentQuestion.id));
          setSessionPoints((p) => p + POINTS_PER_CORRECT);
          if (classroom.teamsEnabled) {
            onAwardTeamPoint(POINTS_PER_CORRECT);
          }
        } else {
          setRetriedCorrectIds((prev) => new Set(prev).add(currentQuestion.id));
        }
      } else {
        soundFX.playWrong();
        setStreak(0);
        setTotalMistakes((m) => m + 1);
        if (!isRetryPhase) {
          setMissedIdsOnce((prev) => {
            const next = new Set(prev);
            next.add(currentQuestion.id);
            return next;
          });
          setMissedPool((prev) =>
            prev.some((q) => q.id === currentQuestion.id) ? prev : [...prev, currentQuestion],
          );
        }
      }
    },
    [currentQuestion, answered, isRetryPhase, classroom.teamsEnabled, onAwardTeamPoint],
  );

  const handleNext = useCallback(() => {
    soundFX.playClick();
    if (classroom.teamsEnabled && !isRetryPhase) {
      onAdvanceTeamTurn();
    }

    if (index < queue.length - 1) {
      setIndex((i) => i + 1);
      resetQuestionUI();
      return;
    }

    // End of main round: if students missed questions, launch Retry Round!
    if (!isRetryPhase && missedPool.length > 0) {
      setIsRetryPhase(true);
      setQueue(shuffleArray(missedPool));
      setIndex(0);
      resetQuestionUI();
      return;
    }

    // Finish session
    const allMissedObjects = questions.filter((q) => missedIdsOnce.has(q.id));
    onComplete({
      firstTryCorrectIds,
      retriedCorrectIds,
      missedQuestions: allMissedObjects,
      totalMistakes,
    });
  }, [
    index,
    queue.length,
    isRetryPhase,
    missedPool,
    questions,
    missedIdsOnce,
    firstTryCorrectIds,
    retriedCorrectIds,
    totalMistakes,
    classroom.teamsEnabled,
    onAdvanceTeamTurn,
    onComplete,
    resetQuestionUI,
  ]);

  // Keyboard shortcuts for laptops & interactive boards
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      if (e.key === 'Enter' && answered) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (answered) return;
      if (currentQuestion.type === 'mcq' || currentQuestion.type === 'scenario') {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          const opt = currentQuestion.options[num - 1];
          setSelectedOption(opt);
          recordOutcome(opt === currentQuestion.correctAnswer);
        }
      } else if (currentQuestion.type === 'tf') {
        if (e.key.toLowerCase() === 't') {
          setSelectedOption('true');
          recordOutcome(currentQuestion.correctAnswer === true);
        } else if (e.key.toLowerCase() === 'f') {
          setSelectedOption('false');
          recordOutcome(currentQuestion.correctAnswer === false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, answered, handleNext, recordOutcome]);

  if (!currentQuestion) return null;

  const progressPct = Math.round(((index + (answered ? 1 : 0)) / queue.length) * 100);
  const currentLessonInfo = getLevelById(currentQuestion.levelId);
  const activeTeam = classroom.teamsEnabled
    ? classroom.teams[classroom.activeTeamIndex % classroom.teams.length]
    : null;

  const large = classroom.largeText;

  // Robot mood & copy
  let robotMood: RobotMood = 'idle';
  let robotMsg = isRetryPhase
    ? 'Retry time! You saw this earlier — take your time and try again!'
    : currentQuestion.difficulty === 'Thinker'
      ? 'Ooh, a Thinker question! Read carefully before you choose.'
      : showHint && currentQuestion.hint
        ? `Hint: ${currentQuestion.hint}`
        : `Question ${index + 1} of ${queue.length}. You’ve got this!`;

  if (answered && isCorrect) {
    robotMood = streak >= 3 ? 'celebrate' : 'happy';
    robotMsg = isRetryPhase
      ? 'Awesome fix! You learned it!'
      : streak >= 3
        ? `Incredible ${streak} in a row! +${POINTS_PER_CORRECT} points!`
        : `Spot on! +${POINTS_PER_CORRECT} points!`;
  } else if (answered && !isCorrect) {
    robotMood = 'encouraging';
    robotMsg = isRetryPhase
      ? 'Good try! Read the explanation below carefully.'
      : 'Not quite! Read why below — you will get another chance to retry this one!';
  }

  // Handle Matching interactions
  const handleMatchLeftClick = (leftId: string) => {
    if (answered) return;
    if (matchedMap[leftId]) return;
    soundFX.playSelect();
    setSelectedLeftId(leftId);
  };

  const handleMatchRightClick = (rightId: string) => {
    if (answered || !selectedLeftId || currentQuestion.type !== 'match') return;
    // Check if rightId already matched
    if (Object.values(matchedMap).includes(rightId)) return;

    if (selectedLeftId === rightId) {
      soundFX.playCorrect();
      const next = { ...matchedMap, [selectedLeftId]: rightId };
      setMatchedMap(next);
      setSelectedLeftId(null);
      if (Object.keys(next).length === currentQuestion.pairs.length) {
        if (matchHadMistake && !isRetryPhase) {
          // Completed all pairs, but with an earlier wrong pairing — show feedback without first-try bonus
          setAnswered(true);
          setIsCorrect(true);
        } else {
          recordOutcome(true);
        }
      }
    } else {
      soundFX.playWrong();
      setWrongMatchFlash(true);
      setMatchHadMistake(true);
      setSelectedLeftId(null);
      if (!isRetryPhase) {
        setTotalMistakes((m) => m + 1);
        setMissedIdsOnce((prev) => new Set(prev).add(currentQuestion.id));
        setMissedPool((prev) =>
          prev.some((q) => q.id === currentQuestion.id) ? prev : [...prev, currentQuestion],
        );
      }
      setTimeout(() => setWrongMatchFlash(false), 550);
    }
  };

  // Handle Classify interactions
  const handlePlaceItem = (itemId: string, category: string) => {
    if (answered) return;
    soundFX.playSelect();
    setPlacedMap((prev) => ({ ...prev, [itemId]: category }));
    setSelectedItemId(null);
  };

  const handleCheckClassify = () => {
    if (currentQuestion.type !== 'classify' || answered) return;
    const allCorrect = currentQuestion.items.every(
      (item) => placedMap[item.id] === item.category,
    );
    recordOutcome(allCorrect);
  };

  const handleSkipRetry = () => {
    soundFX.playClick();
    const allMissedObjects = questions.filter((q) => missedIdsOnce.has(q.id));
    onComplete({
      firstTryCorrectIds,
      retriedCorrectIds,
      missedQuestions: allMissedObjects,
      totalMistakes,
    });
  };

  const renderMatchQuestion = (q: MatchQuestion) => {
    const pairIndexById = new Map(q.pairs.map((p, idx) => [p.id, idx]));
    const leftPairs = q.pairs;

    return (
      <div className="space-y-4">
        <p className="text-sm font-bold text-slate-500">
          Tap an item on the left, then tap its matching partner on the right.
          {wrongMatchFlash && (
            <span className="ml-2 text-red-600">Try a different pair!</span>
          )}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {leftPairs.map((pair) => {
              const matched = Boolean(matchedMap[pair.id]);
              const selected = selectedLeftId === pair.id;
              const pIdx = pairIndexById.get(pair.id) ?? 0;
              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={matched || answered}
                  onClick={() => handleMatchLeftClick(pair.id)}
                  className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 text-left font-bold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    matched
                      ? `${PAIR_COLORS[pIdx % PAIR_COLORS.length]} opacity-95`
                      : selected
                        ? 'bg-blue-600 border-blue-700 text-white shadow-[0_3px_0_#1D4ED8]'
                        : 'bg-white border-slate-200 hover:border-blue-400 text-slate-900'
                  } ${large ? 'text-lg' : 'text-sm sm:text-base'}`}
                >
                  <span>{pair.left}</span>
                  {matched && <span className="text-xs font-mono shrink-0">#{pIdx + 1}</span>}
                </button>
              );
            })}
          </div>
          <div className="space-y-2.5">
            {shuffledRightPairs.map((pair) => {
              const matched = Object.values(matchedMap).includes(pair.id);
              const pIdx = pairIndexById.get(pair.id) ?? 0;
              return (
                <button
                  key={`r-${pair.id}`}
                  type="button"
                  disabled={matched || answered || !selectedLeftId}
                  onClick={() => handleMatchRightClick(pair.id)}
                  className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 text-left font-semibold transition-all flex items-center justify-between gap-2 ${
                    matched
                      ? `${PAIR_COLORS[pIdx % PAIR_COLORS.length]} opacity-95`
                      : selectedLeftId
                        ? 'bg-sky-50 border-sky-300 hover:border-blue-500 text-slate-900 cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-700 cursor-default'
                  } ${large ? 'text-lg' : 'text-sm sm:text-base'}`}
                >
                  <span>{pair.right}</span>
                  {matched && <span className="text-xs font-mono shrink-0">#{pIdx + 1}</span>}
                </button>
              );
            })}
          </div>
        </div>
        {!answered && (
          <div className="text-xs font-bold text-slate-500">
            Matched {Object.keys(matchedMap).length} of {q.pairs.length} pairs
          </div>
        )}
      </div>
    );
  };

  const renderClassifyQuestion = (q: ClassifyQuestion) => {
    const unplaced = q.items.filter((item) => !placedMap[item.id]);
    const allPlaced = unplaced.length === 0;

    return (
      <div className="space-y-5">
        <p className="text-sm font-bold text-slate-500">
          Tap an item chip, then tap the group where it belongs. Tap a placed item to move it back.
        </p>

        {/* Unplaced items tray */}
        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 min-h-[68px] flex flex-wrap gap-2 items-center">
          {unplaced.length === 0 ? (
            <span className="text-sm font-bold text-emerald-700">
              All items placed! Click &ldquo;Check My Sorting&rdquo; below.
            </span>
          ) : (
            unplaced.map((item) => {
              const selected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundFX.playSelect();
                    setSelectedItemId(selected ? null : item.id);
                  }}
                  className={`px-4 py-2.5 rounded-xl border-2 font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-blue-600 border-blue-700 text-white scale-105 shadow-sm'
                      : 'bg-white border-slate-300 hover:border-blue-400 text-slate-900'
                  } ${large ? 'text-base sm:text-lg' : 'text-sm'}`}
                >
                  {item.label}
                </button>
              );
            })
          )}
        </div>

        {/* Category Bins */}
        <div
          className={`grid gap-3 ${
            q.categories.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {q.categories.map((cat) => {
            const itemsHere = q.items.filter((i) => placedMap[i.id] === cat);
            return (
              <div
                key={cat}
                onClick={() => {
                  if (selectedItemId && !answered) {
                    handlePlaceItem(selectedItemId, cat);
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && selectedItemId && !answered) {
                    e.preventDefault();
                    handlePlaceItem(selectedItemId, cat);
                  }
                }}
                className={`rounded-2xl border-2 p-4 min-h-[120px] transition-colors flex flex-col gap-2.5 ${
                  selectedItemId && !answered
                    ? 'bg-sky-50 border-blue-400 border-dashed cursor-pointer hover:bg-sky-100'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="font-display font-bold text-slate-900 text-base border-b border-slate-100 pb-1.5 flex items-center justify-between">
                  <span>{cat}</span>
                  {selectedItemId && !answered && (
                    <span className="text-xs font-sans font-bold text-blue-600">Tap to drop</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {itemsHere.map((item) => {
                    const wrongChoice = answered && item.category !== cat;
                    const rightChoice = answered && item.category === cat;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={answered}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (answered) return;
                          soundFX.playSelect();
                          setPlacedMap((prev) => {
                            const next = { ...prev };
                            delete next[item.id];
                            return next;
                          });
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-default ${
                          wrongChoice
                            ? 'bg-red-100 border-red-400 text-red-900'
                            : rightChoice
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                              : 'bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100'
                        }`}
                      >
                        <span>{item.label}</span>
                        {rightChoice && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                        {wrongChoice && <XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Correct grouping summary if answered incorrectly */}
        {answered && !isCorrect && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-950 space-y-1">
            <div className="font-bold">Correct groups:</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {q.categories.map((cat) => (
                <span key={cat}>
                  <strong>{cat}:</strong>{' '}
                  {q.items
                    .filter((i) => i.category === cat)
                    .map((i) => i.label)
                    .join(', ')}
                </span>
              ))}
            </div>
          </div>
        )}

        {!answered && (
          <button
            type="button"
            disabled={!allPlaced}
            onClick={handleCheckClassify}
            className="btn-bevel-primary px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-base cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
          >
            Check My Sorting
          </button>
        )}
      </div>
    );
  };

  const renderFillQuestion = (q: FillBlankQuestion) => {
    const parts = q.sentence.split('____');
    return (
      <div className="space-y-5">
        <div
          className={`p-5 sm:p-6 rounded-2xl bg-sky-50 border-2 border-sky-200 font-bold text-slate-900 leading-relaxed ${
            large ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          <span>{parts[0]}</span>
          <span
            className={`inline-block min-w-[110px] mx-1.5 px-3 py-0.5 rounded-xl border-2 border-dashed text-center align-baseline ${
              answered
                ? isCorrect
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900 border-solid'
                  : 'bg-red-100 border-red-400 text-red-900 border-solid'
                : selectedOption
                  ? 'bg-blue-100 border-blue-500 text-blue-900 border-solid'
                  : 'bg-white border-sky-400 text-sky-500'
            }`}
          >
            {selectedOption ?? '________'}
          </span>
          <span>{parts[1] ?? ''}</span>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-500">Tap a word to fill in the blank:</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {q.wordBank.map((word) => {
              const chosen = selectedOption === word;
              const isAnswer = word === q.correctAnswer;
              let style =
                'bg-white border-slate-200 hover:border-blue-400 text-slate-900';
              if (answered) {
                if (isAnswer) {
                  style = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                } else if (chosen && !isAnswer) {
                  style = 'bg-red-100 border-red-400 text-red-950';
                } else {
                  style = 'bg-slate-50 border-slate-200 text-slate-400';
                }
              }
              return (
                <button
                  key={word}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setSelectedOption(word);
                    recordOutcome(word === q.correctAnswer);
                  }}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border-2 font-display font-bold transition-all cursor-pointer disabled:cursor-default ${style} ${
                    large ? 'text-xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5 animate-slide-up">
      {/* Top Quiz HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Exit to Map</span>
        </button>

        <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
          {mode === 'championship' && (
            <span className="inline-flex items-center gap-1 text-amber-700">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              Final Exam
            </span>
          )}
          <span className="font-mono tabular-nums text-blue-700">{sessionPoints} pts</span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Classroom Team Turn Bar */}
      {classroom.teamsEnabled && activeTeam && (
        <div className="card-storybook rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <span
              className="w-3.5 h-3.5 rounded-full"
              style={{ backgroundColor: activeTeam.color }}
              aria-hidden="true"
            />
            <span>Current Turn: {activeTeam.name}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {classroom.teams.map((t, i) => (
              <span
                key={t.id}
                className={`text-xs sm:text-sm font-mono tabular-nums font-bold px-2.5 py-1 rounded-lg ${
                  i === classroom.activeTeamIndex % classroom.teams.length
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {t.name}: {t.score}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Progress Bar Card */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600">
          <span className="truncate">
            {isRetryPhase ? 'Retry Round · Missed Questions' : title}
          </span>
          <span className="font-mono tabular-nums shrink-0">
            {index + 1} / {queue.length}
          </span>
        </div>
        <div className="w-full h-3.5 rounded-full bg-white border border-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isRetryPhase
                ? 'bg-amber-400'
                : mode === 'championship'
                  ? 'bg-gradient-to-r from-amber-400 to-blue-600'
                  : 'bg-blue-600'
            }`}
            style={{ width: `${Math.max(progressPct, 4)}%` }}
          />
        </div>
      </div>

      {/* Main Interactive Question Stage */}
      <div className="relative card-storybook rounded-3xl p-5 sm:p-8 space-y-6 overflow-hidden">
        {/* Subtle confetti burst on correct answer */}
        {answered && isCorrect && (
          <div
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 flex justify-around overflow-hidden"
          >
            {['bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-indigo-400', 'bg-amber-300', 'bg-teal-400'].map(
              (c, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-sm ${c} animate-confetti`}
                  style={{ animationDelay: `${i * 45}ms` }}
                />
              ),
            )}
          </div>
        )}

        {/* Question metadata (unboxed clean text) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className={isRetryPhase ? 'text-amber-700' : 'text-blue-700'}>
              {TYPE_LABELS[currentQuestion.type]}
            </span>
            {currentQuestion.difficulty === 'Thinker' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-indigo-700">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Thinker Challenge
                </span>
              </>
            )}
            {mode === 'championship' && currentLessonInfo && (
              <>
                <span aria-hidden="true">·</span>
                <span>{currentLessonInfo.shortTitle}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {currentQuestion.hint && !answered && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playSelect();
                  setShowHint(true);
                }}
                className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" aria-hidden="true" />
                <span>Hint</span>
              </button>
            )}
            {classroom.enabled && !answered && (
              <button
                type="button"
                onClick={() => {
                  setTeacherRevealed(true);
                  recordOutcome(false);
                }}
                className="inline-flex items-center gap-1 text-indigo-700 hover:text-indigo-800 cursor-pointer"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Reveal Answer</span>
              </button>
            )}
          </div>
        </div>

        {/* Scenario Story Box */}
        {currentQuestion.type === 'scenario' && currentQuestion.scenario && (
          <div
            className={`p-4 sm:p-5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-semibold leading-relaxed ${
              large ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
            }`}
          >
            <div className="text-xs font-bold text-indigo-700 mb-1">Real-Life Situation</div>
            {currentQuestion.scenario}
          </div>
        )}

        {/* Question Prompt */}
        <h2
          className={`font-display font-bold text-slate-900 leading-snug text-balance ${
            large ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {currentQuestion.prompt}
        </h2>

        {/* Question Input Area */}
        {(currentQuestion.type === 'mcq' || currentQuestion.type === 'scenario') && (
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((option, optIdx) => {
              const chosen = selectedOption === option;
              const isAnswer = option === currentQuestion.correctAnswer;
              let btnStyle =
                'bg-white border-slate-200 hover:border-blue-400 hover:bg-sky-50/50 text-slate-900 shadow-[0_3px_0_rgba(22,36,61,0.06)]';
              if (answered) {
                if (isAnswer) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                } else if (chosen && !isAnswer) {
                  btnStyle = 'bg-red-50 border-red-400 text-red-950';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${optIdx}`}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setSelectedOption(option);
                    recordOutcome(option === currentQuestion.correctAnswer);
                  }}
                  className={`w-full min-h-[58px] px-4 py-3.5 rounded-2xl border-2 text-left font-bold flex items-center gap-3.5 transition-all cursor-pointer disabled:cursor-default ${btnStyle} ${
                    large ? 'text-lg sm:text-xl' : 'text-base'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl shrink-0 font-display text-sm font-bold flex items-center justify-center ${
                      answered && isAnswer
                        ? 'bg-emerald-500 text-white'
                        : answered && chosen && !isAnswer
                          ? 'bg-red-500 text-white'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {['A', 'B', 'C', 'D'][optIdx] ?? optIdx + 1}
                  </span>
                  <span className="flex-1 leading-snug">{option}</span>
                  {answered && isAnswer && (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  {answered && chosen && !isAnswer && (
                    <XCircle className="w-6 h-6 text-red-600 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {currentQuestion.type === 'tf' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'True', val: true },
              { label: 'False', val: false },
            ].map((choice) => {
              const keyStr = String(choice.val);
              const chosen = selectedOption === keyStr;
              const isAnswer = currentQuestion.correctAnswer === choice.val;
              let style =
                choice.val
                  ? 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-slate-900 shadow-[0_3px_0_rgba(22,36,61,0.06)]'
                  : 'bg-white border-slate-200 hover:border-rose-400 hover:bg-rose-50/40 text-slate-900 shadow-[0_3px_0_rgba(22,36,61,0.06)]';
              if (answered) {
                if (isAnswer) {
                  style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                } else if (chosen && !isAnswer) {
                  style = 'bg-red-50 border-red-400 text-red-950';
                } else {
                  style = 'bg-slate-50 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={choice.label}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setSelectedOption(keyStr);
                    recordOutcome(currentQuestion.correctAnswer === choice.val);
                  }}
                  className={`min-h-[84px] rounded-2xl border-2 font-display font-bold flex items-center justify-center gap-3 transition-all cursor-pointer disabled:cursor-default ${style} ${
                    large ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                  }`}
                >
                  {choice.val ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-7 h-7 text-rose-600" aria-hidden="true" />
                  )}
                  <span>{choice.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {currentQuestion.type === 'fill' && renderFillQuestion(currentQuestion)}
        {currentQuestion.type === 'match' && renderMatchQuestion(currentQuestion)}
        {currentQuestion.type === 'classify' && renderClassifyQuestion(currentQuestion)}

        {/* Instant Feedback Panel */}
        {answered && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="space-y-1">
              <div className="font-display text-lg font-bold flex items-center gap-2">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>{isRetryPhase ? 'Great Retry!' : 'Awesome! Correct Answer'}</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
                    <span>{teacherRevealed ? 'Answer Revealed' : 'Not Quite — Let’s Learn!'}</span>
                  </>
                )}
              </div>
              <p className={`font-semibold leading-snug ${large ? 'text-base sm:text-lg' : 'text-sm sm:text-base'}`}>
                {currentQuestion.explanation}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={`btn-bevel-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-display font-bold text-base whitespace-nowrap shrink-0 cursor-pointer ${
                isCorrect
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              <span>
                {index < queue.length - 1
                  ? 'Next Question'
                  : !isRetryPhase && missedPool.length > 0
                    ? `Retry ${missedPool.length} Missed`
                    : 'See Results'}
              </span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Robot Guide Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <RobotGuide mood={robotMood} message={robotMsg} size="sm" compact />
        {isRetryPhase && (
          <button
            type="button"
            onClick={handleSkipRetry}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
          >
            Finish &amp; view results
          </button>
        )}
      </div>

      {/* Level ID reference kept used cleanly */}
      {levelId && !isRetryPhase && mode === 'level' && (
        <div className="text-center text-xs font-semibold text-slate-400">
          Keyboard tips: press 1–4 for choices, T/F for True or False, Enter for Next
        </div>
      )}
    </div>
  );
}
