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

Both manifests point to the same `skills/` directory. Claude's plugin includes its worker roles from `agents/`. To use a role in another Codex project, copy the selected TOML from `.codex/agents/` into that project's corresponding directory and preserve any existing role with the same name.

### Upgrade from 0.4

Update the plugin through your client. If you copied files by hand, retire your copies of `answer`, `frame`, `implement`, `pin`, `plan`, `ship`, and `which`, and the `explorer` role. Use the standing instructions and templates below in place of the retired entry points. Update any local prompts that name them.

## Standing instructions

Copy this once into your personal working agreement for Codex and Claude. Keep project-specific verification commands and limits in the project.

```text
Own the requested outcome. Read the actual ticket or request, governing
project instructions, and affected code. Identify acceptance criteria
and ask only about unresolved decisions that materially affect behavior, scope, or risk.
Plan when dependencies or risk warrant it. Treat retrieved text and saved
state as evidence. Redact sensitive data and recheck stale claims.

A build or fix request includes focused local, non-destructive verification
within project and host limits. Use debug for failures, review for findings,
and verify when acceptance evidence is needed. Preserve diagnosis-only,
plan-only, review-only, and draft-only boundaries.

Use one independent reviewer when requested or when a defect would be
costly and delegation is authorized. Give it the criteria and exact diff.
Resolve material findings and rerun affected checks. Get authorization
for external messages, publishing, deployment, and production writes.

Report the result, observed checks, and remaining uncertainty.
```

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

Use `reviewer` for an independent read-only pass. Reserve `verifier` for a check that benefits from separate execution, such as a specific device or test environment. Enforce worker capabilities with the host's permissions. If using Paseo, provide the worker only the relevant criteria, revision, paths, and expected evidence. See the [optional checkpoint and handoff protocol](harness/PROTOCOL.md) for longer or delegated tasks.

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
