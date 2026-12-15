# Paseo orchestration

Only the primary dispatches. Routine setup checks availability only. Honor disabled delegation, native-only routing and self-review. Never bypass restrictions via CLI.

## Prepare

Verify host, workspace, provider, model and sharing permission. For cross-provider review, use a fresh worker on the other provider with minimal access.

Confirm the workspace contains the exact candidate, including local edits, new files and deletions. A fresh worktree may lack them. Isolate writable checks. Exclude unrelated files and secrets.

## Dispatch once

Send the objective, constraints, relevant inputs, candidate identity and expected evidence. Include role instructions unless native activation is confirmed. Forbid further delegation and publication.

- MCP — Check `list_providers`, `list_models` and `inspect_workspace`. Call `create_agent` with `provider` set to `provider/model`, explicit `workspaceId` and `initialPrompt`.
- CLI — If MCP is unavailable and CLI is permitted, use `paseo run --provider <provider> --workspace <id> --no-wait --quiet <prompt>`. Pass the prompt as one argument.

## Collect

Keep the worker ID. Check `get_agent_status` and `get_agent_activity`, or `paseo wait <id>` and `paseo logs <id>`. On timeout, inspect the same worker. Never duplicate pending work.

Accept only a completed result with the expected provider, role, independently confirmed candidate, findings, checks and gaps. Discard stale results and recheck the current candidate.

If dispatch fails or a worker ends with an authentication error, other failure or incomplete result, continue locally. Inspect any partial edits before reassigning. For review, try a permitted fresh native reviewer, then self-review. Disclose fallback and any unmet independence requirement.

Keep host and worker IDs together through handoff. Record the actual route and any fallback. Check for unexpected writes after read-only work and report them to the primary.
