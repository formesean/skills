import { execFileSync, spawnSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { isAbsolute } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()

function snapshot() {
  const tree = git('write-tree')
  const head = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'], { encoding: 'utf8' })
  if (head.status === 0) return { base: head.stdout.trim(), tree }
  if (head.status !== 1) throw new Error('Cannot identify HEAD')
  const ref = git('symbolic-ref', 'HEAD')
  const lookup = spawnSync('git', ['show-ref', '--verify', '--quiet', ref])
  if (lookup.status !== 1) throw new Error('Cannot confirm unborn branch')
  return { base: null, tree }
}

function check(checker) {
  if (!checker || !isAbsolute(checker) || process.argv.length !== 3) {
    throw new Error('Supply the absolute path of the trusted devkit checker')
  }
  if (!statSync(checker).isFile()) throw new Error('Expected a checker file')
  if (git('rev-parse', '--show-prefix')) throw new Error('Run from the repository root')
  const root = git('rev-parse', '--show-toplevel')
  const before = snapshot()
  const result = spawnSync(process.execPath, [checker, '--staged', root], { stdio: 'inherit' })
  const after = snapshot()
  if (before.base !== after.base || before.tree !== after.tree) {
    throw new Error('HEAD or staged tree changed during the check. Inspect and rerun.')
  }
  if (result.status === 1) return 1
  if (result.status !== 0) throw new Error('Staged comment check failed to run')
  console.log(JSON.stringify(before))
  return 0
}

try {
  process.exitCode = check(process.argv[2])
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
