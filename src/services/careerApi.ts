import type {
  AlternativePathway,
  CareerPathOption,
  ProjectIdea,
  RoadmapPhase,
  WeeklyActionDay,
} from '../types/career';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export async function discoverCareers(input: {
  stage: string;
  location: string;
  interests: string[];
  strengths: string[];
  constraints: string;
  workStyle: string;
  promptNote: string;
}): Promise<{ paths: CareerPathOption[] }> {
  return postJson('/api/discover', input);
}

export async function generateRoadmap(input: {
  stage: string;
  careerTitle: string;
  streamRecommendation: string;
  targetFirstRole: string;
  weeklyHours: number;
  adaptationNote?: string;
}): Promise<{
  phases: Array<{
    id: string;
    phaseNumber: string;
    title: string;
    horizon: string;
    summary: string;
    milestones: Array<{
      id: string;
      title: string;
      timeframe: string;
      deliverable: string;
      skills: string[];
      certificationOrResource: string;
    }>;
  }>;
  alternativePathways: AlternativePathway[];
}> {
  return postJson('/api/roadmap', input);
}

export async function generateProjectBlueprint(input: {
  stage: string;
  careerTitle: string;
  projectTitle: string;
  problemSolved: string;
  skills: string[];
}): Promise<NonNullable<ProjectIdea['blueprint']>> {
  return postJson('/api/project-plan', input);
}

export async function generateWeeklyPlan(input: {
  stage: string;
  careerTitle: string;
  weeklyHours: number;
  activeMilestone: string;
  trackedOpportunity: string;
  focusOverride?: string;
}): Promise<{
  weeklyPlan: Array<Omit<WeeklyActionDay, 'completed'>>;
  agentNudges: string[];
}> {
  return postJson('/api/weekly-plan', input);
}

export async function sendAgentMessage(input: {
  message: string;
  contextSummary: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<{
  reply: string;
  reasoningSummary: string;
  hasProposal: boolean;
  proposalType?: 'add_milestone' | 'add_project' | 'add_weekly_task';
  proposalLabel?: string;
  proposalTitle?: string;
  proposalDetail?: string;
  proposalTimeframe?: string;
}> {
  return postJson('/api/agent-chat', input);
}

export function normalizeGeneratedPhases(
  rawPhases: Awaited<ReturnType<typeof generateRoadmap>>['phases']
): RoadmapPhase[] {
  return rawPhases.map((phase, pIdx) => ({
    ...phase,
    id: phase.id || `phase-${pIdx + 1}`,
    milestones: phase.milestones.map((m, mIdx) => ({
      ...m,
      id: m.id || `m-${pIdx + 1}-${mIdx + 1}`,
      status: pIdx === 0 && mIdx === 0 ? 'in_progress' : 'upcoming',
    })),
  }));
}
