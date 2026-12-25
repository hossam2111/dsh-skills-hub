import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { mirrorDirectorySafe, removePathSafe, withFsRetry } from './fs-safe.js'
import { assertValidSlug, isPathInside, isValidSlug } from './paths.js'

const MANAGED_FILE = '.skills-hub-managed.json'
const META_FILE = '.skills-hub-meta.json'

export const SYNC_TARGET_MAP = Object.freeze({
  agents: { segments: ['.agents', 'skills'], exclude: '.agents/skills/', label: '.agents/skills' },
  claude: { segments: ['.claude', 'skills'], exclude: '.claude/skills/', label: '.claude/skills' },
  github: { segments: ['.github', 'skills'], exclude: '.github/skills/', label: '.github/skills' },
  cursor: { segments: ['.cursor', 'skills'], exclude: '.cursor/skills/', label: '.cursor/skills' },
})

export const RULES_FILE_ALLOWLIST = Object.freeze(['AGENTS.md', 'CLAUDE.md'])
export const RULES_BLOCK_START = '<!-- dsh-skills-hub:start -->'
export const RULES_BLOCK_END = '<!-- dsh-skills-hub:end -->'

export function sanitizeSyncTargets(raw) {
  if (!Array.isArray(raw)) return ['agents']
  const out = []
  const seen = new Set()
  for (const item of raw) {
    const key = String(item ?? '').trim().toLowerCase()
    if (Object.prototype.hasOwnProperty.call(SYNC_TARGET_MAP, key) && !seen.has(key)) {
      seen.add(key)
      out.push(key)
    }
  }
  return out.length > 0 ? out : ['agents']
}

export function sanitizeRulesFiles(raw) {
  if (!Array.isArray(raw)) return []
  const out = []
  const seen = new Set()
  for (const item of raw) {
    const clean = String(item ?? '').trim()
    const match = RULES_FILE_ALLOWLIST.find((f) => f.toLowerCase() === clean.toLowerCase())
    if (match && !seen.has(match)) {
      seen.add(match)
      out.push(match)
    }
  }
  return out
}

function readManagedList(skillsDir) {
  const file = join(skillsDir, MANAGED_FILE)
  if (!existsSync(file)) return []
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'))
    if (Array.isArray(data?.managed)) {
      return data.managed.filter((s) => isValidSlug(s))
    }
    return []
  } catch {
    return []
  }
}

function readTargetSkillDirState(skillsDir) {
  if (!existsSync(skillsDir)) {
    return { managedSkills: [], unmanagedSkills: [], dirSkills: [] }
  }
  const managedSet = new Set(readManagedList(skillsDir))
  const dirSkills = []
  const managedSkills = []
  const unmanagedSkills = []
  try {
    for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      if (!existsSync(join(skillsDir, entry.name, 'SKILL.md'))) continue
      dirSkills.push(entry.name)
      if (managedSet.has(entry.name)) managedSkills.push(entry.name)
      else unmanagedSkills.push(entry.name)
    }
  } catch {
    // ignore read errors
  }
  return {
    managedSkills: managedSkills.sort(),
    unmanagedSkills: unmanagedSkills.sort(),
    dirSkills: dirSkills.sort(),
  }
}

export function readProjectSkillState(projectRoot) {
  if (typeof projectRoot !== 'string' || projectRoot.trim() === '' || !existsSync(projectRoot)) {
    const empty = { managedSkills: [], unmanagedSkills: [], dirSkills: [] }
    return {
      ...empty,
      targets: {
        agents: { ...empty },
        claude: { ...empty },
        github: { ...empty },
        cursor: { ...empty },
      },
      activeRulesFiles: [],
    }
  }

  const targets = {}
  for (const [key, cfg] of Object.entries(SYNC_TARGET_MAP)) {
    targets[key] = readTargetSkillDirState(join(projectRoot, ...cfg.segments))
  }

  const activeRulesFiles = []
  for (const filename of RULES_FILE_ALLOWLIST) {
    const filePath = join(projectRoot, filename)
    if (!existsSync(filePath)) continue
    try {
      const content = readFileSync(filePath, 'utf8')
      if (content.includes(RULES_BLOCK_START) && content.includes(RULES_BLOCK_END)) {
        activeRulesFiles.push(filename)
      }
    } catch {
      // ignore read errors
    }
  }

  return {
    managedSkills: targets.agents.managedSkills,
    unmanagedSkills: targets.agents.unmanagedSkills,
    dirSkills: targets.agents.dirSkills,
    targets,
    activeRulesFiles,
  }
}

