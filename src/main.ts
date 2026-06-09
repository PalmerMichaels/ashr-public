import { evalRuns, projects, promptChanges, scenarios, workflowTasks } from "./data/seedData";
import {
  buildMockSdkSnippet,
  getAllowedTaskTransitions,
  getModalityCoverage,
  getOnboardingProgress,
  getProjectHealth,
  getScenarioForRun,
  rankRegressions,
  summarizeRun,
} from "./core/evaluation";
import type { Role, TaskStatus, WorkflowTask } from "./types";
import "./styles.css";

const appRoot = document.querySelector<HTMLDivElement>("#app");

if (!appRoot) {
  throw new Error("App root was not found");
}

const app = appRoot;

const roles: Role[] = [
  "QA Lead",
  "Agent Engineer",
  "Product Owner",
  "Compliance Reviewer",
  "Read-only Observer",
];

let selectedProjectId = projects[0].id;
let selectedRunId = evalRuns.find((run) => run.projectId === selectedProjectId)?.id ?? evalRuns[0].id;
let selectedRole: Role = "QA Lead";
let taskState: WorkflowTask[] = workflowTasks.map((task) => ({ ...task }));

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatStatus(status: string): string {
  return status.replace(/-/g, " ");
}

function currentProject() {
  return projects.find((project) => project.id === selectedProjectId) ?? projects[0];
}

function currentRuns() {
  return evalRuns.filter((run) => run.projectId === selectedProjectId);
}

function activeRun() {
  const projectRuns = currentRuns();
  return evalRuns.find((run) => run.id === selectedRunId) ?? projectRuns[0] ?? evalRuns[0];
}

function renderProjectTabs(): string {
  return projects
    .map((project) => {
      const active = project.id === selectedProjectId ? "active" : "";
      const health = getProjectHealth(project.id);
      return `<button class="project-tab ${active}" data-project-id="${escapeHtml(project.id)}">
        <span>${escapeHtml(project.name)}</span>
        <strong>${health.averageScore}%</strong>
      </button>`;
    })
    .join("");
}

function renderHero(): string {
  const project = currentProject();
  const health = getProjectHealth(project.id);
  const coverage = getModalityCoverage(project.id);
  const regressions = rankRegressions(currentRuns());

  return `<header class="hero panel-grid">
    <section class="hero-copy">
      <p class="eyebrow">Clean-room public implementation · Ashr target</p>
      <h1>Multimodal agent journey lab</h1>
      <p>
        An original demo workspace for generating synthetic user journeys, replaying agent traces,
        scoring custom quality metrics, and triaging regressions across voice, chat, browser, image,
        file, generated-page, and tool-call inputs.
      </p>
      <div class="hero-actions">
        <a href="#run-board">Review run board</a>
        <a href="#task-board" class="secondary">Open role workflow</a>
      </div>
    </section>
    <aside class="hero-card">
      <span class="card-kicker">Selected workspace</span>
      <h2>${escapeHtml(project.name)}</h2>
      <p>${escapeHtml(project.goal)}</p>
      <div class="stat-row">
        <span><strong>${health.averageScore}%</strong> avg score</span>
        <span><strong>${health.openRegressions}</strong> open findings</span>
        <span><strong>${coverage.length}</strong> modalities</span>
      </div>
      <p class="tiny-note">Top regression: ${escapeHtml(regressions[0]?.outcome.label ?? "none")}</p>
    </aside>
  </header>`;
}

function renderDisclaimer(): string {
  return `<section class="disclaimer">
    <strong>Clean-room boundary:</strong>
    This app uses original UI, synthetic journeys, local fixture names, and mocked integrations only.
    It does not copy proprietary code, private data, trademarks, logos, production traces, external
    customer workflows, or live third-party systems.
  </section>`;
}

