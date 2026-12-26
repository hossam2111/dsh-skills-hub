import { SkillLibrary } from './library.js'
import { findProjectRoot, normalizeProjectKey, resolveHubDir, toSlug } from './paths.js'
import { exportBundle as exportHubBundle, importBundle as importHubBundle } from './portability.js'
import { analyzeProject } from './recommender.js'
import {
  buildSessionContext,
  readProjectSkillState,
  RULES_FILE_ALLOWLIST,
  sanitizeRulesFiles,
  sanitizeSyncTargets,
  SYNC_TARGET_MAP,
  syncProjectSkills,
} from './project-sync.js'
import { ConfigStore } from './store.js'

import { CATALOG_CATEGORIES, CATALOG_SUBTITLES, CATALOG_SOURCES } from './catalog.js'
import { getCuratedDiscovery } from './curated-sources.js'

export class SkillsHubService {
  constructor(options = {}) {
    this.hubDir = resolveHubDir(options.hubDir)
    this.store = new ConfigStore(this.hubDir)
    this.library = new SkillLibrary(this.hubDir)
    this.onSkillsChanged = typeof options.onSkillsChanged === 'function' ? options.onSkillsChanged : null
  }

  resolveEffectivePromptText(project, prompts) {
    if (!project) return ''
    const custom = typeof project.customPrompt === 'string' ? project.customPrompt.trim() : ''
    if (custom !== '') return custom
    if (project.promptId) {
      const match = prompts.find((p) => p.id === project.promptId)
      if (match) return match.text
    }
    return ''
  }

  getState({ cwd = '', workspaces = [] } = {}) {
    const config = this.store.read()
    const librarySkills = this.library.listSkills()
    const globalSkills = this.library.scanGlobalSkills()
    const rawCwd = typeof cwd === 'string' ? cwd.trim() : ''
    const projectRoot = rawCwd !== '' ? findProjectRoot(rawCwd) : ''
    const projectKey = projectRoot !== '' ? normalizeProjectKey(projectRoot) : ''
    const saved = projectKey !== '' ? (config.projects[projectKey] ?? null) : null
    const diskState = projectRoot !== ''
      ? readProjectSkillState(projectRoot)
      : { managedSkills: [], unmanagedSkills: [], dirSkills: [] }

    const validSet = new Set(librarySkills.map((s) => s.slug))
    const rawFavorites = Array.isArray(config.favoriteSkills) ? config.favoriteSkills : []
    const favoriteSkills = rawFavorites.filter((s) => validSet.has(s))
    const favoriteSet = new Set(favoriteSkills)
    for (const sk of librarySkills) {
      sk.favorite = favoriteSet.has(sk.slug)
    }
    const enabledSkills = saved
      ? saved.enabledSkills.filter((s) => validSet.has(s))
      : diskState.managedSkills.filter((s) => validSet.has(s))
    const syncTargets = saved ? sanitizeSyncTargets(saved.syncTargets) : ['agents']
    const rulesFiles = saved ? sanitizeRulesFiles(saved.rulesFiles) : []

    const project = projectRoot !== ''
      ? {
          projectRoot,
          projectKey,
          enabledSkills,
          promptId: saved ? saved.promptId : 'new-project',
          customPrompt: saved ? saved.customPrompt : '',
          autoInject: saved ? saved.autoInject !== false : true,
          gitExclude: saved ? saved.gitExclude !== false : true,
          syncTargets,
          rulesFiles,
          configured: saved !== null,
          updatedAt: saved?.updatedAt ?? null,
        }
      : null

    const effectivePromptText = this.resolveEffectivePromptText(project, config.prompts)
    const contextPreview = project
      ? buildSessionContext({
          projectRoot,
          enabledSkills: project.enabledSkills,
          librarySkills,
          promptText: effectivePromptText,
          syncTargets: project.syncTargets,
        })
      : null

    const recommendations = projectRoot !== ''
      ? analyzeProject(projectRoot, librarySkills, config.presets)
      : null

    return {
      ok: true,
      hubDir: this.hubDir,
      libraryDir: this.library.libDir,
      projectRoot,
      projectKey,
      project,
      recommendations,
      diskState,
      effectivePromptText,
      contextPreview: contextPreview?.text ?? '',
      favoriteSkills,
      librarySkills,
      catalog: { categories: CATALOG_CATEGORIES, subtitles: CATALOG_SUBTITLES, sources: CATALOG_SOURCES, curated: getCuratedDiscovery() },
      globalSkills,
      prompts: config.prompts,
      presets: config.presets,
      availableTargets: Object.keys(SYNC_TARGET_MAP),
      availableRulesFiles: [...RULES_FILE_ALLOWLIST],
      workspaces: Array.isArray(workspaces) ? workspaces : [],
      savedProjects: Object.values(config.projects).map(p => ({projectRoot:p.projectRoot,title:p.projectRoot.replace(/\\/g,'/').split('/').filter(Boolean).pop() || p.projectRoot,skillCount:p.enabledSkills.filter(x=>validSet.has(x)).length,syncTargets:sanitizeSyncTargets(p.syncTargets),updatedAt:p.updatedAt||0})).sort((a,b)=>b.updatedAt-a.updatedAt),
    }
  }

