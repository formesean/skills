# Standalone installation

Use this package only if you are skipping the native Rugby plugin for this provider. Install on the machine running the agent. No build, symlink or separate Paseo installation of Rugby is needed.

1. Extract the provider ZIP into a temporary folder. Check its SHA-256 against the matching line in `SHA256SUMS`.
2. Copy both folders inside `skills/` and the three files inside `agents/` to the locations below. Create missing directories. Preserve existing customizations and unrelated files. On Windows, `~` means your user profile.
3. Open a fresh session and run `setup-rugby`. Check that both skills and all three `rugby-` roles appear. An unchanged second setup should make no changes.

| Package | Skill directories | Agent files |
|---|---|---|
| Codex | `~/.agents/skills/` | `agents/` under the active `CODEX_HOME`, normally `~/.codex/agents/` |
| Claude Code | `~/.claude/skills/` | `~/.claude/agents/` |

For upgrades, compare installed files with the last package first. Replace only unchanged Rugby files, review local differences and rerun setup. Never replace the entire provider directory.

Start with `rugby-mode` and describe the task. Ask for findings only to keep the project read-only. The primary agent handles implementation when authorized. Independent review depends on available providers and permission to share the work.
