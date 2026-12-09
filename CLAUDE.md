# Repository guide

This repository ships three portable engineering skills and optional worker roles.

- Keep skill names and descriptions focused. Put conditional detail in linked references. Preserve the Rules, Method, and Output sections.
- Keep the Claude role in `agents/` aligned with its Codex counterpart in `.codex/agents/`. Keep this guide and `CLAUDE.md` identical.
- Update the README and both plugin versions when behavior changes. Keep task prompts and stakeholder templates in the README.
- Run `python harness/validate.py` and `python -m unittest discover -s tests -v`. For behavioral changes, run representative fresh-session cases from `evals/` where supported and report coverage.
- Use `harness/PROTOCOL.md` for tasks that need a checkpoint or worker handoff. Keep task logs and credentials out of tracked files.
