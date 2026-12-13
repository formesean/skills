---
name: setup-rugby
description: Configure, verify, update or repair Rugby's installation, preferences, role discovery and delegation routes. Use for explicit setup or diagnostics.
---

# Set up Rugby

Work on the execution host. Check the active installation first. Never require setup for each project. Resolve references from this file.

## Discover

Inspect the current provider, Rugby version, bundled files, native roles, inherited model settings and configured delegation routes. Detect duplicate installations. Use one distribution per provider.

In a repository, read applicable guidance, manifests and CI metadata only. Outside a repository, skip project discovery. Do not run project scripts, install dependencies, launch workers or query task services during routine discovery.

## Configure and reconcile

Use [configuration](references/configuration.md). Keep defaults when preferences are absent. Ask only about a consequential choice. Never widen permissions or rewrite permanent project instructions.

Check native discovery for investigator, implementer and reviewer before writing. Register missing roles using the provider’s native mechanism and bundled definitions only where supported and permitted. For upgrades, compare existing content with the previous generated definition or trusted digest. Preserve modified or unrecognized files and report conflicts. Never create duplicate roles to work around a pending reload.

## Report

Use [setup verification](references/verification.md) to distinguish available files, recognized roles and demonstrated execution. Report changes, actionable limitations and any required reload. Keep task integrations out of readiness reports. Do not repeat setup summaries during normal engineering work.

An unchanged rerun makes zero writes and launches zero agents.

## Native roles

Check for rugby-<role> before registering. The TOML files in assets/agents/ belong in the active CODEX_HOME/agents/ (default ~/.codex/agents/). For missing, permitted definitions, create the directory if needed and copy without overwriting. Preserve local edits, report conflicts and verify recognition in a fresh session.
