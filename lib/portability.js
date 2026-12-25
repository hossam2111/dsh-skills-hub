import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { mirrorDirectorySafe, removePathSafe } from './fs-safe.js'
import { assertValidSlug, isPathInside } from './paths.js'
import { sanitizePreset, sanitizePrompt } from './store.js'

export const BUNDLE_FORMAT = 'dsh-skills-hub-bundle'
export const BUNDLE_VERSION = 1
const MAX_SKILL_FILE_BYTES = 2 * 1024 * 1024
const META_FILENAME = '.skills-hub-meta.json'
const SKIP_DIRS = new Set(['.git', 'node_modules'])

function collectSkillFiles(skillDir) {
  const files = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue
      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue
        walk(fullPath)
        continue
      }
      if (!entry.isFile()) continue
      if (entry.name === META_FILENAME) continue
      const st = statSync(fullPath)
      if (st.size > MAX_SKILL_FILE_BYTES) continue
      const relPath = relative(skillDir, fullPath).replace(/\\/g, '/')
      const buf = readFileSync(fullPath)
      if (buf.includes(0)) {
        files.push({
          path: relPath,
          encoding: 'base64',
          content: buf.toString('base64'),
        })
      } else {
        files.push({
          path: relPath,
          encoding: 'utf8',
          content: buf.toString('utf8'),
        })
      }
    }
  }
  walk(skillDir)
  files.sort((a, b) => a.path.localeCompare(b.path))
  return files
}

function validateSafeRelativeSegments(rawPath) {
  const p = String(rawPath ?? '')
  if (p === '' || p.includes('\0') || p.startsWith('/') || p.startsWith('\\') || /^[A-Za-z]:/.test(p)) {
    throw new Error(`Unsafe file path in bundle: ${JSON.stringify(rawPath)}`)
  }
  const segments = p.split(/[/\\]/)
  if (segments.some((s) => s === '' || s === '.' || s === '..')) {
    throw new Error(`Unsafe file path segment in bundle: ${JSON.stringify(rawPath)}`)
  }
  return segments
}

export function exportBundle(service) {
  const config = service.store.read()
  const skillSummaries = service.library.listSkills()
  const skills = []

  for (const summary of skillSummaries) {
    const skillDir = join(service.library.libDir, summary.slug)
    if (!existsSync(skillDir) || !isPathInside(skillDir, service.library.libDir)) continue
    const files = collectSkillFiles(skillDir)
    if (!files.some((f) => f.path === 'SKILL.md')) continue
    skills.push({
      slug: summary.slug,
      meta: {
        group: summary.group || 'custom',
        note: summary.note || '',
        license: summary.license || '',
        sourceType: summary.source || 'bundle',
        sourceUrl: summary.sourceUrl || '',
        sourceCommit: summary.sourceCommit || '',
        sourcePath: summary.sourcePath || '',
      },
      files,
    })
  }

  return {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    exportedAt: new Date().toISOString(),
    skills,
    favoriteSkills: Array.isArray(config.favoriteSkills) ? config.favoriteSkills : [],
    prompts: config.prompts,
    presets: config.presets,
  }
}

