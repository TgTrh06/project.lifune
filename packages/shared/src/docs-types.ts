export type RoadmapTaskStatus = 'Done' | 'In Progress' | 'Not Started' | 'Blocked' | 'Parked';
export type RoadmapDifficulty = 'low' | 'medium' | 'high';
export type RoadmapPriority = 'P0' | 'P1' | 'P2';

export interface RoadmapProjectInfo {
  name: string;
  subtitle: string;
  owner: string;
  techStack: string;
  infrastructure: string;
  budget: string;
  aiCore: string;
}

export interface RoadmapPhase {
  code: string;
  group: string;
  name: string;
  goal: string;
  difficulty: RoadmapDifficulty;
  notDoing: string;
}

export interface RoadmapModule {
  key: string;
  label: string;
  emoji: string;
  color: string;
}

export interface RoadmapTask {
  id: string;
  phase: string;
  group: string;
  moduleKey: string;
  title: string;
  priority: RoadmapPriority;
  difficulty: RoadmapDifficulty;
  status: RoadmapTaskStatus;
  pct: number;
  dod: string;
  startDate: string;
  endDate: string;
  commit: string;
  note: string;
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  title: string;
  condition: string;
  achievedAt: string;
}

export interface RoadmapCriterion {
  id: number;
  title: string;
  group: string;
  measure: string;
  tasks: string;
  status: string;
  pct: number;
  verify: string;
}

export interface RoadmapAdr {
  id: string;
  topic: string;
  decision: string;
  reason: string;
}

export interface RoadmapRisk {
  id: string;
  severity: RoadmapDifficulty;
  description: string;
  mitigation: string;
  status: string;
}

export interface RoadmapData {
  project: RoadmapProjectInfo;
  updatedAt: string;
  phases: RoadmapPhase[];
  modules: RoadmapModule[];
  tasks: RoadmapTask[];
  milestones: RoadmapMilestone[];
  criteria: RoadmapCriterion[];
  adrs: RoadmapAdr[];
  risks: RoadmapRisk[];
}

export type EndpointStatus = 'live' | 'building' | 'coming_soon';
export type EndpointAuth = 'public' | 'jwt' | 'jwt+workspace';

export interface OpenApiOperation {
  tags?: string[];
  summary?: string;
  description?: string;
  'x-status'?: EndpointStatus;
  'x-phase'?: string;
  'x-auth'?: EndpointAuth;
  requestBody?: {
    content?: Record<string, { schema?: Record<string, unknown> }>;
  };
  responses?: Record<
    string,
    {
      description?: string;
      content?: Record<string, { schema?: Record<string, unknown> }>;
    }
  >;
}

export interface OpenApiTag {
  name: string;
  description?: string;
}

export interface OpenApiDocument {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  servers?: Array<{ url: string; description?: string }>;
  tags?: OpenApiTag[];
  paths: Record<string, Record<string, OpenApiOperation>>;
}
