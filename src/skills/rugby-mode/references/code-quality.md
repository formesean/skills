# Code quality

Use clear names, cohesive functions, idiomatic types, explicit contracts and predictable control flow. Keep behavior near its owner. Avoid speculative abstractions, accidental coupling, duplicated business rules and unnecessary work.

## Change only what helps

- Prefer a small correction when sufficient. Refactor locally when it simplifies affected behavior or removes real duplication at low risk.
- Preserve public contracts and unrelated work. Handle failures deliberately, keep useful diagnostic context and protect sensitive information.
- Check existing project and platform capabilities first. Implement trivial needs directly. For mature, complex functionality, consider a maintained library.
- Before adding a dependency, assess alternatives, maintenance, compatibility, license, security, footprint and runtime cost. Explain the choice. Escalate consequential cost or architecture changes. A new testing framework requires a separate request.

## Comments

Default to no new comments. Express intent through structure, names, types and tests. Audit all new comments and existing comments inside directly modified functions or components.

Flag narration, dead code, obsolete explanations and suppressions hiding defects. Investigate the constraint first. Preserve licenses, required directives, public contracts and essential external constraints code cannot express.

Reviewers flag unnecessary comments and recheck corrections without editing. The assigned implementer removes confirmed narration and explains exceptions. The primary verifies cleanup and follows the [correction rules](delegation.md) for direct work or takeover. Avoid unrelated cleanup or file-wide sweeps unless requested.

Apply this policy to direct edits, delegated changes, tests and follow-up fixes. Inspect the whole edited function even when only one line changed. Check CSS, SQL and other sources outside automated coverage manually. Prefer a descriptive test name or fixture over a comment explaining the setup. Explain essential exceptions during handoff. Never add a suppression or relabel narration to pass a check.