  applyProject(input = {}) {
    const rawPath = typeof input.projectRoot === 'string' && input.projectRoot.trim() !== ''
      ? input.projectRoot
      : (typeof input.cwd === 'string' ? input.cwd : '')
    const projectRoot = findProjectRoot(rawPath.trim())
    if (projectRoot === '') {
      throw new Error('Project folder path is required.')
    }
    const enabledSkills = Array.isArray(input.enabledSkills)
      ? [...new Set(input.enabledSkills.map((s) => String(s).trim()).filter(Boolean))]
      : []
    const gitExclude = input.gitExclude !== false
    const autoInject = input.autoInject !== false
    const promptId = typeof input.promptId === 'string' && input.promptId.trim() !== ''
      ? input.promptId.trim()
      : null
    const syncTargets = sanitizeSyncTargets(input.syncTargets)
    const rulesFiles = sanitizeRulesFiles(input.rulesFiles)

    const config = this.store.read()
    const projectKey = normalizeProjectKey(projectRoot)
    const customPrompt = typeof input.customPrompt === 'string' ? input.customPrompt : (config.projects[projectKey]?.customPrompt ?? '')
    const librarySkills = this.library.listSkills()
    const promptText = this.resolveEffectivePromptText({ promptId, customPrompt }, config.prompts)

    const syncResult = syncProjectSkills(projectRoot, enabledSkills, this.library.libDir, {
      gitExclude,
      syncTargets,
      rulesFiles,
      promptText,
      librarySkills,
    })
    const record = {
      projectRoot,
      enabledSkills: syncResult.synced,
      promptId,
      customPrompt,
      autoInject,
      gitExclude,
      syncTargets,
      rulesFiles,
      updatedAt: Date.now(),
    }

    this.store.update((cfg) => {
      cfg.projects[projectKey] = record
      return cfg
    })
    this.onSkillsChanged?.(projectRoot)

    return {
      ok: true,
      projectRoot,
      projectKey,
      project: record,
      syncResult,
    }
  }

  createSkill(input = {}) {
    const skill = this.library.saveSkill(input)
    return { ok: true, skill }
  }

  readSkill(slug) {
    const skill = this.library.readSkill(slug)
    return { ok: true, skill }
  }

  setFavorite(input = {}) {
    const slug = String(input.slug ?? '').trim()
    if (slug === '') throw new Error('Skill slug is required.')
    this.library.readSkill(slug)
    let isFavorite = false
    let favoriteSkills = []
    this.store.update((cfg) => {
      const current = Array.isArray(cfg.favoriteSkills) ? [...cfg.favoriteSkills] : []
      const exists = current.includes(slug)
      const want = typeof input.favorite === 'boolean' ? input.favorite : !exists
      const next = want
        ? (exists ? current : [...current, slug])
        : current.filter((s) => s !== slug)
      cfg.favoriteSkills = next
      isFavorite = want
      favoriteSkills = next
      return cfg
    })
    return { ok: true, slug, favorite: isFavorite, favoriteSkills }
  }

  deleteSkill(slug) {
    const res = this.library.deleteSkill(slug)
    this.store.update((cfg) => {
      if (Array.isArray(cfg.favoriteSkills)) {
        cfg.favoriteSkills = cfg.favoriteSkills.filter((s) => s !== res.deleted)
      }
      for (const preset of cfg.presets) {
        preset.skills = preset.skills.filter((s) => s !== res.deleted)
      }
      for (const proj of Object.values(cfg.projects)) {
        proj.enabledSkills = proj.enabledSkills.filter((s) => s !== res.deleted)
      }
      return cfg
    })
    return { ok: true, ...res }
  }

  async importFromGit(input = {}) {
    const result = await this.library.importFromGit(input)
    return { ok: true, ...result }
  }

  importFromLocal(input = {}) {
    const result = this.library.importFromDirectory(input.sourcePath, {
      skillFilter: input.skillFilter,
      group: input.group,
      overwrite: input.overwrite === true,
      sourceType: 'local',
      sourceUrl: String(input.sourcePath ?? '').trim(),
      note: input.note,
    })
    return { ok: true, ...result }
  }

