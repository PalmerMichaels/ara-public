export type Stage = 'Intake' | 'Planning' | 'Running' | 'Review' | 'Handoff';

export interface Repository {
  id: string;
  name: string;
  team: string;
  stack: string[];
  health: number;
  openTasks: number;
  defaultBranch: string;
  recentSignal: string;
}

export interface WorkspaceTask {
  id: string;
  title: string;
  repoId: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  stage: Stage;
  owner: string;
  branch: string;
  estimateHours: number;
  acceptance: string[];
  filesTouched: string[];
  risk: string;
}

export interface AgentRun {
  id: string;
  taskId: string;
  agent: string;
  status: 'Queued' | 'Planning' | 'Coding' | 'Testing' | 'Review-ready';
  progress: number;
  summary: string;
  events: string[];
}

export interface ReviewItem {
  id: string;
  taskId: string;
  label: string;
  status: 'Pass' | 'Needs attention' | 'Pending';
  detail: string;
}

export interface SyntheticFile {
  path: string;
  purpose: string;
  diffStat: string;
  owner: string;
}

export interface Handoff {
  id: string;
  taskId: string;
  recipient: string;
  channel: string;
  note: string;
  nextStep: string;
}

export interface Integration {
  id: string;
  name: string;
  type: string;
  status: 'Mock connected' | 'Needs token' | 'Read-only mock';
  lastSync: string;
}

export interface Metric {
  label: string;
  value: string;
  detail: string;
}

export interface WorkspaceData {
  repositories: Repository[];
  tasks: WorkspaceTask[];
  agentRuns: AgentRun[];
  reviewItems: ReviewItem[];
  files: SyntheticFile[];
  handoffs: Handoff[];
  integrations: Integration[];
  metrics: Metric[];
}
