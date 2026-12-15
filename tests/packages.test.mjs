import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from '../scripts/build.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(file, 'utf8')
const json = file => JSON.parse(read(file))
const roles = ['implementer', 'investigator', 'reviewer']
const plugins = ['codex', 'claude-code']

function directory(t) {
  const dir = mkdtempSync(join(tmpdir(), 'Rugby test ü-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function snapshot(dir) {
  const files = {}
  function walk(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = join(folder, entry.name)
      if (entry.isDirectory()) walk(file)
      else files[relative(dir, file)] = read(file)
    }
  }
  walk(dir)
  return files
}

test('rebuilds match both checked-in plugins and their marketplace targets', t => {
  const out = directory(t)
  build(out)
  const first = snapshot(out)
  build(out)
  assert.deepEqual(snapshot(out), first)
  assert.deepEqual(snapshot(join(out, 'plugins')), snapshot(join(root, 'plugins')))
  for (const dir of ['.agents/plugins', '.claude-plugin']) {
    const file = join(dir, 'marketplace.json')
    assert.equal(read(join(out, file)), read(join(root, file)))
    const { name, plugins: [entry] } = json(join(out, file))
    assert.equal(name, 'formesean')
    const codex = dir.startsWith('.agents')
    const target = join(out, codex ? entry.source.path : entry.source)
    const manifest = json(join(target, codex ? 'plugin.json' : '.claude-plugin/plugin.json'))
    assert.equal(entry.name, 'rugby')
    assert.equal(manifest.name, entry.name)
    assert.equal(manifest.version, json(join(root, 'package.json')).version)
    if (codex) assert.match(read(join(target, manifest.extensions['com.openai'].onboardingSkill)), /name: setup-rugby/)
    else {
      assert.equal(manifest.license, 'MIT')
      assert.equal(manifest.author.name, 'Sean Aguilar')
    }
  }
})

test('rebuild removes retired resources and preserves unrelated output', t => {
  const out = directory(t)
  build(out)
  for (const dir of ['dist', 'plugins/codex', '.claude-plugin']) {
    writeFileSync(join(out, dir, 'unrelated.txt'), 'keep')
  }
  const clean = snapshot(out)
  for (const id of plugins) {
    const standalone = join(out, 'dist', id)
    const ext = id === 'codex' ? 'toml' : 'md'
    const reviewer = read(join(standalone, 'agents', 'rugby-reviewer.' + ext))
    writeFileSync(join(standalone, 'agents', 'rugby-retired.' + ext), reviewer.replace('rugby-reviewer', 'rugby-retired'))
    for (const dest of [standalone, join(out, 'plugins', id, 'rugby')]) {
      writeFileSync(join(dest, 'skills/rugby-mode/references/retired.md'), 'obsolete')
    }
  }
  build(out)
  const rebuilt = snapshot(out)
  assert.deepEqual(Object.keys(rebuilt).sort(), Object.keys(clean).sort())
  assert.deepEqual(rebuilt, clean)
})

test('a linked output directory cannot redirect cleanup into an installation', t => {
  const out = directory(t)
  const external = directory(t)
  build(external)
  const installed = join(external, 'dist')
  writeFileSync(join(installed, 'codex/agents/rugby-reviewer.toml'), 'customized')
  const before = snapshot(installed)
  symlinkSync(installed, join(out, 'dist'), 'junction')
  assert.throws(() => build(out), /linked output/i)
  assert.deepEqual(snapshot(installed), before)
  assert.deepEqual(readdirSync(out), ['dist'])
})

for (const id of plugins) {
  for (const standalone of [false, true]) {
    test(id + (standalone ? ' standalone' : ' plugin') + ' preserves resources and role boundaries', t => {
      const out = directory(t)
      build(out)
      const dest = standalone ? join(out, 'dist', id) : join(out, 'plugins', id, 'rugby')
      assert.equal(read(join(dest, 'LICENSE')), read(join(root, 'LICENSE')))
      if (standalone) assert.equal(read(join(dest, 'INSTALL.md')), read(join(root, 'docs/STANDALONE.md')))
      const skills = join(dest, 'skills')
      assert.deepEqual(readdirSync(skills).sort(), ['rugby-mode', 'setup-rugby'])
      for (const [file, source] of Object.entries(snapshot(join(root, 'src/skills')))) {
        const target = join(skills, file)
        assert.ok(read(target).startsWith(source))
        for (const [, link] of read(target).matchAll(/\]\(([^)]+)\)/g)) {
          const path = resolve(dirname(target), link)
          assert.ok(!relative(join(skills, file.split(/[\\/]/)[0]), path).startsWith('..'))
          assert.ok(read(path))
        }
      }
      const codex = id === 'codex'
      const dir = join(dest, codex && !standalone ? 'skills/setup-rugby/assets/agents' : 'agents')
      assert.equal(readdirSync(dir).length, 3)
      for (const role of roles) {
        const name = (codex || standalone ? 'rugby-' : '') + role
        const body = read(join(root, 'src/agents', role + '.md'))
        const file = read(join(dir, name + (codex ? '.toml' : '.md')))
        assert.doesNotMatch(file, /^(model|model_reasoning_effort|effort|permissionMode|sandbox_mode)[: ]/m)
        if (codex) {
          assert.equal(JSON.parse(file.match(/^name = (.*)$/m)[1]), name)
          assert.equal(JSON.parse(file.match(/^developer_instructions = (.*)$/m)[1]), body)
          assert.match(file, /features\.request_permissions_tool = false/)
        } else {
          assert.equal(JSON.parse(file.match(/^name: (.*)$/m)[1]), name)
          assert.ok(file.endsWith('\n---\n\n' + body))
          const tools = JSON.parse(file.match(/^tools: (.*)$/m)[1])
          assert.ok(!tools.includes('Agent'))
          if (role === 'implementer') assert.ok(tools.includes('Edit'))
          else assert.deepEqual(tools, ['Read', 'Glob', 'Grep'])
        }
      }
    })
  }
}

