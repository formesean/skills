---
name: verify
description: Check acceptance criteria and affected behavior before claiming a change is complete or ready for handoff.
---

# verify

## Rules

- Verification-only requests leave source unchanged. Follow task, repository, and host permissions for executable checks.
- Credit evidence only to the revision, inputs, and environment that produced it. Report unrun checks explicitly.

## Method

1. Identify the candidate and the behavior each acceptance criterion requires. Include affected callers and relevant staged, unstaged, and untracked changes.
2. Choose the smallest sufficient project checks at the affected boundary. Inspect nested commands when scope matters. Serialize checks that compete for shared resources.
3. Run authorized checks and record observed outcomes. Attribute a failure to pre-existing behavior only with baseline evidence. After a change, rerun checks whose inputs or environment changed.
4. For QA, user journeys, or deployed behavior, use [Project verification and QA handoff](references/project-verification.md). Tie source, local execution, and deployed evidence to the claims each can support.

## Output

For each material criterion, give the check or inspection, result, and relevant revision or environment. Use PASS when all required checks pass, FAIL when an observed required check fails, and BLOCKED when required evidence is missing and no required failure is observed. Include meaningful coverage gaps.
