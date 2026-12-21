import { ArrowLeft, CheckCircle2, HelpCircle, Link2, Layers, ListChecks, MessageSquare, Star, Trophy, Users } from 'lucide-react';
import { RobotGuide } from './RobotGuide';
import { soundFX } from '../utils/audio';

interface InstructionsScreenProps {
  onBackToMap: () => void;
}

export function InstructionsScreen({ onBackToMap }: InstructionsScreenProps) {
  const questionTypes = [
    {
      icon: ListChecks,
      title: 'Multiple Choice',
      desc: 'Pick the best answer out of 4 choices. Keys 1–4 work on keyboards too!',
    },
    {
      icon: CheckCircle2,
      title: 'True or False',
      desc: 'Decide if a fact from the lesson is true or false.',
    },
    {
      icon: HelpCircle,
      title: 'Fill in the Blank',
      desc: 'Tap the right word from the word bank to complete the sentence.',
    },
    {
      icon: Link2,
      title: 'Matching',
      desc: 'Tap one item on the left, then tap its matching partner on the right.',
    },
    {
      icon: Layers,
      title: 'Classification',
      desc: 'Sort items into the right groups, like Input vs. Output or Strong vs. Weak.',
    },
    {
      icon: MessageSquare,
      title: 'Real-Life Scenarios',
      desc: 'Help a Grade 4 friend solve a real tech or online safety problem.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-slide-up">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          How to Play ICT Champions
        </h1>
        <p className="text-base text-slate-600 font-semibold">
          Everything you need to become a Grade 4 Tech Explorer!
        </p>
      </div>

      <RobotGuide
        mood="happy"
        size="md"
        message="Each lesson has 9 fun questions in a mixed order. Answer carefully on your first try to earn 10 points each — and zero mistakes earns a +20 point bonus!"
      />

      {/* Scoring & Stars */}
      <section className="card-storybook rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Star className="w-6 h-6 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span>Points, Stars, and Unlocking Levels</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-base font-semibold text-slate-700">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-display text-lg text-blue-700">10 Points per First-Try Correct</div>
            <p className="text-sm text-slate-600">
              Every question answered right on the first try awards 10 points.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-display text-lg text-emerald-700">+20 Zero-Mistakes Bonus</div>
            <p className="text-sm text-slate-600">
              Finish a lesson with zero mistakes for a bonus! Championship gives +50 bonus.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-display text-lg text-amber-700">70% Unlocks the Next Level</div>
            <p className="text-sm text-slate-600">
              70% = 1 Star · 80% = 2 Stars · 95–100% = 3 Stars!
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-display text-lg text-indigo-700">Retry Missed Questions</div>
            <p className="text-sm text-slate-600">
              Any question you miss comes back in a quick retry round so you truly learn it.
            </p>
          </div>
        </div>
      </section>

      {/* Question Types */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          6 Fun Question Challenges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {questionTypes.map((qt) => {
            const Icon = qt.icon;
            return (
              <div key={qt.title} className="card-storybook rounded-2xl p-4 space-y-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{qt.title}</h3>
                <p className="text-sm text-slate-600 font-semibold leading-snug">{qt.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teacher Classroom Tips */}
      <section className="card-storybook rounded-3xl p-6 space-y-3 bg-indigo-50/50 border-indigo-200">
        <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-6 h-6 text-indigo-600" aria-hidden="true" />
          <span>For Teachers &amp; Interactive Screens</span>
        </h2>
        <ul className="space-y-2 text-sm sm:text-base font-semibold text-slate-700 list-disc pl-5">
          <li>Open <strong>Classroom Setup</strong> on the Home or Map screen to unlock all 12 lessons for instant review.</li>
          <li>Turn on <strong>Large Classroom Text</strong> so students in the back row can read every question easily.</li>
          <li>Enable <strong>Classroom Teams</strong> (2–4 teams) to take turns answering on the smartboard and track team points live.</li>
          <li>Use the <strong>Sound On / Muted</strong> switch anytime you need quiet classroom play.</li>
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onBackToMap();
          }}
          className="btn-bevel-primary inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-base cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Go to Adventure Map</span>
        </button>
        <div className="inline-flex items-center gap-2 text-sm font-bold text-amber-700">
          <Trophy className="w-4 h-4" aria-hidden="true" />
          <span>All progress saves automatically on this device</span>
        </div>
      </div>
    </div>
  );
}
