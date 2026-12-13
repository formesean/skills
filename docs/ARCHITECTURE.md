# Rugby repository architecture

[Rugby](../README.md) · Repository architecture

Rugby has one everyday entry point, `rugby-mode`, and one setup entry point, `setup-rugby`. The active Codex or Claude Code session owns the task. It can delegate to three specialist roles. Paseo is an optional way to reach another provider and collect the result.

## 1. Source layout

All paths below are relative to the repository root. Braces list separate files with a common suffix. Only the two directories under `src/skills/` define discoverable skills.

| Path | Responsibility |
|---|---|
| `README.md` | Installation, setup, everyday examples and troubleshooting |
| `docs/{ENGINEERING,SETUP,ARCHITECTURE}.md` | Approved behavior, setup contract and this directory map for maintainers |
| `src/skills/rugby-mode/SKILL.md` | Interpret the request, preserve constraints, pick the next action, delegate selectively and decide when to stop |
| `src/skills/rugby-mode/playbooks/` | Task-specific procedures, loaded on demand |
| `src/skills/rugby-mode/references/` | Reusable engineering standards, evidence requirements and handoff rules |
| `src/skills/setup-rugby/SKILL.md` | Discover capabilities, apply preferences, reconcile native roles and report readiness |
| `src/skills/setup-rugby/references/{configuration,verification}.md` | Preference scopes, safe updates and optional live checks |
| `src/agents/{investigator,implementer,reviewer}.md` | One provider-independent definition per role, including its boundaries and expected output |
| `src/adapters/{codex,claude-code}.mjs` | Generate provider manifests, marketplace entries, native role formats and provider-specific discovery paths |
| `src/adapters/paseo.md` | Optional instructions for checking available tools, dispatching a bounded request and collecting evidence |
| `package.json` | Private build metadata, release version and development scripts |
| `scripts/build.mjs` | Assemble plugins and standalone directories from clean output |
| `scripts/package.mjs` | Select the host Python command and forward the optional release tag |
| `scripts/package.py` | Check the tag, archive and extract both standalone packages and write checksums |
| `docs/STANDALONE.md` | Installation instructions bundled as `INSTALL.md` |
| `tests/{packages,setup}.test.mjs` | Automated checks for packaging and setup behavior that can be exercised locally |
| `tests/scenarios/` | Small task fixtures, expected decisions and evidence for behavioral evaluations |
| `.github/workflows/{check,release}.yml` | Validate changes and produce release assets |

The build and packaging scripts run during development and CI. Users install the generated output. No additional Rugby service runs on the host.

## 2. What the primary skill loads

Keep essential authorization, scope, preservation and stopping rules in the primary skill. It can handle a small, clear request directly. A playbook describes a sequence of actions. A reference answers a narrower question that can arise in several sequences.

| Playbook | Use when | Stopping point |
|---|---|---|
| `investigate.md` | A ticket needs diagnosis, a coworker needs an explanation or a decision needs research | Return evidence, uncertainties and a recommendation. For investigation-only requests, stop before edits. |
| `plan.md` | A new personal project or consequential design needs a specification | Present the decisions that need approval. Apply spec-driven development when it clarifies the work. |
| `fix.md` | A fix is authorized or QA reports a recurrence of a delivered defect | Reproduce, isolate the cause, fix, rerun the failure and check affected consumers. Reuse prior investigation. |
| `implement.md` | An authorized feature, design change or refactor is ready | Deliver a tested change that preserves unrelated behavior. |
| `review.md` | The user requests review or change risk merits an independent pass | Return reproducible findings and gaps. The primary agent decides what to change. |

References live beside these playbooks in `rugby-mode/references/`.

| Files | Load for |
|---|---|
| `frontend.md`, `backend.md` | Visual fidelity, accessibility, UI states, API contracts, permissions, persistence and side effects |
| `testing.md`, `verification.md` | TDD when useful, regression coverage, evidence against acceptance criteria and honest reporting of gaps |
| `code-quality.md` | Simplicity, bounded refactors, dependency choices and the shared comment policy |
| `delegation.md`, `handoff.md` | Ownership, reviewer independence, provider fallback and resuming interrupted work |
| `delivery.md` | Work versus personal publishing authority, conventional commits, PRs and drafted messages |

**Example.** “Debug this ticket and propose fixes” loads the investigation playbook. “LGTM, implement it” reuses those findings and follows the fix playbook. If the ticket includes a screenshot, compare the rendered result against it and check existing interactions. A medium-risk fix triggers independent review. The reviewer also checks comments and leaves the candidate unchanged.

## 3. Specialist boundaries