function ensureGitExclude(projectRoot, targetKeys = ['agents']) {
  const gitDir = join(projectRoot, '.git')
  if (!existsSync(gitDir)) return false
  try {
    if (!statSync(gitDir).isDirectory()) return false
  } catch {
    return false
  }
  const infoDir = join(gitDir, 'info')
  mkdirSync(infoDir, { recursive: true })
  const excludeFile = join(infoDir, 'exclude')
  const existing = existsSync(excludeFile) ? readFileSync(excludeFile, 'utf8') : ''
  const lines = new Set(existing.split(/\r?\n/).map((l) => l.trim()))

  const toAdd = []
  for (const key of sanitizeSyncTargets(targetKeys)) {
    const cfg = SYNC_TARGET_MAP[key]
    if (!cfg) continue
    const trimmed = cfg.exclude.replace(/\/$/, '')
    if (!lines.has(cfg.exclude) && !lines.has(trimmed)) {
      toAdd.push(cfg.exclude)
      lines.add(cfg.exclude)
    }
  }
  if (toAdd.length === 0) return false

  const prefix = existing !== '' && !existing.endsWith('\n') ? '\n' : ''
  const needsHeader = !existing.includes('# managed by dsh-skills-hub')
  const header = needsHeader ? '# managed by dsh-skills-hub\n' : ''
  withFsRetry(() => writeFileSync(excludeFile, existing + prefix + header + toAdd.join('\n') + '\n', 'utf8'))
  return true
}

export function syncManagedRulesFile(projectRoot, filename, contentBlockOrNull) {
  if (!RULES_FILE_ALLOWLIST.includes(filename)) {
    throw new Error(`Unsupported rules filename: ${filename}`)
  }
  const filePath = join(projectRoot, filename)
  if (!isPathInside(filePath, projectRoot)) {
    throw new Error(`Unsafe rules file path: ${filename}`)
  }

  const existing = existsSync(filePath) ? readFileSync(filePath, 'utf8') : null
  const startIdx = existing !== null ? existing.indexOf(RULES_BLOCK_START) : -1
  const endIdx = startIdx >= 0 ? existing.indexOf(RULES_BLOCK_END, startIdx + RULES_BLOCK_START.length) : -1
  const hasValidBlock = startIdx >= 0 && endIdx > startIdx

  const cleanBody = typeof contentBlockOrNull === 'string' ? contentBlockOrNull.trim() : ''
  if (cleanBody === '') {
    if (existing === null || !hasValidBlock) return false
    const before = existing.slice(0, startIdx).replace(/[ \t]*(\r?\n)+$/, '')
    const after = existing.slice(endIdx + RULES_BLOCK_END.length).replace(/^(\r?\n)+/, '')
    const remaining = [before, after].filter((part) => part.trim() !== '').join('\n\n')
    if (remaining.trim() === '') {
      removePathSafe(filePath)
    } else {
      writeFileSync(filePath, remaining + '\n', 'utf8')
    }
    return true
  }

  const wrapped = `${RULES_BLOCK_START}\n${cleanBody}\n${RULES_BLOCK_END}`
  if (existing === null) {
    writeFileSync(filePath, wrapped + '\n', 'utf8')
    return true
  }
  if (hasValidBlock) {
    const next = existing.slice(0, startIdx) + wrapped + existing.slice(endIdx + RULES_BLOCK_END.length)
    writeFileSync(filePath, next.endsWith('\n') ? next : next + '\n', 'utf8')
    return true
  }
  const sepText = existing === '' ? '' : (existing.endsWith('\n\n') ? '' : existing.endsWith('\n') ? '\n' : '\n\n')
  writeFileSync(filePath, existing + sepText + wrapped + '\n', 'utf8')
  return true
}

