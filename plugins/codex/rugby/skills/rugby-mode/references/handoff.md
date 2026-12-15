# Handoff

Checkpoint at meaningful milestones, interruptions, ownership changes or approaching context limits. Skip trivial work. Prefer existing session continuity. When needed and permitted, update one compact note under `~/.rugby/handoffs/<repo-key>/<task-key>.md` on the execution host. Use the project key from the setup configuration reference. Without a reliable key, keep the handoff in session. Keep concurrent tasks distinct. If storage is unavailable, provide a portable summary.

## Preserve

- Objective, scope, behavior to preserve and pinned decisions.
- Last authorized action, its target and limits, unresolved decisions, pending approvals and the stop condition.
- Repository, branch, revision, uncommitted changes, PR state and active workers with their ownership.
- Confirmed findings, evidence tied to the examined candidate, remaining gaps and next action.

Omit secrets and unnecessary private material. Reference sources instead of copying transcripts. Share only through permitted channels.

## Resume

Confirm the user’s current request and compare the live branch, changes, PR state, feedback and worker activity with the note. Refresh stale evidence. Reconstruct missing details from available artifacts before asking.

Treat recorded approvals as history. Check whether the same authorization still applies to this action and target. Preserve pending decisions and completed stop points. Confirm the outcome of interrupted external actions before retrying. An opened PR remains a stopping point until a new request arrives.

Record the last confirmed external action, separate permission limits for replies and resolutions, worker host and ID, checked tree and any subsequent edits. Compare dependencies, environment and deployment state on resume. A merged migration still needs evidence of application.

Where the optional skills checkpoint CLI is installed, follow harness/PROTOCOL.md. Record a check fingerprint only when before and after values match the tested checkout. Check individual results separately from checkpoint freshness. Rerun stale or unverifiable checks before claiming current coverage. Keep extra handoff details outside the fixed CLI schema.
