/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  buildChampionshipQuestions,
  getLevelById,
} from './data/curriculum';
import {
  ClassroomSettings,
  PlayerProgress,
  Question,
  Screen,
  SessionResult,
  WorldId,
} from './types/game';
import {
  applySessionResultToProgress,
  createDefaultProgress,
  loadProgress,
  prepareQuestion,
  saveProgress,
  shuffleArray,
} from './utils/gameLogic';
import { soundFX } from './utils/audio';
import { TopBar } from './components/TopBar';
import { HomeScreen } from './components/HomeScreen';
import { InstructionsScreen } from './components/InstructionsScreen';
import { AdventureMap } from './components/AdventureMap';
import { BadgesScreen } from './components/BadgesScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { ClassroomModal } from './components/ClassroomModal';

interface ActiveSession {
  key: number;
  mode: 'level' | 'championship';
  levelId?: string;
  title: string;
  questions: Question[];
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>('world1');
  const [classroomOpen, setClassroomOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);

  // Sync mute preference to audio engine and persist progress to localStorage
  useEffect(() => {
    soundFX.muted = progress.soundMuted;
    saveProgress(progress);
  }, [progress]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (target: Screen) => {
    setScreen(target);
    scrollTop();
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const nextMuted = !prev.soundMuted;
      soundFX.muted = nextMuted;
      if (!nextMuted) soundFX.playClick();
      return { ...prev, soundMuted: nextMuted };
    });
  };

  const handleStartLevel = (levelId: string) => {
    const level = getLevelById(levelId);
    if (!level) return;
    setSelectedWorldId(level.worldId);
    const randomized = shuffleArray(level.questions).map(prepareQuestion);
    setActiveSession({
      key: Date.now(),
      mode: 'level',
      levelId: level.id,
      title: `Lesson ${level.order}: ${level.title}`,
      questions: randomized,
    });
    setLastResult(null);
    setScreen('gameplay');
    scrollTop();
  };

  const handleStartChampionship = () => {
    const randomized = buildChampionshipQuestions(shuffleArray).map(prepareQuestion);
    setActiveSession({
      key: Date.now(),
      mode: 'championship',
      title: 'Final Championship Challenge',
      questions: randomized,
    });
    setLastResult(null);
    setScreen('gameplay');
    scrollTop();
  };

  const handleRetryMissed = () => {
    if (!lastResult || lastResult.missedQuestions.length === 0) return;
    const randomized = shuffleArray(lastResult.missedQuestions).map(prepareQuestion);
    setActiveSession({
      key: Date.now(),
      mode: 'level',
      levelId: lastResult.levelId,
      title: `Practice Missed · ${lastResult.title}`,
      questions: randomized,
    });
    setScreen('gameplay');
    scrollTop();
  };

  const handleSessionComplete = (summary: {
    firstTryCorrectIds: Set<string>;
    retriedCorrectIds: Set<string>;
    missedQuestions: Question[];
    totalMistakes: number;
  }) => {
    if (!activeSession) return;
    const { updated, result } = applySessionResultToProgress(progress, {
      mode: activeSession.mode,
      levelId: activeSession.levelId,
      questions: activeSession.questions,
      firstTryCorrectIds: summary.firstTryCorrectIds,
      retriedCorrectIds: summary.retriedCorrectIds,
      missedQuestions: summary.missedQuestions,
      totalMistakes: summary.totalMistakes,
    });
    setProgress(updated);
    setLastResult(result);
    if (activeSession.mode === 'championship' && result.passed) {
      soundFX.playChampionshipFanfare();
    } else if (result.passed) {
      soundFX.playLevelComplete(result.starsEarned);
    } else {
      soundFX.playWrong();
    }
    setScreen('results');
    scrollTop();
  };

  const handleAwardTeamPoint = (points: number) => {
    setProgress((prev) => {
      if (!prev.classroom.teamsEnabled) return prev;
      const idx = prev.classroom.activeTeamIndex % prev.classroom.teams.length;
      const teams = prev.classroom.teams.map((t, i) =>
        i === idx ? { ...t, score: t.score + points } : t,
      );
      return { ...prev, classroom: { ...prev.classroom, teams } };
    });
  };

  const handleAdvanceTeamTurn = () => {
    setProgress((prev) => {
      if (!prev.classroom.teamsEnabled) return prev;
      return {
        ...prev,
        classroom: {
          ...prev.classroom,
          activeTeamIndex: (prev.classroom.activeTeamIndex + 1) % prev.classroom.teams.length,
        },
      };
    });
  };

  const handleUpdateClassroom = (next: ClassroomSettings) => {
    setProgress((prev) => ({ ...prev, classroom: next }));
  };

  const handleResetProgress = () => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    setLastResult(null);
    setActiveSession(null);
    setScreen('home');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        currentScreen={screen}
        onNavigate={handleNavigate}
        onStartChampionship={handleStartChampionship}
      />

      <main className="flex-1 pb-12">
        {screen === 'home' && (
          <HomeScreen
            progress={progress}
            onPlayMap={(worldId) => {
              if (worldId) setSelectedWorldId(worldId);
              handleNavigate('map');
            }}
            onOpenInstructions={() => handleNavigate('instructions')}
            onOpenBadges={() => handleNavigate('badges')}
            onOpenClassroom={() => setClassroomOpen(true)}
            onStartChampionship={handleStartChampionship}
            onToggleSound={handleToggleSound}
          />
        )}

        {screen === 'instructions' && (
          <InstructionsScreen onBackToMap={() => handleNavigate('map')} />
        )}

        {screen === 'map' && (
          <AdventureMap
            progress={progress}
            selectedWorldId={selectedWorldId}
            onChangeWorld={setSelectedWorldId}
            onSelectLevel={handleStartLevel}
            onStartChampionship={handleStartChampionship}
            onOpenClassroom={() => setClassroomOpen(true)}
          />
        )}

        {screen === 'badges' && (
          <BadgesScreen
            progress={progress}
            onGoToMap={() => handleNavigate('map')}
          />
        )}

        {screen === 'gameplay' && activeSession && (
          <GameplayScreen
            key={activeSession.key}
            mode={activeSession.mode}
            title={activeSession.title}
            levelId={activeSession.levelId}
            questions={activeSession.questions}
            soundMuted={progress.soundMuted}
            classroom={progress.classroom}
            onToggleSound={handleToggleSound}
            onAwardTeamPoint={handleAwardTeamPoint}
            onAdvanceTeamTurn={handleAdvanceTeamTurn}
            onComplete={handleSessionComplete}
            onExit={() => handleNavigate('map')}
          />
        )}

        {screen === 'results' && lastResult && (
          <ResultsScreen
            result={lastResult}
            onReplay={() => {
              if (lastResult.mode === 'championship') {
                handleStartChampionship();
              } else if (lastResult.levelId) {
                handleStartLevel(lastResult.levelId);
              } else {
                handleNavigate('map');
              }
            }}
            onRetryMissed={handleRetryMissed}
            onNextLevel={handleStartLevel}
            onStartChampionship={handleStartChampionship}
            onBackToMap={() => handleNavigate('map')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 py-4 px-4 text-center text-xs font-semibold text-slate-500">
        ICT Champions: The Great Knowledge Adventure · Grade 4 First Term · World 1 &amp; World 2 + Practical Project
      </footer>

      <ClassroomModal
        open={classroomOpen}
        playerName={progress.playerName}
        settings={progress.classroom}
        onClose={() => setClassroomOpen(false)}
        onUpdatePlayerName={(name) =>
          setProgress((prev) => ({ ...prev, playerName: name }))
        }
        onUpdateSettings={handleUpdateClassroom}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
