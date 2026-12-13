import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as codex from '../src/adapters/codex.mjs'
import * as claude from '../src/adapters/claude-code.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(path, 'utf8')
const { name, version, description, author, license } = JSON.parse(read(join(root, 'package.json')))
const roles = {
  investigator: 'Trace causes and affected behavior without changing project state.',
  implementer: 'Implement and test a bounded change within assigned paths.',
  reviewer: 'Independently check the exact candidate and report findings without edits.',
}

function write(path, value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n'
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}

const adapters = [codex, claude]

function validate(providers) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error('Invalid plugin directory name')
  const checkMap = (obj, keys, path) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('Expected object at ' + path)
    for (const key of Object.keys(obj)) {
      if (!keys.includes(key)) throw new Error('Unknown setting ' + path + '.' + key)
    }
  }
  checkMap(providers, adapters.map(a => a.id), 'providers')
  for (const [id, config] of Object.entries(providers)) {
    checkMap(config, Object.keys(roles), id)
    for (const [role, values] of Object.entries(config)) {
      checkMap(values, ['model', 'effort'], id + '.' + role)
      for (const [key, value] of Object.entries(values)) {
        if (typeof value !== 'string' || !value.trim() || /[\x00-\x1f]/.test(value)) {
          throw new Error('Invalid ' + id + '.' + role + '.' + key)
        }
      }
      if (values.effort && !adapters.find(a => a.id === id).efforts.includes(values.effort)) {
        throw new Error('Unsupported effort for ' + id + '.' + role)
      }
    }
  }
}

function generate(out, providers) {
  const outputs = []
  const paseo = read(join(root, 'src/adapters/paseo.md'))
  for (const adapter of adapters) {
    const path = './plugins/' + adapter.id + '/' + name
    outputs.push(path, join('dist', adapter.id), adapter.catalogPath)
    const plugin = join(out, path)
    const standalone = join(out, 'dist', adapter.id)
    write(join(out, adapter.catalogPath), adapter.catalog('formesean', name, path, description))
    write(join(plugin, adapter.manifestPath), adapter.manifest({ name, version, description }, { author, license }))
    cpSync(join(root, 'docs/STANDALONE.md'), join(standalone, 'INSTALL.md'))

    for (const dest of [plugin, standalone]) {
      cpSync(join(root, 'LICENSE'), join(dest, 'LICENSE'))
      const portable = dest === standalone
      const skills = join(dest, 'skills')
      cpSync(join(root, 'src/skills'), skills, { recursive: true })
      const roleHint = adapter.roleHint(portable)
      const setupHint = portable
        ? 'Verify the standalone rugby-<role> definitions in the active provider agent directory. Preserve existing customizations.'
        : adapter.setupHint
      for (const [skill, hint] of [['rugby-mode', roleHint], ['setup-rugby', setupHint]]) {
        const file = join(skills, skill, 'SKILL.md')
        write(file, read(file) + '\n## Native roles\n\n' + hint + '\n')
        const refs = join(skills, skill, 'references')
        const guide = join(refs, skill === 'rugby-mode' ? 'delegation.md' : 'verification.md')
        write(join(refs, 'paseo.md'), paseo)
        write(guide, read(guide) + '\nFor a selected Paseo route, consult [Paseo](paseo.md) before dispatch.\n')
      }
      for (const [name, description] of Object.entries(roles)) {
        const instructions = read(join(root, 'src/agents', name + '.md'))
        const opts = providers[adapter.id]?.[name]
        const result = adapter.role({ name, description, instructions }, opts, portable)
        const dir = portable ? 'agents' : adapter.assetDir ?? 'agents'
        write(join(dest, dir, result.file), result.text)
      }
    }
  }
  return outputs
}

function replaceOutput(base, stage, path) {
  const dest = join(base, path)
  const next = join(stage, path)
  mkdirSync(dirname(dest), { recursive: true })
  if (!lstatSync(next).isDirectory() || !lstatSync(dest, { throwIfNoEntry: false })?.isDirectory()) {
    return renameSync(next, dest)
  }
  const previous = join(stage, 'previous', path)
  mkdirSync(dirname(previous), { recursive: true })
  renameSync(dest, previous)
  try {
    renameSync(next, dest)
  } catch (error) {
    renameSync(previous, dest)
    throw error
  }
}

export function build(out, providers = {}) {
  validate(providers)
  const base = resolve(out)
  mkdirSync(base, { recursive: true })
  const stage = mkdtempSync(join(base, '.rugby-build-'))
  try {
    const outputs = generate(stage, providers)
    for (const path of outputs) {
      for (let dir = join(base, path); dir !== base; dir = dirname(dir)) {
        if (lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink()) {
          throw new Error('Refusing to replace linked output: ' + dir)
        }
      }
    }
    for (const path of outputs) replaceOutput(base, stage, path)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build(root)
