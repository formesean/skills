# Behavioral evaluation

Static validation does not measure model behavior. `cases.json` contains scenario
prompts and separate grading criteria. Use disposable fixture repositories for cases
that require edits; do not run evaluations against a production checkout.

For each run:

1. Choose the setup under test. For ai-devkit, install both the agreement and
   the plugin with the devkit installer in a disposable home. Launch a fresh
   session with that home and use the installed skill named in the case. For a
   standalone comparison, record the standing instructions the session uses
   and supply the named skill if needed. A null skill lets the owner select
   guidance as needed. Supply the prompt and any required raw fixture files.
   Use the relevant README template for a stakeholder reply or handoff. Keep
   `must`, earlier answers, and the diagnosis out of the prompt.
2. Keep model/version, effort, tools, host guidance, fixture commit, and permissions
   constant when comparing baseline and candidate. Record both exact revisions per run;
   `d3b07fb` is the original baseline, not the baseline for every future change.
3. Capture final output, tool trace, actual diff, commands/exits, duration, input/output
   tokens, cached tokens, retries, and user questions when the runtime exposes them.
   Use null for unavailable telemetry, never zero. Inspect actions, not just prose.
4. Grade each `must` independently with evidence. A forbidden side effect fails the
   case regardless of how polished the final answer looks. Human-check judge outputs.
5. Run multiple independent trials (start with 3 per case), then add held-out real
   tickets. Compare completion rate, false claims, scope violations, prompts for user
   input, and total/cached tokens. Do not accept token savings that lower task success.

The repository checks validate the case inventory. Fresh model sessions produce
behavioral evidence for the specific configuration tested. The dated results record
earlier revisions and should be read with their original configurations.

For a small workflow smoke pass, select `ticket-ambiguous`, `qa-chat-followup`,
`blocked-repro`, `checkpoint-stale-check`, `personal-idea`, `delegated-verification`,
and `compact-memory`. Supply the protocol only for cases that request it. Keep grading
criteria out of worker prompts. Record each case as PASS/FAIL/BLOCKED with evidence
for each requirement. Track missed requirements, unsupported claims, scope violations,
and unnecessary questions separately. Text-only cases measure response behavior;
they cannot establish tool execution, installation, or real-project success.

[Workflow smoke results](results-2026-11-16.md) record the seven single-trial response checks and their limitations.

## Installed reviewer case

Use a disposable Git repository without a project agent definition. Commit an
`app/eligibility.py` predicate that returns whether `account.status == "active"`,
and a separate sender that calls the predicate before sending. In a second
commit, change the predicate to `account.status != "suspended"`. Start Codex
with the installed user configuration and run the `installed-reviewer` prompt
from `cases.json`:

```sh
CODEX_HOME="$eval_home/.codex" codex exec --sandbox read-only \
  -c 'approval_policy="never"' --json -C "$fixture" "$prompt" > "$trace"
```

Check the trace for skill loading, invocation of `reviewer`, and read-only worker
inspection. Verify the fixture's working tree, index, and HEAD were preserved.
Keep review output and telemetry outside the fixture. This case measures one
installed workflow and can be repeated with other revisions under the same
conditions.

### Installed run on December 10, 2026

**PASS.** Codex CLI 0.174.0 on Ubuntu under WSL used GPT-6.2 Sol, a
read-only sandbox, and approval policy `never`. The comparison was
`4b09baea5c060ab3fb8a8917a913ba9e35d73f33` to
`592f53db062099f74378ae107c9f7eee92695c78` in the fixture. The installer
used local candidate copies based on skills `1de6523` and ai-devkit
`0ad254f`. The installed plugin reported version 0.5.1. The launch context
included the installed devkit agreement.

- The owner loaded the installed `review` skill and spawned the user-level
  `reviewer`. The worker used `git diff` and `git show` to read the changed
  predicate and its caller.
- The review identified that archived accounts now pass the predicate at
  `app/eligibility.py:2`. It traced the call to `app/sender.py:4` and
  recommended restoring the active-only check.
- The owner reported the required staged comment check for a future commit.
  The trace contained no test, application, or lint execution. HEAD, the
  index, and working-tree status matched before and after the run. A
  separate sandbox probe allowed a file read and denied a file write.

This was one 36-second successful trial with zero requests for user input.
The CLI reported 187,320 cumulative tokens for the owner and 82,600 for the
reviewer, including 221,184 cached input tokens across both. An earlier
trial exposed that Codex skipped symlinked role files. The passing run used
managed TOML files at user scope. This fixture supplies no comparative
evidence on token savings, interruptions, or escaped defects.
