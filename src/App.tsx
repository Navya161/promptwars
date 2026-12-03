import React, { useEffect, useState } from 'react';
import { AgentView } from './components/AgentView';
import { DiscoverView } from './components/DiscoverView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { RoadmapView } from './components/RoadmapView';
import { SkillsProjectsView } from './components/SkillsProjectsView';
import { StudentContextStrip } from './components/StudentContextStrip';
import { TopBar, type NavTab } from './components/TopBar';
import { AARAV_JOURNEY, ANANYA_JOURNEY } from './data/studentJourneys';
import {
  discoverCareers,
  generateProjectBlueprint,
  generateRoadmap,
  generateWeeklyPlan,
  normalizeGeneratedPhases,
  sendAgentMessage,
} from './services/careerApi';
import type {
  AcademicStage,
  AgentProposal,
  CareerPathOption,
  CareerWorkspaceState,
  MilestoneStatus,
  ProjectIdea,
} from './types/career';

type JourneyKey = 'aarav' | 'ananya' | 'custom';

const STORAGE_KEY = 'careeros_workspaces_v1';

interface PersistedState {
  activeKey: JourneyKey;
  aarav: CareerWorkspaceState;
  ananya: CareerWorkspaceState;
  custom: CareerWorkspaceState | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed?.aarav && parsed?.ananya) {
        return {
          activeKey: parsed.activeKey === 'custom' && !parsed.custom ? 'aarav' : parsed.activeKey || 'aarav',
          aarav: parsed.aarav,
          ananya: parsed.ananya,
          custom: parsed.custom || null,
        };
      }
    }
  } catch {
    // Ignore malformed storage and start fresh
  }
  return {
    activeKey: 'aarav',
    aarav: AARAV_JOURNEY,
    ananya: ANANYA_JOURNEY,
    custom: null,
  };
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [store, setStore] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [showIntakePanel, setShowIntakePanel] = useState(false);

  const [isRunningDiscovery, setIsRunningDiscovery] = useState(false);
  const [isAdoptingPath, setIsAdoptingPath] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);

  const [isAdaptingRoadmap, setIsAdaptingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  const [generatingProjectId, setGeneratingProjectId] = useState<string | null>(null);
  const [projectError, setProjectError] = useState<string | null>(null);

  const [isGeneratingWeek, setIsGeneratingWeek] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const activeWorkspace: CareerWorkspaceState =
    store.activeKey === 'custom' && store.custom
      ? store.custom
      : store.activeKey === 'ananya'
        ? store.ananya
        : store.aarav;

  const updateActiveWorkspace = (updater: (prev: CareerWorkspaceState) => CareerWorkspaceState) => {
    setStore((prev) => {
      const key = prev.activeKey === 'custom' && !prev.custom ? 'aarav' : prev.activeKey;
      const target = key === 'custom' ? prev.custom! : key === 'ananya' ? prev.ananya : prev.aarav;
      const updated = updater(target);
      return {
        ...prev,
        [key]: updated,
      };
    });
  };

  const handleStartCustomJourney = () => {
    setActiveTab('discover');
    setShowIntakePanel(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunDiscovery = async (input: {
    name: string;
    location: string;
    stage: AcademicStage;
    interests: string[];
    strengths: string[];
    constraints: string;
    workStyle: string;
    weeklyHours: number;
    promptNote: string;
  }) => {
    setDiscoveryError(null);
    setIsRunningDiscovery(true);
    try {
      const { paths } = await discoverCareers({
        stage: input.stage,
        location: input.location,
        interests: input.interests,
        strengths: input.strengths,
        constraints: input.constraints,
        workStyle: input.workStyle,
        promptNote: input.promptNote,
      });

      if (!paths || paths.length === 0) {
        throw new Error('Could not generate career pathways. Please add a bit more detail and try again.');
      }

      const topPath = paths[0];
      const [roadmapResult, weeklyResult] = await Promise.all([
        generateRoadmap({
          stage: input.stage,
          careerTitle: topPath.title,
          streamRecommendation: topPath.streamRecommendation,
          targetFirstRole: topPath.targetFirstRole,
          weeklyHours: input.weeklyHours,
        }),
        generateWeeklyPlan({
          stage: input.stage,
          careerTitle: topPath.title,
          weeklyHours: input.weeklyHours,
          activeMilestone: topPath.immediateNextStep,
          trackedOpportunity: 'Student Beginner Hackathon',
        }),
      ]);

      const normalizedPhases = normalizeGeneratedPhases(roadmapResult.phases);
      const customWorkspace: CareerWorkspaceState = {
        profile: {
          id: `custom-${Date.now()}`,
          name: input.name,
          location: input.location,
          stage: input.stage,
          currentTrack: topPath.streamRecommendation,
          interests: input.interests,
          strengths: input.strengths,
          constraints: input.constraints,
          weeklyHours: input.weeklyHours,
          targetGoal: topPath.targetFirstRole,
        },
        selectedCareer: topPath,
        discoveredPaths: paths,
        phases: normalizedPhases,
        alternativePathways: roadmapResult.alternativePathways,
        resources: AARAV_JOURNEY.resources.map((r) => ({ ...r, completed: false })),
        projects: [
          {
            id: `cproj-1`,
            title: `${topPath.coreSkills[0] || 'Starter'} Mini-Tool`,
            level: 'Starter',
            problemSolved: `Hands-on starter project applying ${topPath.coreSkills.slice(0, 2).join(' and ')} to a real student workflow.`,
            stack: topPath.coreSkills.slice(0, 3),
            estimatedTime: '2 weekends',
          },
          {
            id: `cproj-2`,
            title: `${topPath.title} Portfolio Flagship`,
            level: 'Portfolio Flagship',
            problemSolved: `End-to-end showcase project aligned with ${topPath.targetFirstRole}.`,
            stack: topPath.coreSkills.slice(0, 4),
            estimatedTime: '4 weeks',
          },
        ],
        opportunities: AARAV_JOURNEY.opportunities,
        weeklyPlan: weeklyResult.weeklyPlan.map((d) => ({ ...d, completed: false })),
        agentNudges: weeklyResult.agentNudges,
        chatHistory: [
          {
            id: `cmsg-${Date.now()}`,
            role: 'assistant',
            content: `Hi ${input.name}! I have analyzed your background (${input.stage}) and connected your top recommended path (${topPath.title}) across your Roadmap, Projects, and Weekly Action Plan. Review the 3 options here or switch to Roadmap whenever you are ready.`,
            timestamp: `Today · ${formatNowTime()}`,
            reasoningSummary: `Personalized from ${input.interests.join(', ') || 'your assessment'} and ${input.weeklyHours} hrs/week availability.`,
          },
        ],
      };

      setStore((prev) => ({
        ...prev,
        activeKey: 'custom',
        custom: customWorkspace,
      }));
      setShowIntakePanel(false);
    } catch (err) {
      setDiscoveryError(err instanceof Error ? err.message : 'Unable to run AI career discovery.');
    } finally {
      setIsRunningDiscovery(false);
    }
  };

  const handleAdoptPath = async (path: CareerPathOption) => {
    setDiscoveryError(null);
    setIsAdoptingPath(true);
    try {
      const [roadmapResult, weeklyResult] = await Promise.all([
        generateRoadmap({
          stage: activeWorkspace.profile.stage,
          careerTitle: path.title,
          streamRecommendation: path.streamRecommendation,
          targetFirstRole: path.targetFirstRole,
          weeklyHours: activeWorkspace.profile.weeklyHours,
        }),
        generateWeeklyPlan({
          stage: activeWorkspace.profile.stage,
          careerTitle: path.title,
          weeklyHours: activeWorkspace.profile.weeklyHours,
          activeMilestone: path.immediateNextStep,
          trackedOpportunity:
            activeWorkspace.opportunities.find((o) => o.tracked)?.title || 'Hack2skill Student Challenge',
        }),
      ]);

      const normalizedPhases = normalizeGeneratedPhases(roadmapResult.phases);
      updateActiveWorkspace((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          currentTrack: path.streamRecommendation,
          targetGoal: path.targetFirstRole,
        },
        selectedCareer: path,
        phases: normalizedPhases,
        alternativePathways: roadmapResult.alternativePathways,
        weeklyPlan: weeklyResult.weeklyPlan.map((d) => ({ ...d, completed: false })),
        agentNudges: weeklyResult.agentNudges,
        chatHistory: [
          ...prev.chatHistory,
          {
            id: `msg-adopt-${Date.now()}`,
            role: 'assistant',
            content: `Switched your active CareerOS path to "${path.title}". I rebuilt your 4-phase roadmap and updated this week's action plan around "${path.immediateNextStep}".`,
            timestamp: `Today · ${formatNowTime()}`,
            reasoningSummary: 'Synchronized Roadmap, Weekly Agent Plan, and Core Skills after pathway change.',
          },
        ],
      }));
      setActiveTab('roadmap');
    } catch (err) {
      setDiscoveryError(err instanceof Error ? err.message : 'Could not update roadmap for this pathway.');
    } finally {
      setIsAdoptingPath(false);
    }
  };

  const handleCycleMilestoneStatus = (phaseId: string, milestoneId: string) => {
    const order: MilestoneStatus[] = ['upcoming', 'in_progress', 'completed'];
    updateActiveWorkspace((prev) => ({
      ...prev,
      phases: prev.phases.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              milestones: phase.milestones.map((m) => {
                if (m.id !== milestoneId) return m;
                const nextStatus = order[(order.indexOf(m.status) + 1) % order.length];
                return { ...m, status: nextStatus };
              }),
            }
      ),
    }));
  };

  const handleAdaptRoadmap = async (adaptationNote: string) => {
    setRoadmapError(null);
    setIsAdaptingRoadmap(true);
    try {
      const result = await generateRoadmap({
        stage: activeWorkspace.profile.stage,
        careerTitle: activeWorkspace.selectedCareer.title,
        streamRecommendation: activeWorkspace.selectedCareer.streamRecommendation,
        targetFirstRole: activeWorkspace.selectedCareer.targetFirstRole,
        weeklyHours: activeWorkspace.profile.weeklyHours,
        adaptationNote,
      });

      const normalized = normalizeGeneratedPhases(result.phases);
      updateActiveWorkspace((prev) => ({
        ...prev,
        phases: normalized,
        alternativePathways: result.alternativePathways,
      }));
    } catch (err) {
      setRoadmapError(err instanceof Error ? err.message : 'Failed to adapt roadmap.');
    } finally {
      setIsAdaptingRoadmap(false);
    }
  };

  const handleToggleResource = (resourceId: string) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === resourceId ? { ...r, completed: !r.completed } : r)),
    }));
  };

  const handleGenerateBlueprint = async (project: ProjectIdea) => {
    setProjectError(null);
    setGeneratingProjectId(project.id);
    try {
      const blueprint = await generateProjectBlueprint({
        stage: activeWorkspace.profile.stage,
        careerTitle: activeWorkspace.selectedCareer.title,
        projectTitle: project.title,
        problemSolved: project.problemSolved,
        skills: project.stack,
      });
      updateActiveWorkspace((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === project.id ? { ...p, blueprint } : p)),
      }));
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : 'Could not generate build blueprint.');
    } finally {
      setGeneratingProjectId(null);
    }
  };

  const handleAddCustomProject = async (title: string, problem: string) => {
    setProjectError(null);
    const newId = `proj-${Date.now()}`;
    const newProject: ProjectIdea = {
      id: newId,
      title,
      level: activeWorkspace.profile.stage === 'Class 10 Completed' ? 'Starter' : 'Intermediate',
      problemSolved: problem,
      stack: activeWorkspace.selectedCareer.coreSkills.slice(0, 3),
      estimatedTime: '2–3 weekends',
    };

    updateActiveWorkspace((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));

    await handleGenerateBlueprint(newProject);
  };

  const handleToggleTrackOpportunity = (opportunityId: string) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((opp) =>
        opp.id === opportunityId ? { ...opp, tracked: !opp.tracked } : opp
      ),
    }));
  };

  const handleToggleWeeklyTask = (dayIndex: number) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      weeklyPlan: prev.weeklyPlan.map((d, idx) => (idx === dayIndex ? { ...d, completed: !d.completed } : d)),
    }));
  };

  const handleRegenerateWeeklyPlan = async (focusOverride?: string) => {
    setAgentError(null);
    setIsGeneratingWeek(true);
    try {
      const activeMilestone =
        activeWorkspace.phases
          .flatMap((p) => p.milestones)
          .find((m) => m.status === 'in_progress' || m.status === 'upcoming')?.title ||
        activeWorkspace.selectedCareer.immediateNextStep;
      const trackedOpp =
        activeWorkspace.opportunities.find((o) => o.tracked)?.title || 'Upcoming Student Hackathon';

      const result = await generateWeeklyPlan({
        stage: activeWorkspace.profile.stage,
        careerTitle: activeWorkspace.selectedCareer.title,
        weeklyHours: activeWorkspace.profile.weeklyHours,
        activeMilestone,
        trackedOpportunity: trackedOpp,
        focusOverride,
      });

      updateActiveWorkspace((prev) => ({
        ...prev,
        weeklyPlan: result.weeklyPlan.map((d) => ({ ...d, completed: false })),
        agentNudges: result.agentNudges,
      }));
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Unable to regenerate weekly plan.');
    } finally {
      setIsGeneratingWeek(false);
    }
  };

  const handleSendChatMessage = async (message: string) => {
    setAgentError(null);
    const userMsgId = `msg-u-${Date.now()}`;
    updateActiveWorkspace((prev) => ({
      ...prev,
      chatHistory: [
        ...prev.chatHistory,
        {
          id: userMsgId,
          role: 'user',
          content: message,
          timestamp: `Today · ${formatNowTime()}`,
        },
      ],
    }));

    setIsSendingChat(true);
    try {
      const allMilestones = activeWorkspace.phases.flatMap((p) => p.milestones);
      const completedCount = allMilestones.filter((m) => m.status === 'completed').length;
      const inProgress = allMilestones.find((m) => m.status === 'in_progress')?.title || 'Starting Phase 1';
      const trackedOpps = activeWorkspace.opportunities
        .filter((o) => o.tracked)
        .map((o) => `${o.title} (${o.deadline})`)
        .join(', ');

      const contextSummary = `Student: ${activeWorkspace.profile.name}, Stage: ${activeWorkspace.profile.stage}, Location: ${activeWorkspace.profile.location}
Active Career Path: ${activeWorkspace.selectedCareer.title} (${activeWorkspace.selectedCareer.streamRecommendation})
Roadmap Progress: ${completedCount}/${allMilestones.length} completed. Current focus: ${inProgress}
Weekly Budget: ${activeWorkspace.profile.weeklyHours} hrs/week
Tracked Opportunities: ${trackedOpps || 'None yet'}`;

      const res = await sendAgentMessage({
        message,
        contextSummary,
        history: activeWorkspace.chatHistory.map((m) => ({ role: m.role, content: m.content })),
      });

      const proposal: AgentProposal | undefined =
        res.hasProposal && res.proposalTitle && res.proposalDetail
          ? {
              type: res.proposalType || 'add_milestone',
              label: res.proposalLabel || 'Approve & Add to Plan',
              payload: {
                title: res.proposalTitle,
                detail: res.proposalDetail,
                timeframe: res.proposalTimeframe || 'Next 2 Weeks',
                skills: activeWorkspace.selectedCareer.coreSkills.slice(0, 2),
              },
            }
          : undefined;

      updateActiveWorkspace((prev) => ({
        ...prev,
        chatHistory: [
          ...prev.chatHistory,
          {
            id: `msg-a-${Date.now()}`,
            role: 'assistant',
            content: res.reply,
            timestamp: `Today · ${formatNowTime()}`,
            reasoningSummary: res.reasoningSummary,
            proposal,
          },
        ],
      }));
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'AI Career Agent could not respond right now.');
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleApplyProposal = (messageId: string, proposal: AgentProposal) => {
    updateActiveWorkspace((prev) => {
      const updatedHistory = prev.chatHistory.map((m) =>
        m.id === messageId ? { ...m, proposalApplied: true } : m
      );

      if (proposal.type === 'add_project') {
        return {
          ...prev,
          chatHistory: updatedHistory,
          projects: [
            {
              id: `proj-agent-${Date.now()}`,
              title: proposal.payload.title,
              level: prev.profile.stage === 'Class 10 Completed' ? 'Starter' : 'Intermediate',
              problemSolved: proposal.payload.detail,
              stack: prev.selectedCareer.coreSkills.slice(0, 3),
              estimatedTime: proposal.payload.timeframe || '2 weeks',
            },
            ...prev.projects,
          ],
        };
      }

      if (proposal.type === 'add_weekly_task') {
        return {
          ...prev,
          chatHistory: updatedHistory,
          weeklyPlan: [
            {
              day: 'Priority',
              focus: proposal.payload.title,
              task: proposal.payload.detail,
              duration: proposal.payload.timeframe || '45 mins',
              completed: false,
            },
            ...prev.weeklyPlan,
          ],
        };
      }

      const firstPhaseId = prev.phases[0]?.id;
      return {
        ...prev,
        chatHistory: updatedHistory,
        phases: prev.phases.map((p) =>
          p.id !== firstPhaseId
            ? p
            : {
                ...p,
                milestones: [
                  ...p.milestones,
                  {
                    id: `m-agent-${Date.now()}`,
                    title: proposal.payload.title,
                    timeframe: proposal.payload.timeframe || 'Next 2 Weeks',
                    deliverable: proposal.payload.detail,
                    skills: proposal.payload.skills || prev.selectedCareer.coreSkills.slice(0, 2),
                    status: 'in_progress',
                    certificationOrResource: 'Added via CareerOS Agent',
                  },
                ],
              }
        ),
      };
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStore({
      activeKey: 'aarav',
      aarav: AARAV_JOURNEY,
      ananya: ANANYA_JOURNEY,
      custom: null,
    });
    setActiveTab('discover');
    setShowIntakePanel(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onStartCustomJourney={handleStartCustomJourney}
      />

      <StudentContextStrip
        workspace={activeWorkspace}
        activeJourneyKey={store.activeKey}
        hasCustomJourney={Boolean(store.custom)}
        onSwitchJourney={(key) => setStore((prev) => ({ ...prev, activeKey: key }))}
        onNavigate={setActiveTab}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'discover' && (
          <DiscoverView
            profile={activeWorkspace.profile}
            selectedCareer={activeWorkspace.selectedCareer}
            discoveredPaths={activeWorkspace.discoveredPaths}
            isRunningDiscovery={isRunningDiscovery}
            isAdoptingPath={isAdoptingPath}
            discoveryError={discoveryError}
            showIntakePanel={showIntakePanel}
            onToggleIntakePanel={setShowIntakePanel}
            onRunDiscovery={handleRunDiscovery}
            onAdoptPath={handleAdoptPath}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            profile={activeWorkspace.profile}
            selectedCareer={activeWorkspace.selectedCareer}
            phases={activeWorkspace.phases}
            alternativePathways={activeWorkspace.alternativePathways}
            isAdaptingRoadmap={isAdaptingRoadmap}
            roadmapError={roadmapError}
            onCycleMilestoneStatus={handleCycleMilestoneStatus}
            onAdaptRoadmap={handleAdaptRoadmap}
          />
        )}

        {activeTab === 'build' && (
          <SkillsProjectsView
            profile={activeWorkspace.profile}
            selectedCareer={activeWorkspace.selectedCareer}
            resources={activeWorkspace.resources}
            projects={activeWorkspace.projects}
            generatingProjectId={generatingProjectId}
            projectError={projectError}
            onToggleResource={handleToggleResource}
            onGenerateBlueprint={handleGenerateBlueprint}
            onAddCustomProject={handleAddCustomProject}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunitiesView
            profile={activeWorkspace.profile}
            opportunities={activeWorkspace.opportunities}
            onToggleTrack={handleToggleTrackOpportunity}
          />
        )}

        {activeTab === 'agent' && (
          <AgentView
            workspace={activeWorkspace}
            isGeneratingWeek={isGeneratingWeek}
            isSendingChat={isSendingChat}
            agentError={agentError}
            onToggleWeeklyTask={handleToggleWeeklyTask}
            onRegenerateWeeklyPlan={handleRegenerateWeeklyPlan}
            onSendChatMessage={handleSendChatMessage}
            onApplyProposal={handleApplyProposal}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>CareerOS · Personal AI Career Companion for Students (Class 10 to First Job)</p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="text-slate-600 hover:text-slate-950 font-medium underline underline-offset-2"
          >
            Reset Demo Journeys
          </button>
        </div>
      </footer>
    </div>
  );
}
