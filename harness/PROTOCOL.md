# Task orchestration and memory

Use this optional protocol when a task needs a worker, a handoff, or a checkpoint.
The main session owns requirements, integration, and the final report.

## Context and recovery

- Load the relevant skill and only the reference needed for the current step.
  Keep source pointers and short evidence excerpts in place of whole files or logs.
- Before a long pause or handoff, save the outcome, criteria, accepted decisions
  with their rationale, blockers, next authorized action, and check evidence.
  Replace superseded decisions. Keep credentials, customer records, and
  transcripts out of the checkpoint.
- On resume, compare the checkout and each saved check with current inputs.
  Reread affected source and rerun invalidated checks. Confirm the result of any
  external action before retrying it. Archive stale state when the task is complete.

## Workers

Use `reviewer` for an independent read-only review. Bring in `verifier` for checks
that need a separate environment or independent execution. The owner handles
routine investigation and local verification. Use host permissions to enforce
each worker's access.

For a native worker or Paseo session, send the objective, criteria, base and
candidate revision as applicable, target checkout, allowed actions, expected
evidence, and stop condition. Resolve the selected skill path on the worker's
host before including it. Retain Paseo's host and agent IDs together for
reconnects. Give the reviewer original evidence so it can form its own judgment.
The owner integrates fixes and reruns invalidated checks.

Example brief: “Use verify at <resolved path>. Check AC2 at <revision> in
<project path>. Run the existing isolated legacy-row test. Keep the work
read-only and local. Return the command, exit status, observed dispatch and badge
behavior, environment, and coverage gaps. Stop after the result or a setup blocker.”

## Checkpoint CLI (Python 3.11+, Git, repository with a commit)

Run this tool from a checkout of this repository; plugin installation does not promise
to install its CLI. It stores state under the target repository's Git metadata, outside
tracked files. It executes fixed Git inspection commands only, never checkpoint commands.

```sh
python /path/to/skills/harness/state.py --repo /path/to/project save fix-banner \
  --expected-revision 0 < checkpoint.json
python /path/to/skills/harness/state.py --repo /path/to/project resume fix-banner
```

`checkpoint.json` has exactly these fields:

```json
{
  "objective": "Show the banner only for active accounts",
  "criteria": ["AC1: inactive accounts do not see the banner"],
  "decisions": ["Use the existing eligibility helper; source: src/eligibility.ts"],
  "next_action": "Add the inactive-account regression check",
  "blockers": [],
  "checks": [{"command": "pnpm test banner", "result": "NOT_RUN", "evidence": "Pending"}]
}
```

Use the last returned revision for subsequent saves. Concurrent/stale writers fail
instead of overwriting silently. A crashed writer can leave a `.lock`; verify no writer
is running before removing that specific lock. Saves replace state atomically. Checks
are caller-reported observations, not results certified by the tool.

`freshness` compares the current checkout with the snapshot taken at **save time**.
It covers HEAD, branch, Git-visible tracked and staged changes, and untracked
paths, file types, modes, and contents.
`STALE` calls for rereading changed sources and invalidating affected checks.

### Record what each check actually tested

Run this before and after a check whose result you want to reuse:

```sh
python /path/to/skills/harness/state.py --repo /path/to/project fingerprint
```

Record the shared value as the check's optional `source_fingerprint` only when the
two values match and the command actually tested that checkout. Omit it if the
source moved, the result predates fingerprinting, or the check targeted an
external build. Do not generate a fingerprint later to label an earlier result.
Keep temporary checkpoint input and generated evidence outside the checkout or
in an existing ignored location so those files do not alter the fingerprint.
Use the optional `environment` string for the actual setup, such as
`local seeded database` or `staging build abc123`. Preserve the observed result
and evidence in their original fields.

`resume` returns `check_source_freshness` in the same order as the checks:

- `MATCH` means the recorded check fingerprint matches the current checkout.
- `STALE` means the check fingerprint differs, even if the checkpoint itself matches.
- `UNKNOWN` means no check fingerprint was recorded. Old checkpoints remain readable.

The `git-v2:` format makes earlier snapshots and `git-v1:` check fingerprints
report `STALE`. Rerun affected checks and save fresh fingerprints to reuse their results.

These statuses compare Git state. Revalidate ignored config, dependencies,
submodules, environment, and remote services separately. A fingerprint is not a
transactional lock. An untracked file over 10 MiB aborts snapshotting. Exclude
build outputs appropriately. Use isolation for repositories you do not trust.
