# CLAUDE.md - Development Guide

This project uses AI-assisted development. Rules in `.cursor/rules/` provide guidance.

## Installed Templates

- **Shared** (always included): Core principles, code quality, security, git workflow, communication
- **javascript-expert**: JavaScript and TypeScript — Node.js, React, type system, performance, and testing
- **ml-ai**: Machine learning and AI systems (model development, deployment, monitoring)
- **qa-engineering**: Quality assurance programs for confident, rapid software delivery
- **cli-tools**: Command-line applications and developer tools (Cobra, Commander, Click)

## Rule Files

All rules are in `.cursor/rules/`. The AI assistant reads these automatically.

#### Shared Rules

| Rule | Purpose |
|------|---------|
| `core-principles.mdc` | Honesty, simplicity, testing requirements |
| `code-quality.mdc` | SOLID, DRY, clean code patterns |
| `security-fundamentals.mdc` | Zero trust, input validation, secrets |
| `git-workflow.mdc` | Commits, branches, PRs, safety |
| `communication.mdc` | Direct, objective, professional |

#### Javascript-expert Rules

| Rule | Purpose |
|------|---------|
| `javascript-expert-language-deep-dive.mdc` | language deep dive guidelines |
| `javascript-expert-node-patterns.mdc` | node patterns guidelines |
| `javascript-expert-overview.mdc` | overview guidelines |
| `javascript-expert-performance.mdc` | performance guidelines |
| `javascript-expert-react-patterns.mdc` | react patterns guidelines |
| `javascript-expert-testing.mdc` | testing guidelines |
| `javascript-expert-tooling.mdc` | tooling guidelines |
| `javascript-expert-typescript-deep-dive.mdc` | typescript deep dive guidelines |

#### Ml-ai Rules

| Rule | Purpose |
|------|---------|
| `ml-ai-data-engineering.mdc` | data engineering guidelines |
| `ml-ai-deployment.mdc` | deployment guidelines |
| `ml-ai-model-development.mdc` | model development guidelines |
| `ml-ai-monitoring.mdc` | monitoring guidelines |
| `ml-ai-overview.mdc` | overview guidelines |
| `ml-ai-security.mdc` | security guidelines |
| `ml-ai-testing.mdc` | testing guidelines |

#### Qa-engineering Rules

| Rule | Purpose |
|------|---------|
| `qa-engineering-automation.mdc` | automation guidelines |
| `qa-engineering-metrics.mdc` | metrics guidelines |
| `qa-engineering-overview.mdc` | overview guidelines |
| `qa-engineering-quality-gates.mdc` | quality gates guidelines |
| `qa-engineering-test-design.mdc` | test design guidelines |
| `qa-engineering-test-strategy.mdc` | test strategy guidelines |

#### Cli-tools Rules

| Rule | Purpose |
|------|---------|
| `cli-tools-architecture.mdc` | architecture guidelines |
| `cli-tools-arguments.mdc` | arguments guidelines |
| `cli-tools-distribution.mdc` | distribution guidelines |
| `cli-tools-error-handling.mdc` | error handling guidelines |
| `cli-tools-overview.mdc` | overview guidelines |
| `cli-tools-testing.mdc` | testing guidelines |
| `cli-tools-user-experience.mdc` | user experience guidelines |

## Customization

- Create new `.mdc` files in `.cursor/rules/` for project-specific rules
- Edit existing files directly; changes take effect immediately
- Re-run to update: `npx @djm204/agent-skills javascript-expert ml-ai qa-engineering cli-tools`