  savePrompt(input = {}) {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    const text = typeof input.text === 'string' ? input.text : ''
    if (title === '') throw new Error('Prompt title is required.')
    if (text.trim() === '') throw new Error('Prompt text cannot be empty.')
    const id = typeof input.id === 'string' && input.id.trim() !== ''
      ? input.id.trim()
      : `custom-${toSlug(title)}-${Date.now().toString(36)}`
    let saved = null
    this.store.update((cfg) => {
      const idx = cfg.prompts.findIndex((p) => p.id === id)
      const nextItem = {
        id,
        title,
        ...(typeof input.titleEn === 'string' && input.titleEn.trim() !== ''
          ? { titleEn: input.titleEn.trim() }
          : idx >= 0 && cfg.prompts[idx].titleEn
            ? { titleEn: cfg.prompts[idx].titleEn }
            : {}),
        builtIn: idx >= 0 ? Boolean(cfg.prompts[idx].builtIn) : false,
        text,
      }
      if (idx >= 0) cfg.prompts[idx] = nextItem
      else cfg.prompts.push(nextItem)
      saved = nextItem
      return cfg
    })
    return { ok: true, prompt: saved }
  }

  deletePrompt(id) {
    const cleanId = String(id ?? '').trim()
    if (cleanId === '') throw new Error('Prompt id is required.')
    let deleted = false
    this.store.update((cfg) => {
      const before = cfg.prompts.length
      cfg.prompts = cfg.prompts.filter((p) => p.id !== cleanId)
      deleted = cfg.prompts.length < before
      for (const preset of cfg.presets) {
        if (preset.promptId === cleanId) preset.promptId = null
      }
      for (const proj of Object.values(cfg.projects)) {
        if (proj.promptId === cleanId) proj.promptId = null
      }
      return cfg
    })
    if (!deleted) throw new Error(`Prompt "${cleanId}" was not found.`)
    return { ok: true, deleted: cleanId }
  }

  savePreset(input = {}) {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (title === '') throw new Error('Preset title is required.')
    const skills = Array.isArray(input.skills)
      ? [...new Set(input.skills.map((s) => String(s).trim()).filter(Boolean))]
      : []
    const promptId = typeof input.promptId === 'string' && input.promptId.trim() !== ''
      ? input.promptId.trim()
      : null
    const id = typeof input.id === 'string' && input.id.trim() !== ''
      ? input.id.trim()
      : `preset-${toSlug(title)}-${Date.now().toString(36)}`
    let saved = null
    this.store.update((cfg) => {
      const idx = cfg.presets.findIndex((p) => p.id === id)
      const nextItem = {
        id,
        title,
        ...(typeof input.titleEn === 'string' && input.titleEn.trim() !== ''
          ? { titleEn: input.titleEn.trim() }
          : idx >= 0 && cfg.presets[idx].titleEn
            ? { titleEn: cfg.presets[idx].titleEn }
            : {}),
        builtIn: idx >= 0 ? Boolean(cfg.presets[idx].builtIn) : false,
        skills,
        promptId,
      }
      if (idx >= 0) cfg.presets[idx] = nextItem
      else cfg.presets.push(nextItem)
      saved = nextItem
      return cfg
    })
    return { ok: true, preset: saved }
  }

  deletePreset(id) {
    const cleanId = String(id ?? '').trim()
    if (cleanId === '') throw new Error('Preset id is required.')
    let deleted = false
    this.store.update((cfg) => {
      const before = cfg.presets.length
      cfg.presets = cfg.presets.filter((p) => p.id !== cleanId)
      deleted = cfg.presets.length < before
      return cfg
    })
    if (!deleted) throw new Error(`Preset "${cleanId}" was not found.`)
    return { ok: true, deleted: cleanId }
  }

  exportBundle() {
    return {
      ok: true,
      bundle: exportHubBundle(this),
    }
  }

  importBundle(bundle, options = {}) {
    return importHubBundle(this, bundle, options)
  }

  getInjectionForCwd(cwd) {
    if (typeof cwd !== 'string' || cwd.trim() === '') return null
    const projectRoot = findProjectRoot(cwd)
    if (projectRoot === '') return null
    const config = this.store.read()
    const project = config.projects[normalizeProjectKey(projectRoot)]
    if (!project || project.autoInject === false) return null

    const librarySkills = this.library.listSkills()
    const validSet = new Set(librarySkills.map((s) => s.slug))
    const activeSkills = project.enabledSkills.filter((s) => validSet.has(s))
    const promptText = this.resolveEffectivePromptText(project, config.prompts)
    return buildSessionContext({
      projectRoot,
      enabledSkills: activeSkills,
      librarySkills,
      promptText,
      syncTargets: project.syncTargets,
    })
  }
}