export function importBundle(service, rawBundle, options = {}) {
  const overwrite = options.overwrite === true
  const bundle = rawBundle && typeof rawBundle === 'object' ? rawBundle : null
  if (!bundle || bundle.format !== BUNDLE_FORMAT || bundle.version !== BUNDLE_VERSION) {
    throw new Error(`Invalid bundle format. Expected ${BUNDLE_FORMAT} v${BUNDLE_VERSION}.`)
  }

  const libDir = service.library.libDir
  mkdirSync(libDir, { recursive: true })

  const skillsResult = { imported: [], skipped: [], errors: [] }
  const rawSkills = Array.isArray(bundle.skills) ? bundle.skills : []

  for (const entry of rawSkills) {
    let stageDir = ''
    try {
      const slug = assertValidSlug(String(entry?.slug ?? '').trim())
      const destDir = join(libDir, slug)
      if (!isPathInside(destDir, libDir)) {
        throw new Error(`Unsafe skill slug destination: ${slug}`)
      }
      if (existsSync(destDir) && !overwrite) {
        skillsResult.skipped.push(slug)
        continue
      }
      const files = Array.isArray(entry?.files) ? entry.files : []
      if (!files.some((f) => String(f?.path ?? '').replace(/\\/g, '/') === 'SKILL.md')) {
        throw new Error(`Skill "${slug}" bundle entry is missing SKILL.md.`)
      }

      stageDir = mkdtempSync(join(tmpdir(), 'dsh-skhub-imp-'))
      for (const fileEntry of files) {
        const segments = validateSafeRelativeSegments(fileEntry?.path)
        const relJoined = segments.join('/')
        if (relJoined === META_FILENAME) continue
        const targetFile = join(stageDir, ...segments)
        if (!isPathInside(targetFile, stageDir)) {
          throw new Error(`Unsafe file path in skill "${slug}": ${relJoined}`)
        }
        const encoding = fileEntry?.encoding === 'base64' ? 'base64' : 'utf8'
        const contentStr = typeof fileEntry?.content === 'string' ? fileEntry.content : ''
        const buf = Buffer.from(contentStr, encoding)
        mkdirSync(dirname(targetFile), { recursive: true })
        writeFileSync(targetFile, buf)
      }

      const rawMeta = entry?.meta && typeof entry.meta === 'object' ? entry.meta : {}
      const cleanMeta = {
        group: typeof rawMeta.group === 'string' && rawMeta.group.trim() !== '' ? rawMeta.group.trim() : 'imported',
        note: typeof rawMeta.note === 'string' ? rawMeta.note.trim() : '',
        license: typeof rawMeta.license === 'string' ? rawMeta.license.trim() : '',
        source: typeof rawMeta.sourceType === 'string' && rawMeta.sourceType.trim() !== '' ? rawMeta.sourceType.trim() : 'bundle',
        sourceType: typeof rawMeta.sourceType === 'string' && rawMeta.sourceType.trim() !== '' ? rawMeta.sourceType.trim() : 'bundle',
        sourceUrl: typeof rawMeta.sourceUrl === 'string' ? rawMeta.sourceUrl.trim() : '',
        sourceCommit: typeof rawMeta.sourceCommit === 'string' && /^[a-f0-9]{40}$/i.test(rawMeta.sourceCommit) ? rawMeta.sourceCommit : '',
        sourcePath: typeof rawMeta.sourcePath === 'string' && !/^(?:[A-Za-z]:|[/\\])/.test(rawMeta.sourcePath) && !rawMeta.sourcePath.split(/[/\\]/).includes('..') ? rawMeta.sourcePath : '',
        updatedAt: Date.now(),
      }
      writeFileSync(join(stageDir, META_FILENAME), JSON.stringify(cleanMeta, null, 2) + '\n', 'utf8')

      mirrorDirectorySafe(stageDir, destDir, {
        skipNames: new Set(['.git', 'node_modules']),
      })
      skillsResult.imported.push(slug)
    } catch (err) {
      skillsResult.errors.push(`${entry?.slug || 'unknown'}: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      if (stageDir) {
        removePathSafe(stageDir)
      }
    }
  }

  const promptsResult = { imported: [], skipped: [] }
  const presetsResult = { imported: [], skipped: [] }

  service.store.update((cfg) => {
    if (Array.isArray(bundle.favoriteSkills)) {
      const existingFavs = Array.isArray(cfg.favoriteSkills) ? cfg.favoriteSkills : []
      const incomingFavs = bundle.favoriteSkills
        .filter((s) => typeof s === 'string' && s.trim() !== '')
        .map((s) => s.trim())
      cfg.favoriteSkills = [...new Set([...existingFavs, ...incomingFavs])]
    }
    const incomingPrompts = Array.isArray(bundle.prompts) ? bundle.prompts.map(sanitizePrompt).filter(Boolean) : []
    for (const p of incomingPrompts) {
      const idx = cfg.prompts.findIndex((existing) => existing.id === p.id)
      if (idx >= 0) {
        if (overwrite) {
          cfg.prompts[idx] = p
          promptsResult.imported.push(p.id)
        } else {
          promptsResult.skipped.push(p.id)
        }
      } else {
        cfg.prompts.push(p)
        promptsResult.imported.push(p.id)
      }
    }

    const incomingPresets = Array.isArray(bundle.presets) ? bundle.presets.map(sanitizePreset).filter(Boolean) : []
    for (const preset of incomingPresets) {
      const idx = cfg.presets.findIndex((existing) => existing.id === preset.id)
      if (idx >= 0) {
        if (overwrite) {
          cfg.presets[idx] = preset
          presetsResult.imported.push(preset.id)
        } else {
          presetsResult.skipped.push(preset.id)
        }
      } else {
        cfg.presets.push(preset)
        presetsResult.imported.push(preset.id)
      }
    }
    return cfg
  })

  return {
    ok: true,
    skills: skillsResult,
    prompts: promptsResult,
    presets: presetsResult,
  }
}
