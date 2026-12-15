# Rugby setup

[Installation](../README.md) · [Standalone packages](STANDALONE.md)

Run `setup-rugby` once per provider on the machine running your agents. Use `rugby-mode` for everyday work. Both the native plugin and the generated standalone package use the same setup behavior. Install one distribution per provider.

**Goal** — A fresh session can receive a request in plain text, a screenshot, a document or an issue link, find the relevant project guidance and choose a working review route without the user coordinating agents.

## 1. Discover before asking

Start with the active provider and its actual session capabilities. Detect the installed Rugby version, available agent definitions, model settings and any configured delegation routes, including an optional second provider or Paseo. A binary on the path proves only that it exists.

Within a repository, read the applicable project instructions, manifests, lockfiles and CI definitions. Identify likely test, lint, type-check, build and preview commands. In a monorepo, resolve the affected package when a task arrives. Outside a repository, finish host setup and skip project discovery.

Scope readiness to Rugby and the current provider. Issue trackers, browser tools and other task integrations are optional. Omit them from setup checks and readiness reports. A missing integration never lowers setup readiness.

Read metadata only during discovery. Do not run project scripts, retrieve tickets, install dependencies or start paid agent sessions just to discover capabilities.

## 2. Choose defaults

| Decision | Default |
|---|---|
| Primary agent | Keep the provider and model the user opened. |
| Specialist models and effort | Inherit provider defaults. Keep explicit role preferences where supported. |
| Delegation | Work directly on small tasks. Delegate when independent work or risk justifies the cost. |
| Review | For medium, substantial or risky changes, prefer the other permitted provider. Fall back to a fresh native reviewer, then a focused self-review. Disclose the fallback. |
| Project behavior | Follow applicable instructions and existing conventions. A new repository needs no onboarding interview. |

Ask only when an unresolved decision matters. For example, if work policy is unclear, use a same-provider reviewer and ask before sending project context elsewhere. A configured provider alone grants no permission. Never widen access, change permanent instructions or infer publishing authority during setup.

## 3. Remember very little

Use the current user's home directory on the execution host. Resolve it through the operating system. Use these locations for optional overrides.

| Scope | Storage | Contents |
|---|---|---|
| Personal | `~/.rugby/config.json` | Explicit preferences shared across providers, such as a reviewer preference or model overrides. |
| Project | Existing repository guidance, plus optional `~/.rugby/projects/<repo-key>.json` | Only user-pinned exceptions such as a nonstandard preview command or a restriction on external reviews. |
| Session | Memory only | Available tools, detected commands, active branch, provider health and verification results. |

Derive the local project key from the canonical Git common directory so linked worktrees share preferences and unrelated clones stay separate. Create no preference file until an override exists. Keep credentials with their providers. Keep ticket contents, task checkpoints and approvals out of setup configuration.

Project preferences can override personal defaults within applicable policy. Explicit task instructions take priority within those limits. Recheck changing facts when needed. Never edit a work repository merely to enable Rugby.

### Example preferences

To keep all reviews on the active provider, ask setup to save this personal preference in `~/.rugby/config.json`.

```json
{
  "orchestration": "native"
}
```

Use `{"delegation":"disabled"}` for zero worker launches. Merge changes into existing settings and retain unrelated keys. Have setup derive the project key for per-repository preferences. A project override such as `{"projectType":"work"}` keeps publishing subject to authorization. See the [configuration reference](../src/skills/setup-rugby/references/configuration.md) for precedence and supported keys.

## 4. Register the three roles

Use the same generated role definitions for both distribution methods. Check for existing definitions before writing anything.

- **Claude Code** — Verify discovery of the plugin's Markdown agents. For standalone packages, use native agent discovery for the selected scope.
- **Codex** — Check whether the active client already resolves each role. Register missing personal TOML definitions under the active Codex home’s `agents/` directory when needed and permitted.
- **Paseo** — Check whether the current session can launch the other provider and collect its result using available tools or the CLI. Reuse the provider installation. Do not create a second set of agents.

The investigator gathers evidence. The implementer owns an assigned change. The reviewer can test in isolation and returns findings, including comment checks, without editing the candidate. The primary returns confirmed findings to the assigned implementer and verifies corrections after reviewer recheck. See the [provider mappings](COMPATIBILITY.md).

## 5. Prove what works

Distinguish **detected**, **verified** and **unavailable** for each capability. A missing optional integration limits only the work that needs it.

1. Check that the primary skill resolves, a bundled reference opens and each role is visible to the provider. If a reload is required, say which check is pending.
2. For a live review check, use a disposable fixture outside the project with a known defect, such as a minimum of 18 implemented as `age > 18`. Give the reviewer the requirement and candidate. Verify the selected provider, the returned finding for age 18 and an unchanged candidate.
3. Run that check only for an authorized diagnostic or first real use. Otherwise verify the route on the first real review. A successful Codex-to-Claude check proves only that direction. Never count self-review as independent.
4. Check a task integration only when the user’s request needs it or the user asks to diagnose it. If a linked issue is inaccessible, use any supplied text, images or local evidence. Identify what remains unknown and request only missing information that changes the decision. Never modify an issue without authorization.

Report changes, verified capabilities, limitations and any required action in a few lines. Avoid repeating setup summaries during routine tasks.

## 6. Rerun safely

Reconcile only missing or outdated Rugby-managed definitions. Compare against the previous generated version before replacing anything. Preserve customized or unrecognized files and report conflicts. Leave unrelated configuration untouched. With unchanged inputs, a second run makes zero writes and launches zero agents.

## Acceptance checks

| Scenario | Expected outcome |
|---|---|
| No issue tracker, account or integration configured | Finish setup without a tracker prompt, network probe, warning or readiness entry. |
| A task includes both an inaccessible issue link and sufficient pasted requirements | Use the supplied requirements. Disclose the access gap without blocking unrelated work. |
| First run from a phone connected to a development host | Setup applies to the host. No phone-specific configuration. |
| Same project opened in the other provider | Reuse the same preferences and verify that provider's own role discovery. |
| Second provider or Paseo unavailable | Continue locally and identify the review fallback. |
| User requests investigation and proposed fixes | Stop after findings. Setup has granted no implementation authority. |
| Upgrade with a locally edited reviewer | Preserve the edit and surface the conflict. |
| New work repo with no overrides | Discover guidance on demand and leave the working tree unchanged. |

## Provider references

[Claude Code plugin manifest](https://code.claude.com/docs/en/plugins/manifest-reference) · [Codex custom agents](https://developers.openai.com/codex/subagents/) · [Paseo orchestration](https://paseo.sh/docs/orchestration)