function buildRulesMarkdownBlock({ enabledSkills, librarySkills, promptText, syncTargets }) {
  const cleanPrompt = String(promptText ?? '').trim()
  const activeSlugs = [...new Set((enabledSkills ?? []).filter(Boolean))]
  if (cleanPrompt === '' && activeSlugs.length === 0) return ''

  const bySlug = new Map((librarySkills ?? []).map((s) => [s.slug, s]))
  const targetDirs = sanitizeSyncTargets(syncTargets).map((k) => `\`${SYNC_TARGET_MAP[k].label}/\``)
  const lines = ['## Skills Hub — Active Project Context', '']

  if (activeSlugs.length > 0) {
    lines.push(`Active project skills synced in ${targetDirs.join(', ')}:`)
    for (const slug of activeSlugs) {
      const info = bySlug.get(slug)
      const desc = info?.description ? `: ${info.description}` : ''
      lines.push(`- \`${slug}\`${desc}`)
    }
    lines.push('')
    lines.push('Load matching skills (`<skills-dir>/<name>/SKILL.md`) before designing or editing code.')
  }

  if (cleanPrompt !== '') {
    if (activeSlugs.length > 0) lines.push('')
    lines.push('### Starter Instructions', '')
    lines.push(cleanPrompt)
  }

  return lines.join('\n')
}

function syncSingleTargetDir(skillsDir, uniqueSkills, libDir, isActiveTarget) {
  const previousManaged = readManagedList(skillsDir)
  const wantedSet = isActiveTarget ? new Set(uniqueSkills) : new Set()
  const removed = []

  for (const prev of previousManaged) {
    if (!wantedSet.has(prev)) {
      const target = join(skillsDir, prev)
      if (isPathInside(target, skillsDir) && existsSync(target)) {
        removePathSafe(target)
        removed.push(prev)
      }
    }
  }

  if (isActiveTarget && uniqueSkills.length > 0) {
    withFsRetry(() => mkdirSync(skillsDir, { recursive: true }))
    for (const slug of uniqueSkills) {
      const src = join(libDir, slug)
      const dest = join(skillsDir, slug)
      if (!isPathInside(dest, skillsDir)) {
        throw new Error(`Unsafe target path for skill "${slug}".`)
      }
      mirrorDirectorySafe(src, dest, {
        skipNames: new Set([META_FILE, '.git', 'node_modules']),
      })
    }
  }

  if (existsSync(skillsDir)) {
    const managedPath = join(skillsDir, MANAGED_FILE)
    if (isActiveTarget && uniqueSkills.length > 0) {
      withFsRetry(() => writeFileSync(managedPath, JSON.stringify({ managed: uniqueSkills }, null, 2) + '\n', 'utf8'))
    } else if (existsSync(managedPath)) {
      removePathSafe(managedPath)
    }
  }

  return removed
}

