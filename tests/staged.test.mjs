import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../src/skills/rugby-mode/scripts/check-staged.mjs', import.meta.url))

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'rugby index '))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)))
  const options = { cwd, env, encoding: 'utf8' }
  const git = (...args) => execFileSync('git', args, options).trim()
  git('init', '-q')
  git('config', 'user.name', 'Fixture')
  git('config', 'user.email', 'fixture@example.invalid')
  git('config', 'core.hooksPath', join(cwd, 'empty-hooks'))
  const checker = join(cwd, 'checker.mjs')
  const run = source => {
    if (source) writeFileSync(checker, source)
    return spawnSync(process.execPath, [script, checker], options)
  }
  const stage = name => {
    writeFileSync(join(cwd, name), name)
    git('add', name)
  }
  return { cwd, env, git, run, stage }
}

test('the intended index is checked without disturbing unrelated staging', t => {
  const { cwd, env, git, run, stage } = fixture(t)
  stage('notes')
  const original = git('write-tree')
  env.GIT_INDEX_FILE = join(cwd, 'partial')
  stage('fix.ts')
  const result = run(`
    import { execFileSync } from 'node:child_process'
    if (process.argv[2] !== '--staged') process.exit(2)
    const paths = execFileSync('git', ['-C', process.argv[3], 'ls-files'], {encoding:'utf8'})
    if (paths.trim() !== 'fix.ts') process.exit(2)
  `)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(JSON.parse(result.stdout), { base: null, tree: git('write-tree') })
  delete env.GIT_INDEX_FILE
  assert.equal(git('write-tree'), original)
})

test('missing checker, findings and failures cannot return a checked tree', t => {
  const { run } = fixture(t)
  assert.equal(run().status, 2)
  for (const status of [1, 2, 3]) {
    const result = run('process.exit(' + status + ')')
    assert.equal(result.status, status === 1 ? 1 : 2)
    assert.equal(result.stdout, '')
  }
})

test('both staged changes and a moving base invalidate a pass', t => {
  const { git, run, stage } = fixture(t)
  stage('first')
  git('commit', '-qm', 'first')
  const invoke = "import { execFileSync } from 'node:child_process'; execFileSync('git', "
  for (const args of [['add', 'checker.mjs'], ['commit', '--allow-empty', '-qm', 'move']]) {
    const result = run(invoke + JSON.stringify(args) + ')')
    assert.equal(result.status, 2)
    assert.match(result.stderr, /changed during/)
    const current = run('process.exit(0)')
    assert.deepEqual(JSON.parse(current.stdout), { base: git('rev-parse', 'HEAD'), tree: git('write-tree') })
  }
})
