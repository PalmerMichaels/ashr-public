# Ashr Public Clean-Room Demo

This repository contains an original TypeScript/Vite web app for the Ashr public implementation target. It demonstrates automated multimodal testing for agents with synthetic user journeys, trace replay, custom scoring, regression triage, prompt diffs, role-aware remediation tasks, mocked integrations, and local-only seed data.

## Clean-Room Disclaimer

This is a public clean-room demo. It is not affiliated with or endorsed by Ashr, Y Combinator, or any customer shown in public materials. It does not copy proprietary code, private data, trademarks, logos, branding, marketing copy, visual design, assets, production traces, customer workflows, access-controlled behavior, credentials, or live third-party integrations.

All scenarios, companies, artifacts, identifiers, metrics, tool calls, UI copy, and workflows in this repository are synthetic and original.

## What The Demo Shows

- Onboarding for a contained agent test harness.
- Workspace and project setup for multiple synthetic agent teams.
- Multimodal scenario coverage for voice, chat, browser, image, file, generated page, and tool-call inputs.
- Evaluation run board with weighted custom metrics.
- Full trace timelines with synthetic artifacts and tool calls.
- Expected-vs-actual assertion views for failures.
- Prioritized regression queue based on severity and outcome weight.
- Role-aware task/status transitions for QA, engineering, product, compliance, and read-only users.
- Mock SDK, browser sandbox, artifact, alerting, issue tracker, and CI integrations.

## Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Validation

Run tests:

```bash
npm run test
```

Build the app:

```bash
npm run build
```

Run the full validation sequence:

```bash
npm run validate
```

## Project Structure

- `src/data/seedData.ts`: synthetic workspaces, scenarios, traces, outcomes, tasks, and prompt diffs.
- `src/core/evaluation.ts`: weighted scoring, project health, regression ranking, onboarding progress, and role-transition logic.
- `src/core/evaluation.test.ts`: Vitest coverage for scoring, multimodal fixtures, onboarding, and role-aware status changes.
- `src/main.ts`: interactive vanilla TypeScript app rendering and local state handling.
- `src/styles.css`: original responsive dashboard styling.

## Notes

The app intentionally uses local fixture descriptors such as `mock-sdk://`, generated artifact names, and synthetic tool calls. Nothing in this demo contacts production Ashr systems, external agent services, customer applications, or real data stores.
