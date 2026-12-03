export type AcademicStage =
  | 'Class 10 Completed'
  | 'Class 11-12 / Intermediate'
  | 'College Year 1-2'
  | 'College Year 3-4';

export type MilestoneStatus = 'completed' | 'in_progress' | 'upcoming';

export interface StudentProfile {
  id: string;
  name: string;
  location: string;
  stage: AcademicStage;
  currentTrack: string;
  avatarUrl?: string;
  interests: string[];
  strengths: string[];
  constraints: string;
  weeklyHours: number;
  targetGoal: string;
}

export interface CareerPathOption {
  id: string;
  title: string;
  streamRecommendation: string;
  degreeOrEntryPath: string;
  targetFirstRole: string;
  whyItFits: string;
  fiveYearTrajectory: string[];
  coreSkills: string[];
  immediateNextStep: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  timeframe: string;
  deliverable: string;
  skills: string[];
  status: MilestoneStatus;
  certificationOrResource: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: string;
  title: string;
  horizon: string;
  summary: string;
  milestones: RoadmapMilestone[];
}

export interface AlternativePathway {
  title: string;
  whenToPivot: string;
  bridgeSkill: string;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  format: string;
  duration: string;
  skillCovered: string;
  stageFit: string;
  url: string;
  completed: boolean;
}

export interface ProjectIdea {
  id: string;
  title: string;
  level: 'Starter' | 'Intermediate' | 'Portfolio Flagship';
  problemSolved: string;
  stack: string[];
  estimatedTime: string;
  blueprint?: {
    mvpScope: string;
    buildSteps: string[];
    folderStructure: string[];
    githubPitch: string;
    demoTip: string;
  };
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Scholarship' | 'Internship' | 'Competition';
  eligibility: string;
  deadline: string;
  daysLeft: number;
  fitReason: string;
  prepChecklist: string[];
  tracked: boolean;
  url: string;
}

export interface WeeklyActionDay {
  day: string;
  focus: string;
  task: string;
  duration: string;
  completed: boolean;
}

export interface AgentProposal {
  type: 'add_milestone' | 'add_project' | 'add_weekly_task';
  label: string;
  payload: {
    title: string;
    detail: string;
    timeframe?: string;
    skills?: string[];
  };
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  reasoningSummary?: string;
  proposal?: AgentProposal;
  proposalApplied?: boolean;
}

export interface CareerWorkspaceState {
  profile: StudentProfile;
  selectedCareer: CareerPathOption;
  discoveredPaths: CareerPathOption[];
  phases: RoadmapPhase[];
  alternativePathways: AlternativePathway[];
  resources: LearningResource[];
  projects: ProjectIdea[];
  opportunities: OpportunityItem[];
  weeklyPlan: WeeklyActionDay[];
  agentNudges: string[];
  chatHistory: AgentMessage[];
}
