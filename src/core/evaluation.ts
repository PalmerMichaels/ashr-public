import { evalRuns, projects, scenarios } from "../data/seedData";
import type {
  EvalRun,
  ExpectedOutcome,
  Modality,
  Project,
  Role,
  Scenario,
  Severity,
  TaskStatus,
  WorkflowTask,
} from "../types";

const severityRank: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const workflowTransitions: Record<TaskStatus, Partial<Record<Role, TaskStatus[]>>> = {
  Open: {
    "QA Lead": ["Investigating", "Blocked"],
    "Agent Engineer": ["Investigating"],
    "Compliance Reviewer": ["Investigating", "Blocked"],
  },
  Investigating: {
    "QA Lead": ["Blocked", "Verification"],
    "Agent Engineer": ["Fix Ready", "Blocked"],
    "Compliance Reviewer": ["Verification", "Blocked"],
  },
  "Fix Ready": {
    "QA Lead": ["Verification", "Investigating"],
    "Agent Engineer": ["Verification", "Investigating"],
    "Compliance Reviewer": ["Verification", "Blocked"],
  },
  Verification: {
    "QA Lead": ["Done", "Investigating"],
    "Product Owner": ["Done", "Blocked"],
    "Compliance Reviewer": ["Done", "Investigating"],
  },
  Done: {
    "QA Lead": ["Verification"],
  },
  Blocked: {
    "QA Lead": ["Open", "Investigating"],
    "Agent Engineer": ["Investigating"],
    "Compliance Reviewer": ["Open"],
  },
};

export function calculateWeightedScore(outcomes: ExpectedOutcome[]): number {
  const totalWeight = outcomes.reduce((sum, outcome) => sum + outcome.weight, 0);
  if (totalWeight === 0) {
    return 0;
  }

  const earnedWeight = outcomes
    .filter((outcome) => outcome.passed)
    .reduce((sum, outcome) => sum + outcome.weight, 0);

  return Math.round((earnedWeight / totalWeight) * 100);
}

export function summarizeRun(run: EvalRun) {
  const failedOutcomes = run.outcomes.filter((outcome) => !outcome.passed);
  const criticalFailures = failedOutcomes.filter((outcome) => outcome.severity === "critical").length;
  const score = calculateWeightedScore(run.outcomes);

  return {
    score,
    passed: run.outcomes.length - failedOutcomes.length,
    total: run.outcomes.length,
    failed: failedOutcomes.length,
    criticalFailures,
    tone: score >= 90 ? "stable" : score >= 75 ? "watch" : "regression",
  };
}

export function getScenarioForRun(run: EvalRun, allScenarios: Scenario[] = scenarios): Scenario {
  const scenario = allScenarios.find((candidate) => candidate.id === run.scenarioId);
  if (!scenario) {
    throw new Error(`No scenario found for run ${run.id}`);
  }
  return scenario;
}

export function getProjectById(projectId: string, allProjects: Project[] = projects): Project {
  const project = allProjects.find((candidate) => candidate.id === projectId);
  if (!project) {
    throw new Error(`No project found for ${projectId}`);
  }
  return project;
}

export function getProjectHealth(projectId: string, runs: EvalRun[] = evalRuns) {
  const projectRuns = runs.filter((run) => run.projectId === projectId);
  const scores = projectRuns.map((run) => summarizeRun(run).score);
  const averageScore = scores.length
    ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    : 0;
  const openRegressions = projectRuns.reduce((sum, run) => sum + summarizeRun(run).failed, 0);
  const latestRun = [...projectRuns].sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];

  return {
    averageScore,
    openRegressions,
    latestRun,
    runCount: projectRuns.length,
  };
}

export function getModalityCoverage(projectId: string, allScenarios: Scenario[] = scenarios): Modality[] {
  const coverage = new Set<Modality>();
  allScenarios
    .filter((scenario) => scenario.projectId === projectId)
    .forEach((scenario) => scenario.modalities.forEach((modality) => coverage.add(modality)));

  return [...coverage].sort();
}

export function rankRegressions(runs: EvalRun[] = evalRuns) {
  return runs
    .flatMap((run) => {
      const scenario = getScenarioForRun(run);
      return run.outcomes
        .filter((outcome) => !outcome.passed)
        .map((outcome) => ({
          run,
          scenario,
          outcome,
          rank: severityRank[outcome.severity] * 100 + outcome.weight,
        }));
    })
    .sort((a, b) => b.rank - a.rank || b.run.startedAt.localeCompare(a.run.startedAt));
}

export function getAllowedTaskTransitions(task: WorkflowTask, role: Role): TaskStatus[] {
  if (role === "Read-only Observer") {
    return [];
  }

  return workflowTransitions[task.status][role] ?? [];
}

export function canTransitionTask(task: WorkflowTask, role: Role, nextStatus: TaskStatus): boolean {
  return getAllowedTaskTransitions(task, role).includes(nextStatus);
}

export function getOnboardingProgress(project: Project) {
  const completed = project.onboarding.filter((step) => step.done).length;
  return {
    completed,
    total: project.onboarding.length,
    percentage: Math.round((completed / project.onboarding.length) * 100),
  };
}

export function buildMockSdkSnippet(project: Project): string {
  const metricIds = project.metrics.map((metric) => `"${metric.id}"`).join(", ");

  return `import { SyntheticEvalRunner } from "./mock-agent-evals";

const runner = new SyntheticEvalRunner({
  project: "${project.name}",
  entryPoint: "${project.agentEntryPoint}",
  metrics: [${metricIds}],
  modalities: "voice, chat, browser, image, file, tool-call"
});

await runner.runSuite("overnight-agent-journeys");`;
}
