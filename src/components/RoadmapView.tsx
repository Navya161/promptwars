import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, GitBranch, Loader2, RefreshCw } from 'lucide-react';
import type {
  AlternativePathway,
  CareerPathOption,
  MilestoneStatus,
  RoadmapPhase,
  StudentProfile,
} from '../types/career';

interface RoadmapViewProps {
  profile: StudentProfile;
  selectedCareer: CareerPathOption;
  phases: RoadmapPhase[];
  alternativePathways: AlternativePathway[];
  isAdaptingRoadmap: boolean;
  roadmapError: string | null;
  onCycleMilestoneStatus: (phaseId: string, milestoneId: string) => void;
  onAdaptRoadmap: (adaptationNote: string) => Promise<void>;
}

const STATUS_META: Record<
  MilestoneStatus,
  { label: string; textClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  completed: {
    label: 'Completed',
    textClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In Progress',
    textClass: 'text-blue-700',
    Icon: Clock,
  },
  upcoming: {
    label: 'Upcoming',
    textClass: 'text-slate-500',
    Icon: Circle,
  },
};

export function RoadmapView({
  profile,
  selectedCareer,
  phases,
  alternativePathways,
  isAdaptingRoadmap,
  roadmapError,
  onCycleMilestoneStatus,
  onAdaptRoadmap,
}: RoadmapViewProps) {
  const [adaptationNote, setAdaptationNote] = useState('');

  const allMilestones = phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.status === 'completed').length;
  const inProgressCount = allMilestones.filter((m) => m.status === 'in_progress').length;
  const progressPct = allMilestones.length > 0 ? Math.round((completedCount / allMilestones.length) * 100) : 0;

  const handleAdapt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adaptationNote.trim()) return;
    await onAdaptRoadmap(adaptationNote.trim());
    setAdaptationNote('');
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-blue-700">02. Step-by-Step Career Roadmap</p>
            <h2 className="text-2xl font-bold text-slate-950 tracking-tight text-balance">
              {selectedCareer.title}
            </h2>
            <p className="text-sm text-slate-600">
              {selectedCareer.streamRecommendation} · Target first role: {selectedCareer.targetFirstRole}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
            <div>
              <span className="block text-xs text-slate-500">Completion</span>
              <span className="text-2xl font-bold font-mono-tabular text-slate-950">{progressPct}%</span>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="block text-xs text-slate-500">Active / Done</span>
              <span className="text-2xl font-bold font-mono-tabular text-slate-950">
                {inProgressCount} / {completedCount}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="block text-xs text-slate-500">Pace</span>
              <span className="text-2xl font-bold font-mono-tabular text-slate-950">
                {profile.weeklyHours}h/wk
              </span>
            </div>
          </div>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-700 transition-transform duration-200"
            style={{ width: `${Math.max(progressPct, 4)}%` }}
          />
        </div>

        <form onSubmit={handleAdapt} className="pt-2 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={adaptationNote}
            onChange={(e) => setAdaptationNote(e.target.value)}
            placeholder="Need to adapt your roadmap? e.g., 'Board exams in 8 weeks, reduce workload' or 'Add robotics focus'"
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
          />
          <button
            type="submit"
            disabled={isAdaptingRoadmap || !adaptationNote.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isAdaptingRoadmap ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Replanning...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Adapt Roadmap</span>
              </>
            )}
          </button>
        </form>

        {roadmapError && (
          <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            {roadmapError}
          </div>
        )}
      </div>

      <div className="space-y-5">
        {phases.map((phase) => (
          <section key={phase.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-blue-700">
                    Phase {phase.phaseNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{phase.horizon}</span>
                </div>
                <h3 className="mt-0.5 text-lg font-bold text-slate-950">{phase.title}</h3>
              </div>
              <p className="text-sm text-slate-600 max-w-xl">{phase.summary}</p>
            </div>

            <div className="divide-y divide-slate-100">
              {phase.milestones.map((milestone) => {
                const statusInfo = STATUS_META[milestone.status];
                const StatusIcon = statusInfo.Icon;
                return (
                  <div
                    key={milestone.id}
                    className="p-6 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <button
                          type="button"
                          onClick={() => onCycleMilestoneStatus(phase.id, milestone.id)}
                          className={`inline-flex items-center gap-1.5 font-semibold ${statusInfo.textClass} hover:underline focus-visible:outline-2 focus-visible:outline-blue-700`}
                          title="Click to cycle status: Upcoming -> In Progress -> Completed"
                        >
                          <StatusIcon className="w-4 h-4" aria-hidden="true" />
                          <span>{statusInfo.label}</span>
                        </button>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-slate-500">{milestone.timeframe}</span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-slate-500">{milestone.skills.join(' / ')}</span>
                      </div>

                      <h4 className="text-base font-semibold text-slate-950">{milestone.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        <span className="font-medium text-slate-800">Deliverable: </span>
                        {milestone.deliverable}
                      </p>
                      <p className="text-xs text-slate-500">
                        Recommended Resource: <span className="text-slate-700 font-medium">{milestone.certificationOrResource}</span>
                      </p>
                    </div>

                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onCycleMilestoneStatus(phase.id, milestone.id)}
                        className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        {milestone.status === 'upcoming'
                          ? 'Start Milestone'
                          : milestone.status === 'in_progress'
                            ? 'Mark Complete'
                            : 'Reset to Upcoming'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {alternativePathways.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-950">Alternative Pathways (Safe Pivot Options)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {alternativePathways.map((alt, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="text-sm font-bold text-slate-950">{alt.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">When to pivot: </span>
                  {alt.whenToPivot}
                </p>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Bridge skill: </span>
                  {alt.bridgeSkill}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
