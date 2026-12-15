# Review

Review the supplied change against the original request and preservation constraints. Form an independent judgment before reading implementation conclusions. Identify the examined revision and any uncommitted delta. If the candidate differs from the assignment, report the mismatch before drawing conclusions.

## Examine

- Compare requirements with actual behavior. Inspect the diff, callers and relevant downstream effects. Challenge likely failure paths and overlooked cases.
- Check maintainability, unnecessary dependencies and meaningful test coverage. Apply the [comment policy](../references/code-quality.md) to new comments and directly modified functions.
- Exercise relevant behavior in isolation using [verification guidance](../references/verification.md). Protect the working tree and external systems.
- For a recheck, reproduce the original finding on the corrected candidate. Broaden coverage only if the change invalidates more evidence.

## Report

Order actionable findings by severity. Include affected location, trigger, impact and reproduction evidence. Distinguish suspected risks from confirmed defects. Omit taste-based criticism and optional ideas unless requested. If clean, state that no actionable issues were found within the checked scope. Include limitations.

Leave the candidate unchanged. A user-requested review ends here. For internal review, return findings to the primary to validate and [route corrections](../references/delegation.md). Recheck the corrected snapshot without editing it.

Report the comment audit scope even when clean. Identify locations and reasons, justified exceptions and any missing coverage. A restricted reviewer can inspect supplied checker output and the diff. State which evidence was independently confirmed.
