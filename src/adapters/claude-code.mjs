export const id = 'claude-code'
export const efforts = ['low', 'medium', 'high', 'xhigh', 'max']
export const manifestPath = '.claude-plugin/plugin.json'
export const catalogPath = '.claude-plugin/marketplace.json'

export function manifest(metadata, { author, license }) {
  return { ...metadata, author: { name: author }, license }
}

export function catalog(owner, name, path, description) {
  return { name: owner, owner: { name: owner }, metadata: { description }, plugins: [{ name, source: path }] }
}

export function role({ name, description, instructions }, { model, effort } = {}, standalone = false) {
  const tools = ['Read', 'Glob', 'Grep']
  if (name === 'implementer') tools.push('Edit', 'Write', 'Bash')

  const fields = { name: standalone ? 'rugby-' + name : name, description, tools, model, effort }
  const header = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => key + ': ' + JSON.stringify(value))
    .join('\n')
  return { file: fields.name + '.md', text: '---\n' + header + '\n---\n\n' + instructions }
}

export function roleHint(standalone) {
  const prefix = standalone ? 'rugby-' : 'rugby:'
  return `Use ${prefix}investigator, ${prefix}implementer and ${prefix}reviewer. Investigators and reviewers have read tools only. Supply the exact snapshot and run required shell checks separately in isolation. Distinguish supplied results from independent checks.`
}

export const setupHint = 'Verify the three plugin roles under rugby: in the agent list. Do not duplicate them under user or project agents.'
