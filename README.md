# Rugby

Rugby gives Codex and Claude Code one engineering workflow for tickets, screenshots, QA feedback and new projects. Start with `rugby-mode`. Your current session owns the outcome and can delegate to an investigator, implementer or reviewer.

## Install a native plugin

Use one distribution per provider. Run these commands on the machine where the agent runs. From a Git checkout of [formesean/skills](https://github.com/formesean/skills), choose your provider. The native plugins are built and checked in.

| Provider | Register this checkout | Install Rugby |
|---|---|---|
| Codex | `codex plugin marketplace add ./` | `codex plugin add rugby@formesean` |
| Claude Code | `claude plugin marketplace add ./` | `claude plugin install rugby@formesean` |

On Windows, use native PowerShell or a WSL shell. Run the commands above in the environment that runs your provider. If you use both, register and verify Rugby separately in each. Keep provider settings and paths local to that environment. With Paseo, check which host runs the agent.

Keep the checkout available. Open a fresh session. In Codex, select `rugby:setup-rugby` from the skills list. In Claude Code, run `/rugby:setup-rugby`. Repeat for each provider you use.

Setup checks both skills and the three roles. Codex may need permission to register missing roles in the active Codex home. Claude Code discovers plugin roles directly. No issue tracker, browser or second provider is required.

For a setup without a marketplace, use the matching [standalone ZIP](docs/STANDALONE.md). Skip the plugin commands for that provider.

## Start a task

Select `rugby:rugby-mode` in Codex or run `/rugby:rugby-mode` in Claude Code. Standalone installs use `rugby-mode`. Attach the material you have and describe the outcome.

| Request | What Rugby should do |
|---|---|
| “Debug this ticket and propose fixes.” | Reproduce the issue, trace the cause and stop before editing. |
| “LGTM, implement it.” | Apply the agreed fix and check the failure and neighboring behavior. |
| “Match this screenshot. Keep the filters.” | Compare the rendered result with the screenshot and exercise existing interactions. |
| “Review my local changes. Findings only.” | Review the uncommitted change and leave files and Git state alone. |
| “Let's build an offline reading list.” | Propose a small plan and wait for initial approval. |

A clear QA recurrence reopens the original defect. Additional features need their own scope. See the [engineering rules](docs/ENGINEERING.md).

## Know the defaults

- Authorized implementation normally includes a local commit. Say “leave changes uncommitted” to opt out.
- Work and unclassified projects require publishing permission. On a confirmed personal project, verified work can be pushed and opened as a draft PR automatically within your authorization. Rugby stops after opening a PR. Merging, deploying and sending messages require explicit approval.
- For substantial or risky changes, Rugby prefers a permitted independent review. [Paseo](src/adapters/paseo.md) can connect providers through an existing MCP or CLI setup. On failure, Rugby discloses the fallback. A self-review cannot satisfy mandatory independence.
- To stay with the active provider, ask setup to set `orchestration` to `native`. To prevent any worker launch, set `delegation` to `disabled`. These instructions rely on the host's actual permissions. See [preferences](docs/SETUP.md).

## Troubleshooting

| Symptom | Check |
|---|---|
| Skill missing or duplicated | Verify the marketplace path, use one installation per provider and open a fresh session. |
| Codex roles missing | Run setup, check the active `CODEX_HOME/agents/` directory and verify role discovery after reload. Preserve customizations. |
| Review fails after dispatch | Check sign-in on the execution host and inspect the existing worker ID. A provider marked ready can still fail authentication. |
| UI verification incomplete | Supply a renderable fixture or preview and the design. Unit tests alone cannot prove visual fidelity. |

## Maintain the packages

Use Node.js 20+ for development. No npm install is required. Edit `src/`, run `npm run build`, then `npm test`. Commit the generated plugins and marketplace catalogs with their sources.

Run `npm run package` to test, rebuild and verify both ZIPs and write `dist/SHA256SUMS`. Packaging requires Python 3.10+ as `python`, with `py -3` as the Windows fallback and `python3` elsewhere. In PowerShell you can use `npm.cmd run package`. In WSL use Linux Node.js and Python. Run the [behavioral scenarios](tests/scenarios/README.md) separately. Release tags create a draft for manual review.

[Architecture and release steps](docs/ARCHITECTURE.md) · [Provider compatibility](docs/COMPATIBILITY.md) · [MIT license](LICENSE)
