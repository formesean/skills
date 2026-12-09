---
name: review
description: Review a diff, PR, or working tree for concrete defects, missing requirements, and regression risks.
---

# review

## Rules

- Review without editing. When the request includes repairs, finish the review pass before making and verifying focused fixes.
- Ground findings in current source and a plausible failure scenario. Treat prior reviews and ticket claims as leads.

## Method

1. Resolve the actual target base and candidate. For a working-tree review, include staged, unstaged, and relevant untracked changes.
2. Compare the change with the request and project standards. Follow affected callers and contracts. Check authorization boundaries, negative paths, existing data, and partial failure or retries where relevant.
3. Verify each finding at its cited location. Distinguish introduced regressions from existing defects and state where runtime confirmation is needed.

## Output

Lead with findings ranked by severity. Give the location, trigger, consequence, and a practical remedy. If there are no findings, state what you reviewed and any material coverage gaps.
