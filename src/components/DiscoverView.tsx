import React, { useState } from 'react';
import { ArrowRight, Check, Loader2, Sparkles } from 'lucide-react';
import type { AcademicStage, CareerPathOption, StudentProfile } from '../types/career';

interface DiscoverViewProps {
  profile: StudentProfile;
  selectedCareer: CareerPathOption;
  discoveredPaths: CareerPathOption[];
  isRunningDiscovery: boolean;
  isAdoptingPath: boolean;
  discoveryError: string | null;
  showIntakePanel: boolean;
  onToggleIntakePanel: (open: boolean) => void;
  onRunDiscovery: (input: {
    name: string;
    location: string;
    stage: AcademicStage;
    interests: string[];
    strengths: string[];
    constraints: string;
    workStyle: string;
    weeklyHours: number;
    promptNote: string;
  }) => Promise<void>;
  onAdoptPath: (path: CareerPathOption) => Promise<void>;
}

const STAGES: AcademicStage[] = [
  'Class 10 Completed',
  'Class 11-12 / Intermediate',
  'College Year 1-2',
  'College Year 3-4',
];

const INTEREST_PRESETS = [
  'Logic Puzzles',
  'Mobile Apps',
  'AI & Automation',
  'Visual Design',
  'Hardware & IoT',
  'Math & Finance',
  'Healthcare Tech',
  'Gaming Systems',
];

const STRENGTH_PRESETS = [
  'Analytical Thinking',
  'Visual Creativity',
  'Fast Self-Learner',
  'Writing & Presenting',
  'Hands-on Tinkering',
  'Team Coordination',
];

export function DiscoverView({
  profile,
  selectedCareer,
  discoveredPaths,
  isRunningDiscovery,
  isAdoptingPath,
  discoveryError,
  showIntakePanel,
  onToggleIntakePanel,
  onRunDiscovery,
  onAdoptPath,
}: DiscoverViewProps) {
  const [name, setName] = useState(profile.name);
  const [location, setLocation] = useState(profile.location);
  const [stage, setStage] = useState<AcademicStage>(profile.stage);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(profile.interests);
  const [selectedStrengths, setSelectedStrengths] = useState<string[]>(profile.strengths);
  const [weeklyHours, setWeeklyHours] = useState<number>(profile.weeklyHours);
  const [constraints, setConstraints] = useState(profile.constraints);
  const [promptNote, setPromptNote] = useState(
    'I am confused about what to choose next and want a practical step-by-step plan from where I am today.'
  );

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRunDiscovery({
      name: name.trim() || 'Student Explorer',
      location: location.trim() || 'Hyderabad, India',
      stage,
      interests: selectedInterests,
      strengths: selectedStrengths,
      constraints,
      workStyle: 'Hands-on building paired with structured weekly study',
      weeklyHours,
      promptNote,
    });
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-blue-700">01. Discover Your Career</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight text-balance">
              Turn uncertainty after Class 10 or college into a clear, personalized path.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Instead of guessing between MPC, BiPC, MEC, or dozens of disconnected tutorials, explore paths matched to your real interests, weekly hours, and stage.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleIntakePanel(!showIntakePanel)}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {showIntakePanel ? 'Hide Assessment Form' : 'Customize Student Assessment'}
            </button>
          </div>
        </div>

        {showIntakePanel && (
          <form onSubmit={handleSubmit} className="mt-8 pt-8 border-t border-slate-200 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Student Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  placeholder="e.g., Karthik Rao"
                />
              </div>
              <div>
                <label htmlFor="student-stage" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current Academic Stage
                </label>
                <select
                  id="student-stage"
                  value={stage}
                  onChange={(e) => setStage(e.target.value as AcademicStage)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="student-hours" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Weekly Self-Learning Budget ({weeklyHours} hrs/week)
                </label>
                <input
                  id="student-hours"
                  type="range"
                  min={3}
                  max={25}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-blue-700 mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  What sparks your curiosity?
                </span>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_PRESETS.map((interest) => {
                    const active = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleItem(selectedInterests, setSelectedInterests, interest)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          active
                            ? 'bg-blue-50 border-blue-700 text-blue-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Your natural strengths
                </span>
                <div className="flex flex-wrap gap-2">
                  {STRENGTH_PRESETS.map((strength) => {
                    const active = selectedStrengths.includes(strength);
                    return (
                      <button
                        key={strength}
                        type="button"
                        onClick={() => toggleItem(selectedStrengths, setSelectedStrengths, strength)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          active
                            ? 'bg-blue-50 border-blue-700 text-blue-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {strength}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div>
                <label htmlFor="student-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Describe your confusion or dream in your own words
                </label>
                <textarea
                  id="student-note"
                  rows={3}
                  value={promptNote}
                  onChange={(e) => setPromptNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  placeholder="e.g., I just finished Class 10. I enjoy maths and solving puzzles, hate rote memorization, and want to build useful apps."
                />
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="student-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City / Context
                  </label>
                  <input
                    id="student-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label htmlFor="student-constraints" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Constraints (exams, budget, commute)
                  </label>
                  <input
                    id="student-constraints"
                    type="text"
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>
            </div>

            {discoveryError && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                {discoveryError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={isRunningDiscovery}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
              >
                {isRunningDiscovery ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Analyzing Pathways with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Generate My Career Recommendations</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-950">
            Recommended Pathways for {profile.name}
          </h3>
          <p className="text-xs text-slate-500">
            Adopting a pathway automatically updates your Roadmap, Projects, and Weekly AI Agent.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {discoveredPaths.map((path, index) => {
            const isSelected = selectedCareer.id === path.id || selectedCareer.title === path.title;
            return (
              <article
                key={path.id}
                className={`flex flex-col justify-between bg-white rounded-xl border p-6 transition-colors ${
                  isSelected ? 'border-blue-700 ring-1 ring-blue-700/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular">Option 0{index + 1}</span>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Active Path
                      </span>
                    ) : (
                      <span>{path.targetFirstRole}</span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-lg font-bold text-slate-950 leading-snug">{path.title}</h4>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{path.whyItFits}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2.5 text-sm">
                    <div>
                      <span className="block text-xs font-medium text-slate-500">Stream / Track</span>
                      <span className="font-medium text-slate-900">{path.streamRecommendation}</span>
                    </div>
                    <div>
                      <span className="block text-xs font-medium text-slate-500">Entry Route</span>
                      <span className="text-slate-700">{path.degreeOrEntryPath}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <span className="block text-xs font-medium text-slate-500 mb-2">
                      Trajectory to First Job
                    </span>
                    <ol className="space-y-2 text-xs text-slate-700">
                      {path.fiveYearTrajectory.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="font-mono-tabular text-slate-400 shrink-0">0{sIdx + 1}.</span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Core Skills: </span>
                    <span>{path.coreSkills.join(' · ')}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isAdoptingPath || isSelected}
                    onClick={() => onAdoptPath(path)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-slate-100 text-slate-700 cursor-default'
                        : 'bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-60'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Active in Your Roadmap</span>
                      </>
                    ) : isAdoptingPath ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Building Connected Roadmap...</span>
                      </>
                    ) : (
                      <>
                        <span>Adopt This Path</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
