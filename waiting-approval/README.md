# ⏳ Waiting Approval

The human-in-the-loop queue for this project's agents. Autonomous agents file **tickets** here whenever they hit something that needs a human decision.

## How it works

1. **Agents file tickets** — `/reviewer`, `/developer`, `/documenter`, and `/planner` create files in `tickets/` using `TEMPLATE.md` whenever they need a decision (architecture, breaking changes, publishing, ambiguity).
2. **`/approvals` renders the board** — run `/approvals` to scan all tickets and regenerate `BOARD.md` (Asana-style board grouped by status), plus a digest of what needs your call.
3. **You decide** — reply in chat (e.g. "approve TKT-20261228-01") or edit the `status` field in the ticket directly (`approved`, `rejected`, `on-hold`).
4. **Approved tickets become work** — `/developer` picks up `status: approved` tickets automatically when invoked without a specific task.

## Ticket format

Tickets are markdown files named `YYYY-MM-DD-<slug>.md` in `tickets/` with YAML frontmatter (`id`, `title`, `agent`, `status`, `priority`, `created`, `decided`). See `TEMPLATE.md`.

| Status      | Meaning                                        |
| ----------- | ---------------------------------------------- |
| `pending`   | Waiting for your decision                      |
| `approved`  | You signed off — agents may implement it       |
| `rejected`  | Decided no — kept for history                  |
| `on-hold`   | Parked — revisit later                         |
