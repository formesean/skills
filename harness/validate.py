#!/usr/bin/env python3
"""Validate this repository's deliberately restricted skill/agent format, not all YAML."""
import json
from pathlib import Path
import re
import sys
import tomllib

ROOT = Path(__file__).resolve().parents[1]
NAMES = {'debug', 'review', 'verify'}
ROLE_TOOLS = {'pr-reviewer': 'Read, Grep, Glob, Bash, Edit, Write',
              'reviewer': 'Read, Grep, Glob', 'verifier': 'Read, Grep, Glob, Bash'}


def frontmatter(path):
    text = path.read_text()
    if not text.startswith('---\n') or '\n---\n' not in text[4:]:
        raise ValueError(f'{path}: missing frontmatter')
    header, body = text[4:].split('\n---\n', 1)
    fields = {}
    for line in header.splitlines():
        key, separator, value = line.partition(': ')
        if not separator or key in fields or not value.strip():
            raise ValueError(f'{path}: invalid single-line metadata')
        # This repository uses unquoted YAML plain scalars only.
        if ': ' in value or ' #' in value or value[0] in "[{'\"&*!|>@`%":
            raise ValueError(f'{path}: use a simple YAML scalar')
        fields[key] = value
    return fields, body


def validate_claude_marketplace(root):
    path = root / '.claude-plugin/marketplace.json'
    entries = json.loads(path.read_text(encoding='utf-8'))['plugins']
    if not entries:
        raise ValueError(f'{path}: missing Rugby plugin')
    entry = entries[0]
    source = './plugins/claude-code/rugby'
    if entry['source'] != source:
        raise ValueError(f"{path}: expected source {source!r}, got {entry['source']!r}")
    if entry['name'] != 'rugby':
        raise ValueError(f"{path}: expected plugin name 'rugby', got {entry['name']!r}")
    manifest = root / source / '.claude-plugin/plugin.json'
    name = json.loads(manifest.read_text(encoding='utf-8'))['name']
    if name != entry['name']:
        raise ValueError(f"{manifest}: expected marketplace name {entry['name']!r}, got {name!r}")


def validate(root=ROOT):
    paths = sorted((root / 'skills').glob('*/SKILL.md'))
    assert {p.parent.name for p in paths} == NAMES, 'skill inventory drift'
    sizes = {}
    for path in paths:
        fields, body = frontmatter(path)
        assert set(fields) == {'name', 'description'}, f'{path}: metadata fields'
        assert fields['name'] == path.parent.name, f'{path}: name mismatch'
        assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', fields['name'])
        assert len(fields['name']) <= 64 and len(fields['description']) <= 1024
        assert len(path.read_text().splitlines()) <= 150, f'{path}: local line budget'
        assert len(path.read_text().encode()) <= 4500, f'{path}: local byte budget'
        for title in ('Rules', 'Method', 'Output'):
            assert f'## {title}\n' in body, f'{path}: missing {title}'
        sizes[path.parent.name] = {'bytes': path.stat().st_size,
                                   'description_chars': len(fields['description'])}
    manifests = [json.loads((root / p).read_text()) for p in
                 ('.claude-plugin/plugin.json', '.codex-plugin/plugin.json')]
    assert manifests[0]['version'] == manifests[1]['version'], 'version drift'
    for manifest in manifests:
        assert manifest['skills'] == './skills/'
    validate_claude_marketplace(root)
    assert (root / 'AGENTS.md').read_bytes() == (root / 'CLAUDE.md').read_bytes(), 'guide drift'
    assert (root / 'LICENSE').is_file(), 'license missing'
    assert {p.stem for p in (root / 'agents').glob('*.md')} == ROLE_TOOLS.keys(), 'Claude role inventory drift'
    assert {p.stem for p in (root / '.codex/agents').glob('*.toml')} == ROLE_TOOLS.keys(), 'Codex role inventory drift'
    for name, tools in ROLE_TOOLS.items():
        fields, body = frontmatter(root / f'agents/{name}.md')
        cfg = tomllib.loads((root / f'.codex/agents/{name}.toml').read_text())
        assert fields['name'] == cfg['name'] == name
        assert fields['description'] == cfg['description']
        assert body.strip() == cfg['developer_instructions'].strip(), 'role drift'
        assert fields['tools'] == tools, f'{name}: Claude tool permissions drift'
    assert (root / 'docs/pr-reviewer.md').is_file(), 'PR reviewer reference missing'
    cases = json.loads((root / 'evals/cases.json').read_text(encoding='utf-8'))
    assert all(case['skill'] is None or case['skill'] in NAMES for case in cases), 'unknown evaluation skill'
    print(json.dumps({'status': 'PASS', 'skills': sizes, 'total_skill_bytes': sum(x['bytes'] for x in sizes.values())}, indent=2))


if __name__ == '__main__':
    try:
        validate()
    except (AssertionError, ValueError, OSError, KeyError) as exc:
        print(f'FAIL: {exc}', file=sys.stderr)
        sys.exit(1)