test('scopes provider overrides to the selected role and rejects invalid input before writing', t => {
  const out = directory(t)
  for (const invalid of [{other:{}}, {codex:{unknown:{}}}, {'claude-code':{reviewer:{effort:'ultra'}}}, {codex:{reviewer:{model:'x\ny'}}}]) {
    assert.throws(() => build(out, invalid))
  }
  assert.deepEqual(readdirSync(out), [])
  const reviewer = { model: 'example-model', effort: 'high' }
  build(out, { codex: { reviewer }, 'claude-code': { reviewer } })
  const toml = read(join(out, 'dist/codex/agents/rugby-reviewer.toml'))
  const md = read(join(out, 'dist/claude-code/agents/rugby-reviewer.md'))
  assert.match(toml, /^model = "example-model"\nmodel_reasoning_effort = "high"/m)
  assert.match(md, /^model: "example-model"\neffort: "high"/m)
  assert.doesNotMatch(read(join(out, 'dist/codex/agents/rugby-investigator.toml')), /example-model/)
})

test('Paseo stays on demand and self-contained in every distribution', t => {
  const out = directory(t)
  build(out)
  const source = read(join(root, 'src/adapters/paseo.md'))
  for (const id of plugins) {
    for (const dest of [join(out, 'plugins', id, 'rugby'), join(out, 'dist', id)]) {
      for (const [skill, guide] of [['rugby-mode', 'delegation'], ['setup-rugby', 'verification']]) {
        const dir = join(dest, 'skills', skill)
        const trigger = read(join(dir, 'references', guide + '.md'))
        assert.equal(trigger.split('[Paseo](paseo.md)').length, 2)
        assert.equal(read(join(dir, 'references/paseo.md')), source)
        assert.doesNotMatch(read(join(dir, 'SKILL.md')), /create_agent|paseo run|paseo\.md/)
      }
    }
  }
})

test('both providers ship the same commit checks and review obligations', t => {
  const out = directory(t)
  build(out)
  for (const id of plugins) {
    const dir = join(out, 'dist', id)
    const primary = join(dir, 'skills/rugby-mode')
    assert.match(read(join(primary, 'SKILL.md')), /delivery checks/)
    const helper = 'skills/rugby-mode/scripts/check-staged.mjs'
    for (const folder of ['dist/' + id, 'plugins/' + id + '/rugby']) {
      assert.equal(read(join(out, folder, helper)), read(join(root, 'src', helper)))
    }
    const delivery = read(join(primary, 'references/delivery.md'))
    for (const term of ['--staged', 'GIT_INDEX_FILE', 'Exit 1', 'Exit 2', 'resolve mutation', 'commit tree']) {
      assert.ok(delivery.includes(term), term)
    }
    const agents = join(dir, 'agents')
    for (const [role, term] of [['reviewer', 'comment coverage'], ['implementer', 'actual root']]) {
      const file = readdirSync(agents).find(name => name.includes(role))
      assert.ok(read(join(agents, file)).includes(term))
    }
  }
})

test('both providers route substantial work to implementers before editing', t => {
  const out = directory(t)
  build(out)
  for (const id of plugins) {
    for (const folder of ['dist/' + id, 'plugins/' + id + '/rugby']) {
      const primary = join(out, folder, 'skills/rugby-mode')
      const skill = read(join(primary, 'SKILL.md'))
      assert.match(skill, /Before the first edit[^.]*\[delegation\]\(references\/delegation\.md\)/, folder)
      const delivery = read(join(primary, 'references/delivery.md'))
      assert.match(delivery, /Keep Git hooks enabled by default for commits and pushes/)
      assert.match(delivery, /explicit user request for that specific operation/)
      assert.doesNotMatch(read(join(primary, 'references/code-quality.md')), /primary owns comment corrections/i)
      const delegation = read(join(primary, 'references/delegation.md'))
      assert.match(delegation, /same implementer/)
      assert.match(delegation, /confirm the worker has stopped/)
      assert.match(delegation, /read-only reviewer to recheck/)
      for (const term of ['Dispatch the native Rugby implementer', 'substantial', 'zero launches', 'parallel', 'report why']) {
        assert.ok(delegation.includes(term), folder + ' missing ' + term)
      }
    }
  }
})
