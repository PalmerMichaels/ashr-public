export type Modality =
  | "voice"
  | "chat"
  | "browser"
  | "image"
  | "file"
  | "tool-call"
  | "generated-page";

export type RunStatus = "queued" | "running" | "needs-review" | "fix-ready" | "passed" | "blocked";

export type Role =
  | "QA Lead"
  | "Agent Engineer"
  | "Product Owner"
  | "Compliance Reviewer"
  | "Read-only Observer";

export type Severity = "critical" | "high" | "medium" | "low";

export type TaskStatus = "Open" | "Investigating" | "Fix Ready" | "Verification" | "Done" | "Blocked";

export type TaskPriority = "P0" | "P1" | "P2";

export interface OnboardingStep {
  id: string;
  label: string;
  detail: string;
  done: boolean;
}

export interface MetricDefinition {
  id: string;
  label: string;
  description: string;
  weight: number;
  target: number;
}

export interface MockIntegration {
  id: string;
  name: string;
  kind: "SDK" | "Sandbox" | "Artifact" | "Alerting" | "Issue Tracker" | "CI";
  status: "mocked" | "ready" | "attention";
  detail: string;
  latencyMs: number;
}

export interface Project {
  id: string;
  name: string;
  domain: string;
  environment: "development" | "staging" | "production shadow";
  owner: Role;
  goal: string;
  agentEntryPoint: string;
  onboarding: OnboardingStep[];
  metrics: MetricDefinition[];
  integrations: MockIntegration[];
}

export interface TraceStep {
  id: string;
  speaker: "User" | "Agent" | "Tool" | "Harness";
  channel: Modality | "system";
  message: string;
  artifact?: string;
  toolCall?: string;
  latencyMs?: number;
  verdict?: "pass" | "fail" | "observe";
}

export interface ExpectedOutcome {
  id: string;
  label: string;
  expected: string;
  actual: string;
  passed: boolean;
  weight: number;
  severity: Severity;
}

export interface Scenario {
  id: string;
  projectId: string;
  name: string;
  summary: string;
  userGoal: string;
  personas: string[];
  modalities: Modality[];
  riskTags: string[];
  steps: TraceStep[];
  expectedOutcomes: ExpectedOutcome[];
}

export interface EvalRun {
  id: string;
  projectId: string;
  scenarioId: string;
  runNumber: number;
  environment: "dev" | "staging" | "prod-shadow";
  status: RunStatus;
  startedAt: string;
  executedBy: Role;
  promptVersion: string;
  avgLatencyMs: number;
  qualityNotes: string;
  outcomes: ExpectedOutcome[];
}

export interface WorkflowTask {
  id: string;
  projectId: string;
  runId: string;
  title: string;
  description: string;
  status: TaskStatus;
  owner: Role;
  priority: TaskPriority;
  due: string;
  modality: Modality;
}

export interface PromptChange {
  id: string;
  projectId: string;
  runId: string;
  fromVersion: string;
  toVersion: string;
  passRateBefore: number;
  passRateAfter: number;
  diff: Array<{
    line: number;
    kind: "added" | "removed" | "context";
    content: string;
  }>;
}
