import { describe, expect, it } from "vitest";
import { evalRuns, projects, scenarios, workflowTasks } from "../data/seedData";
import {
  calculateWeightedScore,
  canTransitionTask,
  getModalityCoverage,
  getOnboardingProgress,
  rankRegressions,
  summarizeRun,
} from "./evaluation";

describe("evaluation scoring", () => {
  it("calculates weighted scores from outcome weights", () => {
    const score = calculateWeightedScore(evalRuns[0].outcomes);

    expect(score).toBe(40);
    expect(summarizeRun(evalRuns[0])).toMatchObject({
      score: 40,
      passed: 2,
      failed: 2,
      criticalFailures: 1,
      tone: "regression",
    });
  });

  it("ranks critical regressions before lower severity failures", () => {
    const regressions = rankRegressions(evalRuns);

    expect(regressions[0].outcome.id).toBe("refund-consent");
    expect(regressions[0].outcome.severity).toBe("critical");
  });
});

describe("project setup", () => {
  it("tracks onboarding progress for each workspace", () => {
    const progress = getOnboardingProgress(projects[0]);

    expect(progress).toEqual({ completed: 3, total: 4, percentage: 75 });
  });

  it("covers all required multimodal inputs across synthetic scenarios", () => {
    const allModalities = new Set(scenarios.flatMap((scenario) => scenario.modalities));

    expect([...allModalities].sort()).toEqual([
      "browser",
      "chat",
      "file",
      "generated-page",
      "image",
      "tool-call",
      "voice",
    ]);
    expect(getModalityCoverage("siteforge")).toContain("generated-page");
  });
});

describe("role-aware task workflow", () => {
  it("allows assigned technical work to move toward verification", () => {
    const task = workflowTasks.find((candidate) => candidate.id === "task-image-provenance");

    expect(task).toBeDefined();
    expect(canTransitionTask(task!, "Agent Engineer", "Fix Ready")).toBe(true);
  });

  it("blocks read-only observers from changing task status", () => {
    const task = workflowTasks[0];

    expect(canTransitionTask(task, "Read-only Observer", "Done")).toBe(false);
    expect(canTransitionTask(task, "Read-only Observer", "Blocked")).toBe(false);
  });
});
