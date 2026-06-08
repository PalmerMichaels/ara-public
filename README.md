# Autonomous IDE Workspace Demo

This repository is an original public clean-room demo for the Ara assignment in the YC 2026 public reimplementation initiative. It demonstrates a self-driving IDE/workspace concept for software teams without using proprietary source, private data, logos, trademarks, marketing copy, visual design, or assets.

The app is not affiliated with Ara, YC, or any referenced third party. All repositories, files, people, logs, metrics, tasks, branches, integrations, and review artifacts are synthetic mock data.

## What It Demonstrates

- Repository and task intake for routing engineering work into the right context.
- Planning board for agent-sized task stages.
- Agent-run simulation with synthetic logs and progress state.
- Code review checklist with explicit human gates.
- Synthetic file and diff summaries.
- Team handoff packaging for review-ready work.
- Mock integrations for repository metadata, CI, chat, and issue tracking.
- Workspace metrics and visible clean-room disclaimers.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run validation checks:

```bash
npm run validate
```

## Validation

The `scripts/validate.mjs` script checks that required seed-data collections exist, tasks cover the main workflow stages, agent runs include meaningful synthetic logs, and clean-room disclaimers are present in the app, plan, and README.

## Clean-Room Disclaimer

This is a standalone public demo created from high-level public assignment scope only. It does not copy or depend on any proprietary implementation, private data, product screenshots, branding, logos, or assets. The product behavior, information architecture, styling, text, and data are original and synthetic.
