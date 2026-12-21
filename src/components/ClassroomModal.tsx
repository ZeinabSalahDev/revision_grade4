import { useState } from 'react';
import { Plus, RotateCcw, Trash2, Users, X } from 'lucide-react';
import { ClassroomSettings, ClassroomTeam } from '../types/game';
import { soundFX } from '../utils/audio';

interface ClassroomModalProps {
  open: boolean;
  playerName: string;
  settings: ClassroomSettings;
  onClose: () => void;
  onUpdatePlayerName: (name: string) => void;
  onUpdateSettings: (next: ClassroomSettings) => void;
  onResetProgress: () => void;
}

const TEAM_COLORS = ['#0D9488', '#4F46E5', '#D97706', '#DC2626'];

export function ClassroomModal({
  open,
  playerName,
  settings,
  onClose,
  onUpdatePlayerName,
  onUpdateSettings,
  onResetProgress,
}: ClassroomModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const updateField = <K extends keyof ClassroomSettings>(key: K, value: ClassroomSettings[K]) => {
    soundFX.playSelect();
    onUpdateSettings({
      ...settings,
      enabled: true,
      [key]: value,
    });
  };

  const addTeam = () => {
    if (settings.teams.length >= 4) return;
    soundFX.playClick();
    const idx = settings.teams.length;
    const nextTeam: ClassroomTeam = {
      id: `t-${Date.now()}`,
      name: `Team ${idx + 1}`,
      color: TEAM_COLORS[idx % TEAM_COLORS.length],
      score: 0,
    };
    onUpdateSettings({
      ...settings,
      enabled: true,
      teamsEnabled: true,
      teams: [...settings.teams, nextTeam],
    });
  };

  const removeTeam = (id: string) => {
    if (settings.teams.length <= 2) return;
    soundFX.playClick();
    const nextTeams = settings.teams.filter((t) => t.id !== id);
    onUpdateSettings({
      ...settings,
      teams: nextTeams,
      activeTeamIndex: 0,
    });
  };

  const updateTeamName = (id: string, name: string) => {
    onUpdateSettings({
      ...settings,
      teams: settings.teams.map((t) => (t.id === id ? { ...t, name } : t)),
    });
  };

  const resetTeamScores = () => {
    soundFX.playClick();
    onUpdateSettings({
      ...settings,
      activeTeamIndex: 0,
      teams: settings.teams.map((t) => ({ ...t, score: 0 })),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="classroom-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border-2 border-slate-200 shadow-2xl p-6 space-y-6 animate-pop-in">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="classroom-modal-title"
              className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2"
            >
              <Users className="w-6 h-6 text-indigo-600" aria-hidden="true" />
              <span>Classroom &amp; Explorer Settings</span>
            </h2>
            <p className="text-sm text-slate-600 font-semibold">
              Set up the game for solo practice or whole-class projection.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            aria-label="Close settings"
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Explorer Name */}
        <div className="space-y-2">
          <label htmlFor="explorer-name-input" className="block text-sm font-bold text-slate-800">
            Student or Class Name
          </label>
          <input
            id="explorer-name-input"
            type="text"
            value={playerName}
            maxLength={32}
            onChange={(e) => onUpdatePlayerName(e.target.value)}
            placeholder="e.g., Grade 4A Explorers"
            className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none font-bold text-slate-900"
          />
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900 text-sm">Unlock All Lessons (Teacher Mode)</div>
              <div className="text-xs text-slate-600 font-semibold">
                Jump directly to any lesson or the Final Championship during class revision.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.unlockAllLevels}
              onChange={(e) => updateField('unlockAllLevels', e.target.checked)}
              className="w-5 h-5 accent-indigo-600 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900 text-sm">Large Classroom Text</div>
              <div className="text-xs text-slate-600 font-semibold">
                Enlarges questions and answer buttons for smartboards and projectors.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.largeText}
              onChange={(e) => updateField('largeText', e.target.checked)}
              className="w-5 h-5 accent-indigo-600 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900 text-sm">Classroom Teams Scoreboard</div>
              <div className="text-xs text-slate-600 font-semibold">
                Take turns answering in 2–4 teams with live points shown during gameplay.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.teamsEnabled}
              onChange={(e) => updateField('teamsEnabled', e.target.checked)}
              className="w-5 h-5 accent-indigo-600 cursor-pointer shrink-0"
            />
          </label>
        </div>

        {/* Team list */}
        {settings.teamsEnabled && (
          <div className="space-y-3 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-slate-900">Teams</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetTeamScores}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Reset Scores
                </button>
                {settings.teams.length < 4 && (
                  <button
                    type="button"
                    onClick={addTeam}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Team</span>
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {settings.teams.map((team) => (
                <div key={team.id} className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: team.color }}
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={team.name}
                    maxLength={24}
                    onChange={(e) => updateTeamName(team.id, e.target.value)}
                    aria-label={`Team name ${team.name}`}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-sm text-slate-900"
                  />
                  <span className="font-mono text-xs font-bold text-slate-600 tabular-nums w-14 text-right">
                    {team.score} pts
                  </span>
                  {settings.teams.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeTeam(team.id)}
                      aria-label={`Remove ${team.name}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reset Progress */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setConfirmReset(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset All Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-red-700">Erase all stars &amp; scores?</span>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onResetProgress();
                  setConfirmReset(false);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="btn-bevel-primary px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
