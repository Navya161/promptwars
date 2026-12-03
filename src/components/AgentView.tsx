import React, { useState } from 'react';
import { Check, CheckSquare, Loader2, RefreshCw, Send, Sparkles, Square } from 'lucide-react';
import type { AgentMessage, AgentProposal, CareerWorkspaceState } from '../types/career';

interface AgentViewProps {
  workspace: CareerWorkspaceState;
  isGeneratingWeek: boolean;
  isSendingChat: boolean;
  agentError: string | null;
  onToggleWeeklyTask: (dayIndex: number) => void;
  onRegenerateWeeklyPlan: (focusOverride?: string) => Promise<void>;
  onSendChatMessage: (message: string) => Promise<void>;
  onApplyProposal: (messageId: string, proposal: AgentProposal) => void;
}

export function AgentView({
  workspace,
  isGeneratingWeek,
  isSendingChat,
  agentError,
  onToggleWeeklyTask,
  onRegenerateWeeklyPlan,
  onSendChatMessage,
  onApplyProposal,
}: AgentViewProps) {
  const [chatInput, setChatInput] = useState('');
  const [weekFocus, setWeekFocus] = useState('');

  const quickPrompts =
    workspace.profile.stage === 'Class 10 Completed'
      ? [
          'Should I choose MPC or MEC after Class 10?',
          'How do I start coding without hurting board prep?',
          'Suggest a small weekend project for my portfolio.',
        ]
      : [
          'How should I prioritize Hack2skill vs DSA this week?',
          'Suggest a milestone to get internship-ready faster.',
          'Review my current roadmap and spot any missing skill.',
        ];

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSendingChat) return;
    const msg = chatInput.trim();
    setChatInput('');
    await onSendChatMessage(msg);
  };

  const handleWeekRefresh = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRegenerateWeeklyPlan(weekFocus.trim() || undefined);
    setWeekFocus('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-blue-700">08. Personal AI Career Agent</p>
          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
            One Connected Agent Guiding Your Week & Decisions
          </h2>
          <p className="text-sm text-slate-600">
            Your agent connects {workspace.profile.name}’s stage ({workspace.profile.stage}), active roadmap, and tracked opportunities into concrete daily steps—while keeping you in control of every plan change.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono-tabular shrink-0">
          Budget: {workspace.profile.weeklyHours} hrs/week
        </div>
      </div>

      {agentError && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {agentError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-950">Proactive Agent Priorities</h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {workspace.agentNudges.map((nudge, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular text-xs font-semibold text-blue-700 mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{nudge}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">Weekly Action Plan</h3>
                  <p className="text-xs text-slate-500">
                    Balanced around school/college hours for {workspace.selectedCareer.title}
                  </p>
                </div>
              </div>

              <form onSubmit={handleWeekRefresh} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={weekFocus}
                  onChange={(e) => setWeekFocus(e.target.value)}
                  placeholder="Optional focus (e.g., 'Unit tests this week, keep tasks under 40 mins')"
                  className="flex-1 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
                />
                <button
                  type="submit"
                  disabled={isGeneratingWeek}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {isGeneratingWeek ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Planning Week...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Regenerate Weekly Plan</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="divide-y divide-slate-100">
              {workspace.weeklyPlan.map((item, idx) => (
                <div
                  key={`${item.day}-${idx}`}
                  className="p-4 sm:px-6 flex items-start gap-3.5 hover:bg-slate-50/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleWeeklyTask(idx)}
                    aria-label={`Toggle ${item.day} task`}
                    className="mt-0.5 text-slate-500 hover:text-blue-700 shrink-0"
                  >
                    {item.completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-700" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {item.day} · <span className="text-blue-700">{item.focus}</span>
                      </span>
                      <span className="font-mono-tabular text-slate-500">{item.duration}</span>
                    </div>
                    <p
                      className={`mt-1 text-sm leading-relaxed ${
                        item.completed ? 'line-through text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      {item.task}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl flex flex-col h-[640px]">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-950">Ask Your Career Agent</h3>
              <p className="text-xs text-slate-500">
                Context-aware mentor · proposes roadmap updates for your approval
              </p>
            </div>
            <Sparkles className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {workspace.chatHistory.map((msg: AgentMessage) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.reasoningSummary && (
                    <p className="mt-2 pt-2 border-t border-slate-200/80 text-xs text-slate-500">
                      Context used: {msg.reasoningSummary}
                    </p>
                  )}

                  {msg.proposal && (
                    <div className="mt-3 p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                      <div className="text-xs font-semibold text-slate-900">
                        Suggested OS Update: {msg.proposal.payload.title}
                      </div>
                      <p className="text-xs text-slate-600">{msg.proposal.payload.detail}</p>
                      <button
                        type="button"
                        disabled={msg.proposalApplied}
                        onClick={() => onApplyProposal(msg.id, msg.proposal!)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                          msg.proposalApplied
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {msg.proposalApplied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Added to Your Plan</span>
                          </>
                        ) : (
                          <span>{msg.proposal.label || 'Approve & Add to Plan'}</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[11px] text-slate-400">{msg.timestamp}</span>
              </div>
            ))}

            {isSendingChat && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" aria-hidden="true" />
                <span>CareerOS Agent is thinking through your roadmap...</span>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/50">
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSendingChat}
                  onClick={() => onSendChatMessage(prompt)}
                  className="px-2.5 py-1 text-xs text-slate-700 bg-white border border-slate-200 rounded-md hover:border-blue-700 hover:text-blue-800 transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about streams, skills, hackathons, or internships..."
                className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              <button
                type="submit"
                disabled={isSendingChat || !chatInput.trim()}
                aria-label="Send message to AI Career Agent"
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
