import { Trophy } from 'lucide-react';
import { Screen } from '../types/game';
import { soundFX } from '../utils/audio';

interface TopBarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onStartChampionship: () => void;
}

export function TopBar({ currentScreen, onNavigate, onStartChampionship }: TopBarProps) {
  const navItems: { id: Screen; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'map', label: 'Map' },
    { id: 'badges', label: 'Badges' },
    { id: 'instructions', label: 'How to Play' },
  ];

  const handleNav = (id: Screen) => {
    soundFX.playClick();
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-lg cursor-pointer"
        >
          ICT Champions
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active =
              currentScreen === item.id ||
              (item.id === 'map' && currentScreen === 'gameplay');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-bold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  active
                    ? 'text-blue-700 border-blue-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onStartChampionship();
          }}
          className="btn-bevel-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Championship</span>
        </button>
      </div>

      {/* Compact mobile nav strip */}
      <nav
        className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 h-11 bg-white"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const active =
            currentScreen === item.id ||
            (item.id === 'map' && currentScreen === 'gameplay');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`text-xs font-bold whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'text-blue-700 bg-blue-50'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
