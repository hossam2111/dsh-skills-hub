import { existsSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/

export function resolveDshHome() {
  const envHome = (process.env.DSH_HOME ?? '').trim()
  if (envHome !== '') return resolve(envHome)
  if (process.platform === 'win32') {
    const zadloopHome = join(homedir(), 'AppData', 'Roaming', 'ZadLoop', 'harness')
    if (existsSync(zadloopHome)) return zadloopHome
  } else if (process.platform === 'darwin') {
    const zadloopHome = join(homedir(), 'Library', 'Application Support', 'ZadLoop', 'harness')
    if (existsSync(zadloopHome)) return zadloopHome
  }
  return join(homedir(), '.dsh')
}

export function resolveHubDir(customDir) {
  if (typeof customDir === 'string' && customDir.trim() !== '') {
    return resolve(customDir)
  }
  const envHub = (process.env.SKILLS_HUB_DIR ?? '').trim()
  if (envHub !== '') {
    return resolve(envHub)
  }
  return join(resolveDshHome(), 'skills-hub')
}

export function libraryDirOf(hubDir) {
  return join(hubDir, 'library')
}

export function configPathOf(hubDir) {
  return join(hubDir, 'config.json')
}

export function isValidSlug(raw) {
  return typeof raw === 'string' && SLUG_RE.test(raw)
}

export function assertValidSlug(raw) {
  if (!isValidSlug(raw)) {
    throw new Error(
      `Invalid skill slug ${JSON.stringify(raw)}: use lowercase letters, digits, and hyphens only (1-64 chars, starting with a-z or 0-9).`,
    )
  }
  return raw
}

export function toSlug(raw) {
  const cleaned = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  if (!isValidSlug(cleaned)) {
    throw new Error(`Cannot derive a valid kebab-case skill name from ${JSON.stringify(raw)}.`)
  }
  return cleaned
}

export function normalizeProjectKey(projectRoot) {
  const abs = resolve(projectRoot).replace(/[\\/]+$/, '')
  if (process.platform === 'win32') {
    return abs.replace(/^[A-Z]:/, (m) => m.toLowerCase())
  }
  return abs
}

export function findProjectRoot(cwd) {
  if (typeof cwd !== 'string' || cwd.trim() === '') return ''
  let current = resolve(cwd)
  if (!existsSync(current)) return current
  while (true) {
    if (existsSync(join(current, '.git'))) {
      return current
    }
    const parent = resolve(current, '..')
    if (parent === current) break
    current = parent
  }
  return resolve(cwd)
}

function realpathNearest(targetPath) {
  let cur = resolve(targetPath)
  const missing = []
  while (!existsSync(cur)) {
    const parent = dirname(cur)
    if (parent === cur) return resolve(targetPath)
    missing.unshift(cur.slice(parent.length).replace(/^[\\/]+/, ''))
    cur = parent
  }
  const base = realpathSync(cur)
  return missing.length > 0 ? join(base, ...missing) : base
}

export function isPathInside(childPath, parentPath) {
  const resolvedParent = realpathNearest(parentPath)
  const resolvedChild = realpathNearest(childPath)
  const rel = relative(resolvedParent, resolvedChild)
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel)
}

export function globalSkillRoots() {
  const home = homedir()
  const dshHome = resolveDshHome()
  return [
    { label: '~/.agents/skills', dir: join(home, '.agents', 'skills') },
    { label: '~/.claude/skills', dir: join(home, '.claude', 'skills') },
    { label: '~/.cursor/skills', dir: join(home, '.cursor', 'skills') },
    { label: '~/.gemini/skills', dir: join(home, '.gemini', 'skills') },
    { label: '$DSH_HOME/skills', dir: join(dshHome, 'skills') },
  ]
}
