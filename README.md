# Rugby

Rugby gives Codex and Claude Code one engineering workflow for tickets, screenshots, QA feedback and new projects. Start with `rugby-mode`. Your current session owns the outcome and can delegate to an investigator, implementer or reviewer.

## Install from GitHub

Run your provider’s commands from any directory on the agent host. If you use both Windows PowerShell and WSL, install separately in each. With Paseo, check which host runs the agent.

### Codex

```sh
codex plugin marketplace add formesean/skills
codex plugin add rugby@formesean
```

### Claude Code

```sh
claude plugin marketplace add formesean/skills
claude plugin install rugby@formesean
```

### Other installation methods

Choose one method per provider.

- **Local checkout** — From the root of your [clone](https://github.com/formesean/skills) (the folder containing this README), use `./` in place of `formesean/skills` in the marketplace command. Run the install command unchanged and keep the checkout available.
- **Standalone ZIP** — Follow the [standalone instructions](docs/STANDALONE.md) and skip the marketplace commands.

## Set up Rugby

Open a fresh session. In Codex, select `rugby:setup-rugby` from the skills list. In Claude Code, run `/rugby:setup-rugby`. Standalone installs use `setup-rugby`.

Setup checks both skills and the three roles. Codex may need permission to register missing roles in the active Codex home. Claude Code discovers plugin roles directly. No issue tracker, browser or second provider is required.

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

- The primary handles small fixes directly. For substantial work with clear ownership, it assigns a Rugby implementer before editing, even for one cohesive feature. Independent areas can run in parallel. If delegation is unavailable or unsafe, the primary explains why and retains responsibility for delivery.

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

## Delivery checks and compatibility

The bundled [staged check](src/skills/rugby-mode/scripts/check-staged.mjs) runs the trusted devkit checker, reports the checked base and tree, and fails if either moves during the check. It never creates a commit or installs a Git hook. The reviewer flags unnecessary comments without editing. The assigned implementer fixes confirmed findings and reruns tests. The primary verifies the corrected snapshot and handles cleanup on solo tasks or after a safe takeover. Git hooks run by default. Skipping one requires an explicit request for that operation. The [delivery procedure](src/skills/rugby-mode/references/delivery.md) covers the staged ai-devkit checker, manual coverage and optional installations. A required checker failure blocks committing. Reviewers report comment coverage and the candidate they inspected.

The root skills package still supports debug, review and verify with optional reviewer and verifier roles. Rugby builds from src/ and uses its own provider packages and roles. Keep the [checkpoint protocol](harness/PROTOCOL.md) available for interrupted work.

**Task prompt** — “Fix the reported defect, test the original failure and nearby behavior, and report the reviewed revision. Keep replies private.”

**Stakeholder template** — “We reproduced [symptom] on [environment]. [Check] passed on [revision]. We still need [evidence] before confirming [remaining outcome].”
