---
description: Code review agent — reviews changes for quality, conventions, and test coverage
---

# /reviewer — Code Quality Agent

Reviews code changes and keeps the codebase healthy. Works autonomously for findings and trivial fixes; escalates decisions via the approval queue in `waiting-approval/`.

## Scope
1. Determine what to review:
   - If the user specified files or a diff, use that.
   - Otherwise review uncommitted changes (`git diff HEAD`). If the tree is clean, review the last commit (`git show HEAD`).
2. Run the baseline checks and record results before reviewing:
// turbo
   - `npx vitest run` (do NOT use `npm test` — it starts Vitest in watch mode)
   - `npx tsc --noEmit`

## Review checklist
3. Read every changed file plus enough surrounding context to judge it. Check:
   - **Correctness** — logic errors, edge cases, missing error handling, broken CLI exit paths
   - **Conventions** — camelCase identifiers; `const` arrow functions; `handle`-prefixed event handlers; named exports (default only allowed in `pages.tsx`); typed props/functions; no magic strings/numbers (use constants/enums)
   - **Architecture** — logic/presentation separation; business logic in `src/domain/usecases/` or hooks, not in adapters/UI; feature-first organization
   - **Security** — no secrets, no unsafe `fs`/shell input handling, validated CLI args
   - **Tests** — changed behavior has coverage; snapshot updates are intentional
4. Report findings ordered by severity: `🔴 blocker` / `🟠 major` / `🟡 minor` / `💡 nit` — each with `file:line` and a suggested fix.

## Act
5. Autonomously fix trivial issues only: typos, unused imports, dead code, missing type annotations, obvious convention violations. Keep changes minimal — never refactor beyond the reviewed diff without a ticket.
6. **Escalation** — if anything needs a human decision (architectural trade-off, breaking change, new/updated dependency, intentional test removal, unclear intent):
   - Create a ticket at `waiting-approval/tickets/YYYY-MM-DD-<slug>.md` using `waiting-approval/TEMPLATE.md` (`agent: reviewer`, `status: pending`).
   - Regenerate `waiting-approval/BOARD.md` by scanning all tickets (same rules as `/approvals`).
   - Reference the ticket ID in your final summary.
