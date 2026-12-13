export const id = 'codex'
export const efforts = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra']
export const manifestPath = 'plugin.json'
export const catalogPath = '.agents/plugins/marketplace.json'

export function manifest(metadata) {
  return {
    $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    ...metadata,
    extensions: { 'com.openai': { onboardingSkill: './skills/setup-rugby/SKILL.md' } },
  }
}

export function catalog(owner, name, path) {
  return {
    name: owner,
    plugins: [{
      name,
      source: { source: 'local', path },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: 'Productivity',
    }],
  }
}

export function role({ name, description, instructions }, { model, effort } = {}) {
  const fields = {
    name: 'rugby-' + name,
    description,
    model,
    model_reasoning_effort: effort,
    developer_instructions: instructions,
    'features.apps': false,
    'features.request_permissions_tool': false,
  }
  const text = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => key + ' = ' + JSON.stringify(value).replaceAll('\x7f', '\\u007f'))
    .join('\n')
  return { file: fields.name + '.toml', text: text + '\n' }
}

export const assetDir = 'skills/setup-rugby/assets/agents'
export function roleHint() {
  return 'Use rugby-investigator, rugby-implementer and rugby-reviewer. Codex inherits parent permissions. Use isolated copies for checks that could write. If isolation is unavailable, use static checks and disclose gaps.'
}

export const setupHint = 'Check for rugby-<role> before registering. The TOML files in assets/agents/ belong in the active CODEX_HOME/agents/ (default ~/.codex/agents/). For missing, permitted definitions, create the directory if needed and copy without overwriting. Preserve local edits, report conflicts and verify recognition in a fresh session.'
