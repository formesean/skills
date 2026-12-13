# Rugby provider compatibility

[Rugby](../README.md) · Provider contract

The active Codex or Claude Code session owns the task. Native roles handle local delegation. Paseo optionally connects providers. Keep this specification in maintainer documentation, outside routine prompts.

## 1. Build once per provider

Generate both distributions from the same two skills and three roles. Keep `rugby-mode` and `setup-rugby` under `skills/`. Install one distribution per provider.

| Mapping | Codex | Claude Code |
|---|---|---|
| Plugin manifest | Root `plugin.json` | `.claude-plugin/plugin.json` |
| Native role | `rugby-<role>.toml` | `agents/<role>.md` |
| Plugin role ID | `rugby-<role>` | `rugby:<role>` |
| Instructions | `developer_instructions` | Markdown body |
| Optional settings | `model`, `model_reasoning_effort` | `model`, `effort` |

Generate a name and description for each investigator, implementer and reviewer. Inherit provider defaults unless a supported override applies. Report unsupported overrides.

For Codex, bundle TOML under `skills/setup-rugby/assets/agents/`. Register missing roles in the active Codex home’s `agents/` when permitted. Claude Code discovers plugin agents directly. For standalone installs, prefix role names with `rugby-` to avoid collisions. Verify actual discovery before writing. Preserve customizations.

Resolve references from their owning skill on the execution host. Pass only needed excerpts when a worker lacks access. Load Paseo guidance only for orchestration.

## 2. Delegate within authority

Only the primary dispatches. Disabled delegation launches zero workers. Native-only stays with the active provider. Self-review launches no reviewer.

Investigators and reviewers leave the candidate unchanged. Implementers own assigned paths. Codex roles inherit parent permissions. Claude Code plugin agents ignore `permissionMode`. Restrict tools where supported. For checks that can write, use a disposable copy with isolated data. If required isolation is unavailable, skip unsafe execution and disclose the gap.

## 3. Route independent reviews

1. When permitted, use Paseo MCP or CLI to launch a fresh reviewer on the other provider. Verify the host, workspace and available model. Supply the reviewer instructions explicitly unless native role activation is confirmed.
2. Send the objective, constraints, relevant inputs and exact candidate, including local changes and deletions. Exclude secrets and unrelated material.
3. Track the worker ID. Collect provider, role, independently checked snapshot identity, findings, checks and gaps. Reject stale results. For review-only requests, report findings and stop. Only fix within authorized implementation.
4. If a worker fails or returns incomplete evidence, use a fresh permitted native reviewer, then disclosed self-review. Check timed-out workers before retrying. Keep mandatory independence open when unmet.

## 4. Prove compatibility

Check both skills and all roles per provider. Repeat setup with zero writes. Test disabled delegation, a stale checkout and each review direction separately using the age-18 fixture. Mark only demonstrated capabilities verified. Omit unrelated task services.

[Codex roles](https://developers.openai.com/codex/subagents/) · [Codex packaging](https://developers.openai.com/plugins/build/plugins) · [Claude Code roles](https://code.claude.com/docs/en/sub-agents) · [Claude Code plugins](https://code.claude.com/docs/en/plugins) · [Paseo MCP](https://paseo.sh/docs/mcp) · [Paseo CLI](https://paseo.sh/docs/cli)