export function syncProjectSkills(projectRoot, enabledSkills, libDir, options = {}) {
  if (typeof projectRoot !== 'string' || projectRoot.trim() === '' || !existsSync(projectRoot) || !statSync(projectRoot).isDirectory()) {
    throw new Error(`Project directory does not exist: ${projectRoot}`)
  }
  const uniqueSkills = [...new Set((enabledSkills ?? []).map((s) => assertValidSlug(String(s).trim())))]
  const activeTargets = sanitizeSyncTargets(options.syncTargets)
  const activeRulesFiles = sanitizeRulesFiles(options.rulesFiles)

  // Verify every wanted skill exists in the library BEFORE mutating project files.
  for (const slug of uniqueSkills) {
    const src = join(libDir, slug)
    if (!isPathInside(src, libDir) || !existsSync(join(src, 'SKILL.md'))) {
      throw new Error(`Skill "${slug}" was not found in the library.`)
    }
  }

  const activeTargetSet = new Set(activeTargets)

  // Preflight every selected editor before writing or deleting any project file.
  // A directory not recorded in our manifest belongs to the project, not the hub.
  const conflicts = []
  for (const key of activeTargets) {
    const cfg = SYNC_TARGET_MAP[key]
    const skillsDir = join(projectRoot, ...cfg.segments)
    const previouslyManaged = new Set(readManagedList(skillsDir))
    for (const slug of uniqueSkills) {
      if (previouslyManaged.has(slug)) continue
      const dest = join(skillsDir, slug)
      try {
        lstatSync(dest)
        conflicts.push(`${cfg.label}/${slug}`)
      } catch (err) {
        if (err?.code !== 'ENOENT') throw err
      }
    }
  }
  if (conflicts.length > 0) {
    throw new Error(`Skill sync conflict: existing unmanaged skill path(s): ${conflicts.join(', ')}. Existing files were kept; no changes were applied.`)
  }

  const removedSet = new Set()
  for (const [key, cfg] of Object.entries(SYNC_TARGET_MAP)) {
    const skillsDir = join(projectRoot, ...cfg.segments)
    const removedHere = syncSingleTargetDir(skillsDir, uniqueSkills, libDir, activeTargetSet.has(key))
    for (const r of removedHere) removedSet.add(r)
  }

  const rulesBlock = buildRulesMarkdownBlock({
    enabledSkills: uniqueSkills,
    librarySkills: options.librarySkills,
    promptText: options.promptText,
    syncTargets: activeTargets,
  })
  const activeRulesSet = new Set(activeRulesFiles)
  for (const filename of RULES_FILE_ALLOWLIST) {
    const content = activeRulesSet.has(filename) && rulesBlock !== '' ? rulesBlock : null
    syncManagedRulesFile(projectRoot, filename, content)
  }

  const gitExcluded = options.gitExclude !== false && uniqueSkills.length > 0
    ? ensureGitExclude(projectRoot, activeTargets)
    : false

  return {
    projectRoot,
    synced: uniqueSkills,
    removed: [...removedSet],
    syncedTargets: activeTargets,
    rulesFiles: activeRulesFiles,
    gitExcluded,
  }
}

export function buildSessionContext({ projectRoot, enabledSkills, librarySkills, promptText, syncTargets }) {
  const cleanPrompt = String(promptText ?? '').trim()
  const activeSlugs = [...new Set((enabledSkills ?? []).filter(Boolean))]
  if (cleanPrompt === '' && activeSlugs.length === 0) return null

  const targets = sanitizeSyncTargets(syncTargets)
  const primaryLabel = SYNC_TARGET_MAP[targets[0]]?.label ?? '.agents/skills'
  const bySlug = new Map((librarySkills ?? []).map((s) => [s.slug, s]))
  const lines = ['<project_skills_and_rules>']
  if (projectRoot) lines.push(`Project root: ${projectRoot}`)

  if (activeSlugs.length > 0) {
    lines.push(`Active project skills synced in \`${primaryLabel}/\`:`)
    for (const slug of activeSlugs) {
      const info = bySlug.get(slug)
      const desc = info?.description ? `: ${info.description}` : ''
      lines.push(`- \`${slug}\`${desc}`)
    }
    lines.push(
      `Follow applicable active skills by loading them with the \`skill\` tool or reading \`${primaryLabel}/<name>/SKILL.md\` before acting.`,
    )
  }

  if (cleanPrompt !== '') {
    lines.push('')
    lines.push('Project starter instructions:')
    lines.push(cleanPrompt)
  }

  lines.push('</project_skills_and_rules>')
  const text = lines.join('\n')
  const digest = createHash('sha256').update(text).digest('hex').slice(0, 16)
  return { text, digest }
}
