---
description: Approval board agent — scans waiting-approval tickets and renders the decision board
---

# /approvals — Waiting-For-Me Agent

Your human-in-the-loop board. Scans `waiting-approval/tickets/`, rebuilds `BOARD.md` as an Asana-style board, and presents what needs your decision. Agents can only *file* tickets — only you change their status.

## Rebuild the board
1. Scan `waiting-approval/tickets/*.md` and parse each ticket's YAML frontmatter: `id`, `title`, `agent`, `status`, `priority`, `created`, `decided`.
2. Regenerate `waiting-approval/BOARD.md`:
   - Group tickets into columns: `📥 Pending Approval`, `⏸️ On Hold`, `✅ Approved`, `❌ Rejected`
   - One markdown table per column: `| ID | Title | Agent | Priority | Created/Decided |` — sort by priority (high → low), then oldest first
   - Update `_Last updated:_` with today's date
   - Use `—` placeholder rows for empty columns

## Report
3. Give the user a digest of `pending` tickets, one line each:
   - `TKT-… · [priority] · title — decision needed: <one-line summary from "Decision needed">`
   - Read the ticket body when the summary isn't obvious.
4. If nothing is pending, say the queue is clear.

## Record decisions
5. When the user decides (e.g. "approve TKT-20261228-01", "reject the docker ticket", "hold 02"):
   - Edit the ticket file: set `status` and fill `decided: YYYY-MM-DD` (add a `## Decision` note if the user gave a reason)
   - Regenerate `BOARD.md`
   - If approved, remind the user that `/developer` can pick it up.
