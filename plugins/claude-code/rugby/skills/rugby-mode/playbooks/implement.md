# Implement

Start from the authorized outcome, assigned area and existing evidence. Consult [planning](plan.md) only for unresolved design decisions. Respect the role's write boundary throughout.

## Build in increments

Before editing, the primary applies [delegation](../references/delegation.md) to the whole change. Assigned workers stay within their own scope and never delegate.

- Inspect affected contracts, shared consumers and baseline behavior before editing. Capture a visual baseline before substantial UI changes where possible.
- Reuse existing patterns and [quality guidance](../references/code-quality.md). Keep local refactors proportionate to the change.
- Use [testing](../references/testing.md) to choose test-first or direct implementation. Validate each meaningful increment.
- Apply [frontend](../references/frontend.md) or [backend](../references/backend.md) guidance when relevant. Follow supplied designs and updated feedback. Preserve unspecified interactions.
- Resolve introduced warnings, remove temporary changes and update affected existing documentation within scope.

## Finish the assignment

Workers check their own changes, report conflicts, missing evidence and review needs, then return control. Workers never dispatch other agents.

Only the primary integrates contributions, checks the combined diff, [verifies the result](../references/verification.md) and arranges any independent review. Return confirmed findings to the assigned implementer for [correction and testing](fix.md), then verify the integrated change again. Leave unrelated issues outside the change.

Apply the [comment policy](../references/code-quality.md) to each correction and return any exceptions. The primary repeats [delivery checks](../references/delivery.md) on the integrated snapshot.
