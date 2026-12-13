import { spawnSync } from 'node:child_process'

const args = ['scripts/package.py', ...process.argv.slice(2)]
const run = (command, ...flags) => spawnSync(command, [...flags, ...args], { stdio: 'inherit' })

let result = run('python')
if (result.error?.code === 'ENOENT') {
  result = process.platform === 'win32' ? run('py', '-3') : run('python3')
}
if (result.error?.code === 'ENOENT') {
  console.error('Packaging requires Python 3.10+ on PATH.')
} else if (result.error) {
  throw result.error
}
process.exitCode = result.status ?? 1
