# Testing

Choose the smallest reliable check that demonstrates behavior. Use existing tools, fixtures and conventions. A new testing framework requires a separate user request. When infrastructure is missing, use a temporary reproduction or isolated check and explain its limits.

## Use test-first development selectively

For reproducible defects, business rules, API behavior and complex logic, prefer a focused failing test. Confirm the expected failure, implement the smallest correction, rerun and refactor while passing. Baseline behavior before a refactor. For visual details, direct rendering may give stronger evidence.

In read-only work, keep reproductions disposable and outside the project. Retain useful regression tests only when changes are authorized.

## Scale coverage

- Use unit tests for isolated logic, integration tests for boundaries and end-to-end checks for critical journeys.
- Exercise meaningful edges, failures, permissions, affected consumers and behavior that must remain intact.
- Prefer deterministic inputs and observable results. Mock selectively. Avoid brittle snapshots, arbitrary timing and implementation-dependent assertions.
- Run focused checks first. Expand with risk and dependencies. Separate new regressions from existing failures.

Never weaken tests or suppress failures to obtain a pass. After corrections and cleanup, rerun affected checks and report what actually ran.
