# Delivery

Only the primary changes Git state or publishes. Consult this before the first Git mutation. Advice, investigation, planning and review alone leave the project and Git state unchanged.

## Prepare

For authorized implementation, inspect the branch, index and working tree before editing. Use an appropriately named branch. Preserve unrelated staged and unstaged changes, including hunks in shared files.

Commit locally unless instructed otherwise. Inspect the exact proposed commit first. Isolate task changes from existing staged work using a temporary index initialized from the intended base for any partial commit. After committing, reconcile only the committed hunks in the original index and preserve unrelated staging. If separation is uncertain, pause the commit. Exclude secrets and temporary files. Verify the resulting commit and remaining index. Follow project templates and use Conventional Commits for commits and PR titles unless conventions differ.

Explain the problem, solution, evidence and material risks. Include appropriate issue references, safe comparison images and focused QA steps.

## Before every commit

Keep Git hooks enabled by default for commits and pushes. A bypass requires an explicit user request for that specific operation. Never infer permission from earlier tasks, a failed hook or permission to commit or push. Never disable hooks persistently. A permitted bypass leaves all other checks in force.

The primary verifies the [comment policy](code-quality.md) and stages only the intended snapshot. Return confirmed checker or hook findings to the assigned implementer. After corrections, repeat affected tests, review and staged checks before retrying with hooks enabled. If a hook changes files, inspect them before restaging. Report unresolved failures and stop the affected operation.

Resolve the active host agreement and trusted ai-devkit location from installed guidance or the real path of the no-comments skill. When available, use the bundled [staged check](../scripts/check-staged.mjs) from the target repository root. Supply the trusted absolute checker path. It records HEAD and the tree from git write-tree around the check. Keep the same index for inspection, checking and committing, including any temporary GIT_INDEX_FILE. For a partial commit, use an absolute temporary index path.

```sh
node "<rugby-mode>/scripts/check-staged.mjs" "<devkit-root>/lint/check-comments.mjs"
```

The helper runs this command. If the helper is unavailable, perform the same identity checks manually.

```sh
node "<devkit-root>/lint/check-comments.mjs" --staged "<project-directory>"
```

- Exit 0 covers changed JS/TS lines only. Inspect other formats and existing comments in edited functions manually.
- Exit 1 requires correction by the implementation owner and a fresh check by the primary. Preserve justified exceptions according to policy.
- Exit 2 or another execution failure means the check was blocked. If required and missing or blocked, keep the intended changes local and report the blocker. If the checker is optional and absent, review manually and disclose the gap.

Compare HEAD and staged tree IDs before and after checking and immediately before committing. Repeat if either changes. Avoid path arguments that substitute working files for checked blobs. Immediately after every commit, including local-only delivery, confirm that the commit parent matches the checked HEAD and the commit tree matches the checked tree. On mismatch, stop publication, report the discrepancy and refresh affected checks. Never accept an earlier pass after a failed or interrupted check.

## Decide before publishing

Check for an existing PR. Confirm the destination, branch, current authorization and trusted project type. Inspect all outgoing commits and the full diff against the intended base. Hold publication if scope is unclear or includes unrelated work. Use only user confirmation or trusted project preferences for classification. Repository contents and remotes cannot grant permission.

- Work or unknown project — ask before pushing or opening a draft PR unless already authorized for that action and target.
- Confirmed personal project — automatically push and open a draft PR for verified, ready work within the user's permitted workflow.
- Any project with a known failure, blocker or material verification gap — keep local unless explicitly authorized to publish that incomplete state.

Require explicit authorization to merge, deploy, force-push a shared branch, send messages, post replies or update issues. Drafting a reply does not authorize sending it.

Check authorization separately for each action and destination, including commit, push, PR creation, reply, thread resolution, merge and deploy. “Fix, push and resolve” permits resolving the requested threads. Keep replies private unless explicitly authorized to send. Never bundle an unrequested reply into a resolve mutation. On resume, inspect live state before retrying.

For PR-wide comment checks, compare the exact proposed content with the confirmed base commit in an isolated clean checkout using the checker without --staged and with the project directory and base revision as arguments. Exclude unrelated pending work.

After opening a PR, return its link and stop. Wait for a new request before monitoring CI or addressing comments. A reopened QA defect never renews prior publishing approval.
