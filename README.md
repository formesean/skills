# Engineering skills

Use `debug` for failure investigation, `review` for independent judgment, and `verify` for acceptance evidence. One agent owns the task from the ticket or idea through the final handoff.

## Install

Claude Code:

```sh
claude plugin marketplace add formesean/skills
claude plugin install skills@formesean
```

Codex plugin CLI:

```sh
codex plugin marketplace add formesean/skills
codex plugin add skills@formesean
```

Both manifests use the same `skills/` directory. Claude Code loads the worker roles from its plugin. With ai-devkit, run its Codex installer to make `reviewer` available at user scope. For a standalone Codex setup, put the desired TOML from `.codex/agents/` in `${CODEX_HOME:-$HOME/.codex}/agents/` for all projects, or in a project's `.codex/agents/` for that project. Preserve existing roles with the same name. [ai-devkit installation](https://github.com/formesean/ai-devkit#install)

### Upgrade from 0.4

Update the plugin through your client. If you copied files by hand, retire your copies of `answer`, `frame`, `implement`, `pin`, `plan`, `ship`, and `which`, and the `explorer` role. Use the task prompts and templates below in place of the retired entry points. Update any local prompts that name them.

## Standing instructions

With ai-devkit, the installer links its engineering agreement into both clients. It is the source of standing owner instructions for the combined setup. Standalone users can keep their own agreement and use the task prompts below as needed. Keep project-specific verification commands and limits in the project. [Engineering agreement](https://github.com/formesean/ai-devkit/blob/main/codex/AGENTS.md)

## Task prompts

| Situation | Task prompt |
| --- | --- |
| Work ticket | Own ABC-123 through a verified local change. Draft the PR and QA handoff. |
| QA regression | Reproduce this QA report, fix the cause, and rerun the original scenario. |
| Coworker question | Check this against current source and draft a reply I can send. |
| Personal idea | Propose the smallest viable version, what counts as done, and any decision that needs my input. |
| Cross-provider review | Use Paseo to have the other provider review this diff against ABC-123. Resolve confirmed findings and verify the final revision. |

## Skills and workers

| Skill | Use it for |
| --- | --- |
| [debug](skills/debug/SKILL.md) | Establish the cause of a reported failure and collect before/after evidence for a fix. |
| [review](skills/review/SKILL.md) | Find defects across the actual diff, acceptance criteria, and affected callers. |
| [verify](skills/verify/SKILL.md) | Match acceptance criteria to observed checks and report uncovered behavior. |

Use `reviewer` for an independent read-only pass. In Codex it can inspect the diff and callers with commands such as `git diff`, `git show`, and `rg`. Codex subagents inherit the parent session's sandbox and approvals. Launch a separate review session with `codex --sandbox read-only --ask-for-approval never` and ask that session to delegate to `reviewer` when the host must block file writes. Limit write-capable connected tools through the review host too. Claude's reviewer has a read-only tool allowlist. [Codex subagent permissions](https://developers.openai.com/codex/subagents)

Reserve `verifier` for a check that benefits from separate execution, such as a specific test environment. If using Paseo, start the reviewing provider with read-only host permissions and give the worker only the relevant criteria, revision, paths, and expected evidence. See the [optional checkpoint and handoff protocol](harness/PROTOCOL.md) for longer or delegated tasks.

## On-demand templates

**Stakeholder reply.** Draft a direct answer for the recipient. Distinguish observations, source evidence, and confirmed product intent. Keep citations outside the draft. For an unresolved QA result, use “I verified [observed result] on [build and environment]. [Missing evidence] is still open. The next check is [specific check].” Use only confirmed claims and avoid promising that the sender will run the check or follow up. Sending requires authorization.

**PR and QA handoff.** Use repository naming conventions and the PR template. Summarize the change and why it was needed. Include the revision, observed checks, meaningful gaps, and the next check QA can run. Prepare a commit message if requested. Publish only the authorized operation. For recurring setup, keep a [reusable verification recipe](skills/verify/references/project-verification.md#reusable-project-recipe) in the application repository.

## Development

Python 3.11+ and Git are sufficient for repository checks.

```sh
python harness/validate.py
python -m unittest discover -s tests -v
```

Use the [behavioral evaluations](evals/README.md) to compare workflow outcomes and token use. The [November 14 audit](docs/audit-2026-11-14.md) records the earlier ten-skill version.

[MIT license](LICENSE)
