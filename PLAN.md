# Implementation Plan

## Target

Ashr clean-room public implementation: an original web app demonstrating automated multi-modal testing for agents.

## Scope

- Build a runnable TypeScript web app using Vite.
- Model onboarding and workspace/project setup.
- Include core workflow screens for evaluation runs, traces, expected-vs-actual diffs, prompt changes, regression triage, and mocked integrations.
- Use synthetic data for voice, text, browser, generated website, image, file, and tool-call scenarios.
- Add role-aware task/status management for QA, engineering, product, compliance, and read-only roles.
- Include tests for scoring, multimodal coverage, onboarding progress, and workflow permissions.
- Document clean-room constraints and local validation steps.

## Clean-Room Rules

- Use only public descriptions and observable high-level product behavior.
- Do not copy proprietary source, private data, branding, logos, marketing copy, visual design, screenshots, assets, or customer workflows.
- Do not use real integrations, credentials, external customer data, or access-controlled behavior.
- Keep all data, artifacts, users, companies, traces, tool calls, and IDs synthetic.

## Validation

- `npm run test`
- `npm run build`
- `npm run validate`
