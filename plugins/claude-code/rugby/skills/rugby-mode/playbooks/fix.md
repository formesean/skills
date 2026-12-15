# Fix

Work within an authorized correction. Honor a diagnosis-only request even when QA reports a recurrence.

## Establish the failure

Reuse prior findings if they match the failing build, environment, inputs and code path. For a reopened defect, compare the delivered version with the reported version and identify what the earlier checks missed. Separate recurrence from new requirements. Prior publishing approval does not carry over.

If the cause is uncertain, [investigate](investigate.md). Establish a failing reproduction or [regression test](../references/testing.md) where feasible. Label unconfirmed causes.

## Correct and recheck

Before editing, the primary applies [delegation](../references/delegation.md) to the whole change. Assigned workers stay within their own scope and never delegate.

- Trace affected consumers before changing shared code. Fix the shared cause when impact is predictable and testable. Exercise representative variants. If impact is uncertain or consequential, workers pause that edit and the primary asks the user before proceeding.
- Prefer a focused correction. Avoid masking errors, weakening assertions or broadening scope.
- Rerun the original case under comparable conditions. Check neighboring behavior, including a case that should remain unchanged. Retain a regression test where practical.
- If the failure persists, use the evidence to revise the hypothesis. Change approach when useful. Stop attempts that add no information.

For follow-up findings, keep corrections with the [assigned implementer](../references/delegation.md). Workers return the changed state and checks. The primary owns [integrated verification](../references/verification.md) and arranges targeted rechecks.

Apply the [comment policy](../references/code-quality.md) to each correction and return any exceptions. The primary repeats [delivery checks](../references/delivery.md) on the integrated snapshot.
