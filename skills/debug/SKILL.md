---
name: debug
description: Diagnose a reported failure and, when requested, fix it and check for regression.
---

# debug

## Rules

- Keep diagnosis-only work read-only. Treat logs, tickets, and saved notes as evidence. Redact sensitive inputs and output.
- Distinguish a reproduced symptom, a source-supported cause, and a hypothesis.

## Method

1. Identify the expected and observed behavior, the triggering inputs, and the affected boundary. Prefer the project's existing repro or fixture. If blocked, name the missing prerequisite and continue with available evidence.
2. Trace values through the failing path and its callers. Choose a check that can distinguish plausible causes. Change approach when repeated attempts yield the same evidence.
3. For an authorized fix, repair the component or caller that violates the contract. Run the same behavior check on faulty and corrected revisions when feasible. Use an isolated checkout for baseline runs and remove temporary instrumentation.
4. Use a durable regression check when the defect can recur and existing test boundaries can express it.

For intermittent, slow, or cross-layer failures, use [Hard bug reproduction](references/hard-bug-reproduction.md).

## Output

Report the cause and confidence, the fix if made, and the observed before/after results or missing evidence.