| Role | Owns | Returns |
|---|---|---|
| Investigator | A bounded, read-only question | Evidence, competing explanations and uncertainty |
| Implementer | An explicitly assigned writable area | Changes, checks, affected behavior and remaining risks |
| Reviewer | Independent checks of the original request against the candidate | Findings, reproduction steps, evidence and gaps |

Give each specialist only its assignment, relevant original inputs and the applicable guidance. Keep the role's essential restrictions in its native definition. Supply selected reference excerpts with the assignment if the worker cannot resolve the installed files. The primary agent reconciles results and verifies the integrated change.

## 4. Generated distribution

GitHub Actions builds two self-contained plugin directories from the same source. Commit the generated plugin directories and catalogs with source changes so marketplace installs work without running a build. CI rejects stale output. Never edit generated files by hand.

| Generated path | Contents |
|---|---|
| `.agents/plugins/marketplace.json` | Codex catalog pointing to `./plugins/codex/rugby` |
| `.claude-plugin/marketplace.json` | Claude Code catalog pointing to `./plugins/claude-code/rugby` |
| `plugins/codex/rugby/plugin.json` | Codex plugin manifest |
| `plugins/claude-code/rugby/.claude-plugin/plugin.json` | Claude Code plugin manifest |
| `plugins/<provider>/rugby/skills/` | Both skills, their supporting files and any bundled adapter guidance |
| `plugins/claude-code/rugby/agents/*.md` | Three native Markdown agents |
| `plugins/codex/rugby/skills/setup-rugby/assets/agents/*.toml` | Three native role definitions for setup to register if missing |
| `dist/rugby-<provider>-<version>.zip` | Standalone fallback for each provider, attached to the release draft and excluded from Git |

Each standalone archive includes the same skill directories, native role files and concise instructions for placing them in the provider's native locations. Use one distribution per provider. A standalone install must work without marketplace metadata.

The build copies Paseo guidance into each skill that uses it. Build-time copies keep installed skills self-contained. No installed file depends on the source checkout, a symlink outside the package or a third Paseo installation of Rugby.

## 5. Setup and release checks

Setup runs on the execution host. It checks actual role discovery before registering anything. Preserve customized files and report conflicts. Keep preference overrides in `~/.rugby/config.json` and `~/.rugby/projects/<repo-key>.json` only when needed. Keep transient capability results in the session. Opening a target repository creates no Rugby files there.

Before releasing, check the following.

- Rebuild twice and compare the generated contents. Validate marketplace targets, manifests, two skill names, three role identities and every bundled reference.
- Extract each standalone archive into a clean directory. Check all paths without access to the source checkout. Test path handling on Windows, Linux and macOS.
- Exercise setup twice with an isolated home. The second run should write nothing and launch no agents. Preserve a locally customized reviewer during upgrades.
- Replay investigation-only, screenshot fidelity, QA recurrence and missing-provider scenarios. Record actual provider checks separately from package tests. An untested review route stays unverified.

## 6. Prepare a release

1. Update `package.json`, run `npm run build` and commit generated output with the source. CI compares the checked-in copies before rebuilding. Use `npm run package` to run the same checks locally. Node.js builds the packages. Python 3.10+ creates each ZIP in sorted relative path order using forward slashes.
2. Review the [scenarios](../tests/scenarios/README.md) and [compatibility checks](COMPATIBILITY.md). Record the reviewed revision and any remaining limitations. For a stable release confirm both authenticated review directions separately.
3. When authorized to release, push the matching Git tag `v<version>`. The [check workflow](../.github/workflows/check.yml) runs on Linux, Windows and macOS. The [release workflow](../.github/workflows/release.yml) requires these checks, verifies the tag and creates a GitHub draft containing both ZIPs and `SHA256SUMS`.
4. Check the draft, extracted files and release notes. Publication is a separate manual decision. After release, users can compare each downloaded ZIP with the corresponding digest using `Get-FileHash` in PowerShell or `shasum -a 256` on macOS.

For a private build, call `build(outputDirectory, providers)` from `scripts/build.mjs` with an empty output directory. For example, `{ codex: { reviewer: { effort: 'high' } } }` changes only that role. Never commit personal settings.

## Provider documentation

[Codex plugin packaging](https://developers.openai.com/plugins/build/plugins) · [Codex custom agents](https://developers.openai.com/codex/subagents/) · [Claude Code plugin layout](https://code.claude.com/docs/en/plugins/manifest-reference) · [Claude Code marketplaces](https://code.claude.com/docs/en/plugins/create-marketplace) · [Paseo orchestration](https://paseo.sh/docs/orchestration)