function renderOnboarding(): string {
  const project = currentProject();
  const progress = getOnboardingProgress(project);

  return `<section class="panel onboarding">
    <div class="section-heading">
      <span class="card-kicker">Onboarding</span>
      <h2>Workspace setup checklist</h2>
      <p>${progress.completed} of ${progress.total} setup steps complete.</p>
    </div>
    <div class="progress-shell" aria-label="Onboarding progress">
      <div class="progress-bar" style="width: ${progress.percentage}%"></div>
    </div>
    <div class="checklist">
      ${project.onboarding
        .map(
          (step) => `<article class="check-item ${step.done ? "done" : "pending"}">
            <span>${step.done ? "✓" : "•"}</span>
            <div>
              <strong>${escapeHtml(step.label)}</strong>
              <p>${escapeHtml(step.detail)}</p>
            </div>
          </article>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderProjectSetup(): string {
  const project = currentProject();

  return `<section class="panel project-setup">
    <div class="section-heading">
      <span class="card-kicker">Project setup</span>
      <h2>Agent harness and custom scoring</h2>
      <p>${escapeHtml(project.domain)} · ${escapeHtml(project.environment)} · owner ${escapeHtml(project.owner)}</p>
    </div>
    <div class="setup-grid">
      <article class="setup-card wide">
        <span>Agent entry point</span>
        <code>${escapeHtml(project.agentEntryPoint)}</code>
        <p>Fixture-backed calls make the demo deterministic and safe to run locally.</p>
      </article>
      ${project.metrics
        .map(
          (metric) => `<article class="setup-card metric-card">
            <span>${escapeHtml(metric.label)}</span>
            <strong>${Math.round(metric.weight * 100)}% weight</strong>
            <p>${escapeHtml(metric.description)}</p>
            <small>Target ${metric.target}%</small>
          </article>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderRunBoard(): string {
  const runs = currentRuns();

  return `<section class="panel" id="run-board">
    <div class="section-heading">
      <span class="card-kicker">Run board</span>
      <h2>Synthetic evaluation runs</h2>
      <p>Select a run to inspect the trace, expected-vs-actual diff, and remediation tasks.</p>
    </div>
    <div class="run-grid">
      ${runs
        .map((run) => {
          const scenario = getScenarioForRun(run);
          const summary = summarizeRun(run);
          const active = run.id === activeRun().id ? "active" : "";
          return `<button class="run-card ${active} ${summary.tone}" data-run-id="${escapeHtml(run.id)}">
            <span class="run-number">EVAL #${run.runNumber}</span>
            <strong>${escapeHtml(scenario.name)}</strong>
            <span>${escapeHtml(formatStatus(run.status))} · ${escapeHtml(run.environment)}</span>
            <div class="score-line">
              <meter min="0" max="100" value="${summary.score}"></meter>
              <b>${summary.score}%</b>
            </div>
            <small>${summary.passed}/${summary.total} checks passed · ${run.avgLatencyMs} ms avg</small>
          </button>`;
        })
        .join("")}
    </div>
  </section>`;
}

function renderTrace(): string {
  const run = activeRun();
  const scenario = getScenarioForRun(run);
  const summary = summarizeRun(run);

  return `<section class="panel trace-panel">
    <div class="section-heading">
      <span class="card-kicker">Test details</span>
      <h2>${escapeHtml(scenario.name)}</h2>
      <p>${escapeHtml(scenario.summary)}</p>
    </div>
    <div class="trace-layout">
      <div class="trace-list">
        ${scenario.steps
          .map(
            (step, index) => `<article class="trace-step ${step.verdict ?? "observe"}">
              <span class="step-index">${index + 1}</span>
              <div>
                <div class="trace-meta">
                  <strong>${escapeHtml(step.speaker)}</strong>
                  <span>${escapeHtml(step.channel)}</span>
                  ${step.latencyMs ? `<span>${step.latencyMs} ms</span>` : ""}
                </div>
                <p>${escapeHtml(step.message)}</p>
                ${step.toolCall ? `<code>${escapeHtml(step.toolCall)}</code>` : ""}
                ${step.artifact ? `<small>artifact: ${escapeHtml(step.artifact)}</small>` : ""}
              </div>
            </article>`,
          )
          .join("")}
      </div>
      <aside class="trace-summary">
        <span class="card-kicker">Run summary</span>
        <strong>${summary.score}% weighted score</strong>
        <p>${escapeHtml(run.qualityNotes)}</p>
        <div class="tag-cloud">
          ${scenario.modalities.map((modality) => `<span>${escapeHtml(modality)}</span>`).join("")}
        </div>
        <div class="tag-cloud risk-tags">
          ${scenario.riskTags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
        </div>
      </aside>
    </div>
  </section>`;
}

function renderExpectedActual(): string {
  const run = activeRun();

  return `<section class="panel diff-panel">
    <div class="section-heading">
      <span class="card-kicker">Explore</span>
      <h2>Expected vs. actual</h2>
      <p>Each row is a synthetic assertion used to explain what failed and why.</p>
    </div>
    <div class="diff-grid">
      ${run.outcomes
        .map(
          (outcome) => `<article class="diff-card ${outcome.passed ? "pass" : "fail"}">
            <div class="diff-topline">
              <strong>${outcome.passed ? "PASS" : "FAIL"}</strong>
              <span>${escapeHtml(outcome.severity)} · weight ${outcome.weight}</span>
            </div>
            <h3>${escapeHtml(outcome.label)}</h3>
            <div class="compare">
              <div>
                <span>Expected</span>
                <p>${escapeHtml(outcome.expected)}</p>
              </div>
              <div>
                <span>Actual</span>
                <p>${escapeHtml(outcome.actual)}</p>
              </div>
            </div>
          </article>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderRegressionQueue(): string {
  const regressions = rankRegressions(currentRuns());

  return `<section class="panel regression-panel">
    <div class="section-heading">
      <span class="card-kicker">Failure queue</span>
      <h2>Prioritized regressions</h2>
      <p>Severity and outcome weight determine triage order.</p>
    </div>
    <div class="regression-list">
      ${
        regressions.length
          ? regressions
              .map(
                ({ run, scenario, outcome }) => `<article class="regression-row">
                  <span class="severity ${outcome.severity}">${escapeHtml(outcome.severity)}</span>
                  <div>
                    <strong>${escapeHtml(outcome.label)}</strong>
                    <p>${escapeHtml(scenario.name)} · EVAL #${run.runNumber}</p>
                  </div>
                  <small>${escapeHtml(run.promptVersion)}</small>
                </article>`,
              )
              .join("")
          : `<article class="empty-state">No open regressions for this workspace.</article>`
      }
    </div>
  </section>`;
}

function renderTaskBoard(): string {
  const projectTasks = taskState.filter((task) => task.projectId === selectedProjectId);

  return `<section class="panel task-panel" id="task-board">
    <div class="section-heading with-control">
      <div>
        <span class="card-kicker">Role-aware status</span>
        <h2>Remediation task board</h2>
        <p>Status transitions change based on the selected role.</p>
      </div>
      <label class="role-picker">
        Acting as
        <select id="role-select">
          ${roles
            .map(
              (role) => `<option value="${escapeHtml(role)}" ${role === selectedRole ? "selected" : ""}>${escapeHtml(
                role,
              )}</option>`,
            )
            .join("")}
        </select>
      </label>
    </div>
    <div class="task-grid">
      ${
        projectTasks.length
          ? projectTasks
              .map((task) => {
                const transitions = getAllowedTaskTransitions(task, selectedRole);
                return `<article class="task-card priority-${task.priority.toLowerCase()}">
                  <div class="task-meta">
                    <span>${escapeHtml(task.priority)}</span>
                    <span>${escapeHtml(task.modality)}</span>
                    <span>${escapeHtml(task.due)}</span>
                  </div>
                  <h3>${escapeHtml(task.title)}</h3>
                  <p>${escapeHtml(task.description)}</p>
                  <div class="task-footer">
                    <strong>${escapeHtml(task.status)}</strong>
                    <small>Owner: ${escapeHtml(task.owner)}</small>
                  </div>
                  <div class="transition-row">
                    ${
                      transitions.length
                        ? transitions
                            .map(
                              (status) => `<button data-task-id="${escapeHtml(task.id)}" data-next-status="${escapeHtml(
                                status,
                              )}">${escapeHtml(status)}</button>`,
                            )
                            .join("")
                        : `<span>No transitions available for ${escapeHtml(selectedRole)}.</span>`
                    }
                  </div>
                </article>`;
              })
              .join("")
          : `<article class="empty-state">No remediation tasks for this workspace.</article>`
      }
    </div>
  </section>`;
}

function renderIntegrations(): string {
  const project = currentProject();

  return `<section class="panel integration-panel">
    <div class="section-heading">
      <span class="card-kicker">Mock integrations</span>
      <h2>Contained external surfaces</h2>
      <p>All integrations are local descriptions or deterministic fixtures.</p>
    </div>
    <div class="integration-grid">
      ${project.integrations
        .map(
          (integration) => `<article class="integration-card ${integration.status}">
            <div>
              <span>${escapeHtml(integration.kind)}</span>
              <strong>${escapeHtml(integration.name)}</strong>
            </div>
            <p>${escapeHtml(integration.detail)}</p>
            <small>${escapeHtml(integration.status)} · ${integration.latencyMs} ms fixture latency</small>
          </article>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderPromptDiff(): string {
  const change = promptChanges.find((candidate) => candidate.projectId === selectedProjectId);

  if (!change) {
    return "";
  }

  return `<section class="panel prompt-panel">
    <div class="section-heading">
      <span class="card-kicker">Prompts</span>
      <h2>Prompt version impact</h2>
      <p>${escapeHtml(change.fromVersion)} to ${escapeHtml(change.toVersion)} · pass rate ${change.passRateBefore}% to ${change.passRateAfter}%</p>
    </div>
    <pre class="prompt-diff">${change.diff
      .map((line) => `${line.kind === "added" ? "+" : line.kind === "removed" ? "-" : " "}${line.line} ${line.content}`)
      .map(escapeHtml)
      .join("\n")}</pre>
  </section>`;
}

function renderSdkPanel(): string {
  const project = currentProject();

  return `<section class="panel sdk-panel">
    <div class="section-heading">
      <span class="card-kicker">SDK concept</span>
      <h2>Local runner sketch</h2>
      <p>This is illustrative demo code for a mocked local harness, not a real package or third-party API.</p>
    </div>
    <pre><code>${escapeHtml(buildMockSdkSnippet(project))}</code></pre>
  </section>`;
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-project-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedProjectId = button.dataset.projectId ?? selectedProjectId;
      selectedRunId = evalRuns.find((run) => run.projectId === selectedProjectId)?.id ?? selectedRunId;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-run-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedRunId = button.dataset.runId ?? selectedRunId;
      render();
    });
  });

  document.querySelector<HTMLSelectElement>("#role-select")?.addEventListener("change", (event) => {
    selectedRole = (event.currentTarget as HTMLSelectElement).value as Role;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-task-id][data-next-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const taskId = button.dataset.taskId;
      const nextStatus = button.dataset.nextStatus as TaskStatus | undefined;
      if (!taskId || !nextStatus) {
        return;
      }

      taskState = taskState.map((task) => (task.id === taskId ? { ...task, status: nextStatus } : task));
      render();
    });
  });
}

function render(): void {
  app.innerHTML = `
    <div class="shell">
      ${renderHero()}
      ${renderDisclaimer()}
      <nav class="project-tabs" aria-label="Project selector">${renderProjectTabs()}</nav>
      <main>
        <div class="content-grid two-column">
          ${renderOnboarding()}
          ${renderProjectSetup()}
        </div>
        ${renderRunBoard()}
        ${renderTrace()}
        <div class="content-grid two-column">
          ${renderExpectedActual()}
          ${renderRegressionQueue()}
        </div>
        ${renderTaskBoard()}
        <div class="content-grid two-column bottom-grid">
          ${renderIntegrations()}
          ${renderPromptDiff()}
        </div>
        ${renderSdkPanel()}
      </main>
    </div>
  `;
  bindEvents();
}

render();
