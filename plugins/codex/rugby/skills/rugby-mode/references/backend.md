# Backend

Follow existing boundaries and keep business rules consistent across entry points. Preserve API contracts and downstream compatibility unless a change is authorized.

- Validate inputs at trust boundaries. Enforce authentication, permissions, tenant scope and ownership server-side. Protect credentials and personal data.
- Preserve invariants with suitable constraints and transaction boundaries. Account for concurrent updates, partial failure, retries and duplicate submissions.
- Check migration compatibility, recovery options and authorization before affecting persistent data.
- Handle dependency failures explicitly. Bound timeouts and retries. Retry only when safe. Preserve useful diagnostics without exposing sensitive details.
- Follow queued work through delivery. Check what happens when eligibility or stored state changes after scheduling. Exercise both previously queued work and new submissions when relevant.
- Avoid redundant queries and unbounded processing. Measure comparable workloads before optimizing.

Exercise representative allowed and denied requests with isolated data. Inspect responses, persisted state and downstream effects. For asynchronous behavior, observe the worker outcome. A queued job proves scheduling alone. Use controlled substitutes for external effects and disclose what remains unobserved.
