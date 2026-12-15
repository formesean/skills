# Verify the engineering outcome

Check the latest integrated change against the original request, accepted clarifications and behavior to preserve. For each material criterion, identify an observable result, exercise it and compare expected with actual. Keep this mapping internal unless a gap needs explanation.

## Gather evidence

- Rerun the original reproduction. Confirm the failure is gone and a neighboring case still works.
- Compare rendered [interfaces](frontend.md) with the provided artifact. Trace [backend](backend.md) requests through actual side effects. Exercise the full journey when practical.
- Compare refactors against their baseline and performance changes under equivalent conditions.
- Inspect the final diff. Treat builds, tests and reviews as evidence only for what they cover. Confirm the reviewer saw the same candidate.

If evidence contradicts the claim, revise the hypothesis and resolve authorized defects. Try safe alternatives when blocked. Recheck affected evidence after integration, fixes and cleanup. Stop repeating checks that teach nothing.

## Report the strongest applicable limitation first

1. **Failed** — A confirmed in-scope mismatch remains, even if other checks are blocked.
2. **Blocked** — A missing prerequisite prevents finishing implementation. Explain the smallest next action.
3. **Implemented with gaps** — Changes are complete but material behavior or mandatory review remains unverified. Identify substitute evidence, its limits and the shortest remaining check.
4. **Verified** — Current evidence covers all material requirements and preservation constraints, with no outstanding failures or required checks.

Disclose review fallback separately. Self-review cannot satisfy mandatory independence.

Compare the reviewed tree or full change digest with the integrated result after cleanup and again after commit. Include new files and deletions. Invalidate changed evidence, repeat affected tests and send material corrections for independent recheck. State which content remains unreviewed. Report the actual provider, role, candidate, checks, comment coverage and fallback reason concisely.
