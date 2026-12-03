import React, { useState } from 'react';
import { ArrowRight, Compass, User } from 'lucide-react';
import type { CareerWorkspaceState } from '../types/career';
import type { NavTab } from './TopBar';

interface StudentContextStripProps {
  workspace: CareerWorkspaceState;
  activeJourneyKey: string;
  hasCustomJourney: boolean;
  onSwitchJourney: (key: 'aarav' | 'ananya' | 'custom') => void;
  onNavigate: (tab: NavTab) => void;
}

export function StudentContextStrip({
  workspace,
  activeJourneyKey,
  hasCustomJourney,
  onSwitchJourney,
  onNavigate,
}: StudentContextStripProps) {
  const [imgError, setImgError] = useState(false);

  const allMilestones = workspace.phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.status === 'completed').length;
  const completionPct = allMilestones.length > 0 ? Math.round((completedCount / allMilestones.length) * 100) : 0;
  const trackedOpps = workspace.opportunities.filter((o) => o.tracked).length;
  const completedTasks = workspace.weeklyPlan.filter((d) => d.completed).length;

  return (
    <section
      aria-label="Active student context and journey switcher"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
              {workspace.profile.avatarUrl && !imgError ? (
                <img
                  src={workspace.profile.avatarUrl}
                  alt={workspace.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-slate-500" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h1 className="text-lg font-semibold text-slate-950 truncate">
                  {workspace.profile.name}
                </h1>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-sm font-medium text-blue-700">{workspace.profile.stage}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-sm text-slate-500">{workspace.profile.location}</span>
              </div>
              <p className="text-sm text-slate-600 truncate mt-0.5">
                Active Goal: <span className="font-medium text-slate-800">{workspace.selectedCareer.title}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-500">Live Journey Demo:</span>
            <div
              role="group"
              aria-label="Switch student journey"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              <button
                type="button"
                onClick={() => onSwitchJourney('aarav')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeJourneyKey === 'aarav'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Aarav · Class 10
              </button>
              <button
                type="button"
                onClick={() => onSwitchJourney('ananya')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeJourneyKey === 'ananya'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ananya · B.Tech Y2
              </button>
              {hasCustomJourney && (
                <button
                  type="button"
                  onClick={() => onSwitchJourney('custom')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeJourneyKey === 'custom'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Custom Path
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>01. Stream & Career</span>
              <Compass className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
              {workspace.selectedCareer.streamRecommendation}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>02. Roadmap Progress</span>
              <span className="font-mono-tabular font-semibold text-blue-700">{completionPct}%</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {completedCount} of {allMilestones.length} milestones complete
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>03. Build & Opportunities</span>
              <span className="font-mono-tabular font-medium text-slate-700">{trackedOpps} tracked</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {workspace.projects.length} projects · {workspace.opportunities.length} opportunities
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('agent')}
            className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>04. Weekly AI Agent</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {completedTasks}/{workspace.weeklyPlan.length} tasks · {workspace.profile.weeklyHours} hrs/wk
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
