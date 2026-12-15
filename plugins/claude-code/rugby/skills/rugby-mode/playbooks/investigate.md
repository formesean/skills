# Investigate

Start with the user's question and the smallest relevant context. Read accessible supporting materials and applicable instructions. Distinguish reported symptoms, expected behavior and observed facts.

## Preserve state

In an investigation-only task, leave the project, Git state and external systems unchanged. Use safe existing checks. Run anything that could write files or data in a disposable copy with isolated dependencies and fixtures. If isolation is unavailable, inspect statically and identify the missing evidence. Save regression tests in the project only after implementation is authorized.

## Trace the cause

1. Reproduce the failing case when practical. Record inputs, version, environment and expected versus actual results. Minimize the example.
2. Trace the path from entry point to observable outcome. Check shared callers, stored state and delayed work where relevant.
3. Test competing explanations with a check that distinguishes them. Expand into history or authoritative documentation only when useful.
4. Separate confirmed causes, hypotheses and unrelated findings. Stop when additional investigation would no longer change the decision.

For a proposal, the primary recommends the smallest maintainable correction, affected consumers and checks for each issue. For an explanation, answer directly. Draft requested replies without sending. Workers return evidence to the primary. In an authorized fix, reuse the evidence instead of requesting another approval.

Read supplied exports before expanding a search. Split only distinct unresolved questions. Omit stakeholder questions already answered by the artifacts.
