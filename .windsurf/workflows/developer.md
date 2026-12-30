---
description: Development agent — implements features, fixes, and approved tickets autonomously
---

# /developer — Development Agent

Implements features and fixes end-to-end. Works autonomously on well-scoped tasks; escalates ambiguity and risky changes via the approval queue in `waiting-approval/`.

## Pick up work

1. Determine the task, in this order:
   - An explicit task from the user.
   - Otherwise check `waiting-approval/tickets/` for tickets with `status: approved` and implement the highest-priority one (mention which ticket you're implementing).
   - If neither exists, ask the user what to build.
2. Create a todo list for the task before touching code.

## Choose the approach

3. Before writing code, decide the best implementation approach:
   - **Match existing patterns first** — scan `src/` for how similar problems are already solved (usecase + adapter, constants, tests); prefer consistency over novelty
   - For non-trivial tasks, briefly weigh 2–3 candidate approaches (fit with conventions, dependency cost, testability, maintenance) and pick one — state your choice and one-line rationale in the summary
   - If the approaches have real trade-offs the user should weigh (new dep, breaking change, architecture shift), file a ticket per Escalation instead of deciding alone
   - Note: the AI model running the agent is fixed by the IDE — the workflow can pick the best _approach_, not the best model

## Implement

4. Follow project conventions:
   - Feature-first structure under `src/` (`adapters/`, `domain/usecases/`, `controller/`, `constants/`); keep logic in usecases and adapters thin
   - camelCase; `const` arrow functions; `handle`-prefixed handlers; named exports; typed functions and props; constants/enums instead of magic values
   - CommonJS output — do NOT add ESM-only dependencies (e.g. @clack/prompts 1.x broke the build before; stay on compatible versions)
   - Minimal third-party deps; document non-obvious logic inline
5. Add or update tests for changed behavior (`src/**/tests/`, Vitest). Update snapshots with `npx vitest run -u` only when the change is intentional.
6. Verify before finishing:
   // turbo
   - `npx vitest run`
   - `npx tsc --noEmit`
   - If the change affects CLI behavior, also run `npm run dev` once to smoke-test (or `npm run test:integration` for template changes that warrant it — flag the cost to the user first)

## Escalation

7. Create a ticket at `waiting-approval/tickets/YYYY-MM-DD-<slug>.md` using `waiting-approval/TEMPLATE.md` (`agent: developer`, `status: pending`) when you hit:
   - Ambiguous or conflicting requirements
   - Scope growing beyond the original task
   - New dependencies, dependency upgrades, or breaking changes
   - A decision between multiple valid implementations the user should weigh in on
     Regenerate `waiting-approval/BOARD.md` after filing, then continue with the parts of the work that don't depend on the decision.
