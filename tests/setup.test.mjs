import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { build } from '../scripts/build.mjs'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'Rugby host ü-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

test('Codex plugin roles match standalone roles and stay outside the host until registered', t => {
  const host = fixture(t)
  const out = join(host, 'build')
  build(out)
  const assets = join(out, 'plugins/codex/rugby/skills/setup-rugby/assets/agents')
  assert.deepEqual(readdirSync(host), ['build'])
  for (const file of readdirSync(assets)) {
    assert.deepEqual(readFileSync(join(assets, file)), readFileSync(join(out, 'dist/codex/agents', file)))
  }
})

for (const id of ['codex', 'claude-code']) {
  test(id + ' standalone copy preserves a customized reviewer and fills missing roles once', t => {
    const host = fixture(t)
    const out = join(host, 'build')
    const installed = join(host, id === 'codex' ? 'custom codex home' : '.claude', 'agents')
    const agents = join(out, 'dist', id, 'agents')
    const reviewer = 'rugby-reviewer.' + (id === 'codex' ? 'toml' : 'md')
    build(out, { [id]: { reviewer: { effort: 'high' } } })
    const custom = readFileSync(join(agents, reviewer))
    cpSync(join(agents, reviewer), join(installed, reviewer))
    build(out)
    assert.notDeepEqual(readFileSync(join(agents, reviewer)), custom)

    const copyMissing = () => cpSync(agents, installed, { recursive: true, force: false })
    copyMissing()
    const files = readdirSync(agents).sort()
    assert.deepEqual(readdirSync(installed).sort(), files)
    for (const file of files) utimesSync(join(installed, file), 1000000000, 1000000000)
    copyMissing()
    for (const file of files) {
      const path = join(installed, file)
      assert.equal(statSync(path).mtimeMs, 1000000000000)
      assert.deepEqual(readFileSync(path), file === reviewer ? custom : readFileSync(join(agents, file)))
    }
  })
}
