import { describeCatalogSkill } from './catalog.js'
import { execFile as execFileCb } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { promisify } from 'node:util'
import { buildSkillMarkdown, parseSkillMarkdown } from './frontmatter.js'
import { mirrorDirectorySafe, removePathSafe } from './fs-safe.js'
import { assertValidSlug, globalSkillRoots, isPathInside, isValidSlug, libraryDirOf, toSlug } from './paths.js'

const execFile = promisify(execFileCb)
const META_FILENAME = '.skills-hub-meta.json'

function readMeta(dir) {
  const metaPath = join(dir, META_FILENAME)
  if (!existsSync(metaPath)) return {}
  try {
    const parsed = JSON.parse(readFileSync(metaPath, 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeMeta(dir, meta) {
  writeFileSync(join(dir, META_FILENAME), JSON.stringify(meta, null, 2) + '\n', 'utf8')
}

export function parseGitUrl(rawInput) {
  const trimmed = String(rawInput ?? '').trim()
  if (trimmed === '' || trimmed.startsWith('-') || /\s/.test(trimmed)) {
    throw new Error('Invalid Git repository URL.')
  }
  // Support shorthand like "owner/repo"
  const shorthand = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(trimmed)
  if (shorthand) {
    const owner = shorthand[1]
    const repo = shorthand[2].replace(/\.git$/, '')
    return {
      repoUrl: `https://github.com/${owner}/${repo}.git`,
      branch: null,
      subpath: null,
      repoSlug: repo,
      githubRepo: { owner, repo },
    }
  }
  let url
  try {
    url = new URL(trimmed)
  } catch {
    throw new Error('Only https:// Git URLs or owner/repo shorthand are supported.')
  }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Only clean https:// Git URLs without embedded credentials are supported.')
  }
  const pathname = url.pathname.replace(/\/+$/, '')
  // GitHub tree/blob URL: https://github.com/owner/repo/(tree|blob)/branch/optional/subpath
  const treeOrBlobMatch = /^\/([^/]+)\/([^/]+)\/(tree|blob)\/([^/]+)(?:\/(.+))?$/.exec(pathname)
  if (url.hostname === 'github.com' && treeOrBlobMatch) {
    const [, owner, repo, kind, rawBranch, rawSubpath] = treeOrBlobMatch
    let branch
    let decodedSubpath = ''
    try {
      branch = decodeURIComponent(rawBranch)
      decodedSubpath = rawSubpath ? decodeURIComponent(rawSubpath) : ''
    } catch {
      throw new Error('Invalid Git repository URL.')
    }
    let cleanSubpath = decodedSubpath.replace(/^\/+|\/+$/g, '')
    if (kind === 'blob' && cleanSubpath !== '') {
      if (/^SKILL\.md$/i.test(cleanSubpath)) {
        cleanSubpath = ''
      } else if (/\/SKILL\.md$/i.test(cleanSubpath)) {
        cleanSubpath = cleanSubpath.slice(0, -'/SKILL.md'.length)
      } else {
        const lastSlash = cleanSubpath.lastIndexOf('/')
        cleanSubpath = lastSlash >= 0 ? cleanSubpath.slice(0, lastSlash) : ''
      }
    }
    if (cleanSubpath !== '') {
      const segments = cleanSubpath.split('/')
      if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
        throw new Error('Invalid Git repository URL.')
      }
    }
    const cleanRepo = repo.replace(/\.git$/, '')
    return {
      repoUrl: `https://github.com/${owner}/${cleanRepo}.git`,
      branch,
      subpath: cleanSubpath !== '' ? cleanSubpath : null,
      repoSlug: cleanRepo,
      githubRepo: { owner, repo: cleanRepo },
    }
  }
  const baseMatch = /^\/([^/]+)\/([^/]+?)(?:\.git)?$/.exec(pathname)
  const repoSlug = baseMatch ? baseMatch[2] : basename(pathname).replace(/\.git$/, '')
  return {
    repoUrl: `${url.origin}${pathname}`,
    branch: null,
    subpath: null,
    repoSlug,
    githubRepo: url.hostname === 'github.com' && baseMatch
      ? { owner: baseMatch[1], repo: baseMatch[2] }
      : null,
  }
}

function discoverSkillDirs(searchRoot, maxDepth = 4) {
  const found = []
  const queue = [{ dir: searchRoot, depth: 0 }]
  while (queue.length > 0) {
    const { dir, depth } = queue.shift()
    const skillMd = join(dir, 'SKILL.md')
    if (existsSync(skillMd) && statSync(skillMd).isFile()) {
      found.push(dir)
      continue
    }
    if (depth >= maxDepth) continue
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.DS_Store') continue
      queue.push({ dir: join(dir, entry.name), depth: depth + 1 })
    }
  }
  return found
}

function copyDirClean(srcDir, destDir) {
  mirrorDirectorySafe(srcDir, destDir, {
    skipNames: new Set(['.git', 'node_modules', META_FILENAME]),
  })
}

export class SkillLibrary {
  constructor(hubDir) {
    this.hubDir = hubDir
    this.libDir = libraryDirOf(hubDir)
  }

  ensureDir() {
    mkdirSync(this.libDir, { recursive: true })
  }

  listSkills() {
    this.ensureDir()
    const entries = readdirSync(this.libDir, { withFileTypes: true })
    const skills = []
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const slug = entry.name
      if (!isValidSlug(slug)) continue
      const dir = join(this.libDir, slug)
      const mdPath = join(dir, 'SKILL.md')
      if (!existsSync(mdPath)) continue
      try {
        const raw = readFileSync(mdPath, 'utf8')
        const parsed = parseSkillMarkdown(raw)
        const meta = readMeta(dir)
        const name = typeof parsed.frontmatter.name === 'string' && parsed.frontmatter.name.trim() !== ''
          ? parsed.frontmatter.name.trim()
          : slug
        const description = typeof parsed.frontmatter.description === 'string'
          ? parsed.frontmatter.description.trim()
          : ''
        const item = {
          slug,
          name,
          description,
          group: typeof meta.group === 'string' && meta.group.trim() !== '' ? meta.group.trim() : 'custom',
          source: typeof meta.source === 'string' ? meta.source : typeof meta.sourceType === 'string' ? meta.sourceType : 'local',
          sourceUrl: typeof meta.sourceUrl === 'string' ? meta.sourceUrl : '',
          sourceCommit: typeof meta.sourceCommit === 'string' && /^[a-f0-9]{40}$/i.test(meta.sourceCommit) ? meta.sourceCommit : '',
          sourcePath: typeof meta.sourcePath === 'string' ? meta.sourcePath : '',
          note: typeof meta.note === 'string' ? meta.note : '',
          license: typeof meta.license === 'string' ? meta.license : '',
          addedAt: typeof meta.addedAt === 'number' ? meta.addedAt : 0,
          disableModelInvocation: parsed.frontmatter['disable-model-invocation'] === true,
          userInvocable: parsed.frontmatter['user-invocable'] !== false,
        }
        skills.push({ ...item, ...describeCatalogSkill(item) })
      } catch {
        // skip unreadable skill directory
      }
    }
    skills.sort((a, b) => a.group.localeCompare(b.group) || a.slug.localeCompare(b.slug))
    return skills
  }

  readSkill(rawSlug) {
    const slug = assertValidSlug(rawSlug)
    const dir = join(this.libDir, slug)
    if (!isPathInside(dir, this.libDir) || !existsSync(dir)) {
      throw new Error(`Skill "${slug}" was not found in the library.`)
    }
    const mdPath = join(dir, 'SKILL.md')
    if (!existsSync(mdPath)) {
      throw new Error(`Skill "${slug}" is missing SKILL.md.`)
    }
    const rawMarkdown = readFileSync(mdPath, 'utf8')
    const parsed = parseSkillMarkdown(rawMarkdown)
    const meta = readMeta(dir)
    const files = readdirSync(dir).filter((f) => f !== META_FILENAME)
    return {
      slug,
      rawMarkdown,
      frontmatter: parsed.frontmatter,
      body: parsed.body,
      meta,
      files,
    }
  }

  saveSkill(input) {
    this.ensureDir()
    const rawMarkdown = typeof input.rawMarkdown === 'string' ? input.rawMarkdown : null
    let slug
    let description
    let body
    let finalMarkdown
    const group = typeof input.group === 'string' && input.group.trim() !== '' ? input.group.trim() : 'custom'
    const note = typeof input.note === 'string' ? input.note.trim() : ''

    if (rawMarkdown !== null && rawMarkdown.trim() !== '') {
      const parsed = parseSkillMarkdown(rawMarkdown)
      const fmName = typeof parsed.frontmatter.name === 'string' ? parsed.frontmatter.name.trim() : ''
      slug = assertValidSlug(
        typeof input.slug === 'string' && input.slug.trim() !== ''
          ? input.slug.trim()
          : toSlug(fmName),
      )
      description = typeof parsed.frontmatter.description === 'string'
        ? parsed.frontmatter.description.trim()
        : (typeof input.description === 'string' ? input.description.trim() : '')
      body = parsed.body
      if (!parsed.hasFrontmatter || fmName === '' || description === '') {
        if (description === '') {
          throw new Error('SKILL.md frontmatter must include a non-empty "description".')
        }
        finalMarkdown = buildSkillMarkdown({
          name: slug,
          description,
          body: parsed.hasFrontmatter ? parsed.body : rawMarkdown,
        })
      } else {
        finalMarkdown = rawMarkdown.replace(/\r\n/g, '\n').trimEnd() + '\n'
      }
    } else {
      slug = assertValidSlug(typeof input.slug === 'string' ? input.slug.trim() : '')
      description = typeof input.description === 'string' ? input.description.trim() : ''
      body = typeof input.body === 'string' ? input.body.trim() : ''
      if (description === '') throw new Error('Skill description is required.')
      if (body === '') throw new Error('Skill instructions body is required.')
      finalMarkdown = buildSkillMarkdown({
        name: slug,
        description,
        body,
        whenToUse: input.whenToUse,
        disableModelInvocation: input.disableModelInvocation === true,
        userInvocable: input.userInvocable !== false,
      })
    }

    const targetDir = join(this.libDir, slug)
    if (!isPathInside(targetDir, this.libDir)) {
      throw new Error('Invalid target directory for skill.')
    }
    const existed = existsSync(targetDir)
    if (existed && input.overwrite !== true) {
      throw new Error(`Skill "${slug}" already exists. Enable overwrite or pick another name.`)
    }
    mkdirSync(targetDir, { recursive: true })
    writeFileSync(join(targetDir, 'SKILL.md'), finalMarkdown, 'utf8')
    const prevMeta = readMeta(targetDir)
    writeMeta(targetDir, {
      ...prevMeta,
      group,
      note,
      source: prevMeta.source || prevMeta.sourceType || 'custom',
      sourceUrl: prevMeta.sourceUrl || '',
      addedAt: prevMeta.addedAt || Date.now(),
      updatedAt: Date.now(),
    })
    return this.readSkill(slug)
  }

  deleteSkill(rawSlug) {
    const slug = assertValidSlug(rawSlug)
    const dir = join(this.libDir, slug)
    if (!isPathInside(dir, this.libDir) || !existsSync(dir)) {
      throw new Error(`Skill "${slug}" was not found in the library.`)
    }
    removePathSafe(dir)
    return { deleted: slug }
  }

  importFromDirectory(sourceDir, options = {}) {
    this.ensureDir()
    const absSource = resolve(String(sourceDir ?? '').trim())
    if (!existsSync(absSource) || !statSync(absSource).isDirectory()) {
      throw new Error(`Directory does not exist: ${absSource}`)
    }
    const filterList = typeof options.skillFilter === 'string' && options.skillFilter.trim() !== ''
      ? new Set(options.skillFilter.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
      : null
    const defaultGroup = typeof options.group === 'string' && options.group.trim() !== ''
      ? options.group.trim()
      : 'imported'
    const overwrite = options.overwrite === true
    const sourceType = options.sourceType || 'local'
    const sourceUrl = options.sourceUrl || absSource
    const note = typeof options.note === 'string' ? options.note.trim() : ''

    const candidateDirs = discoverSkillDirs(absSource)
    if (candidateDirs.length === 0) {
      throw new Error(`No SKILL.md files found inside ${absSource}`)
    }

    const imported = []
    const skipped = []
    const errors = []

    for (const dir of candidateDirs) {
      const mdPath = join(dir, 'SKILL.md')
      let parsed
      try {
        parsed = parseSkillMarkdown(readFileSync(mdPath, 'utf8'))
      } catch (err) {
        errors.push(`${basename(dir)}: ${String(err.message || err)}`)
        continue
      }
      const fmName = typeof parsed.frontmatter.name === 'string' ? parsed.frontmatter.name.trim() : ''
      const folderName = basename(dir)
      const fallbackRaw = fmName !== ''
        ? fmName
        : (dir === absSource && options.fallbackSlug ? options.fallbackSlug : folderName)
      let slug
      try {
        slug = toSlug(fallbackRaw)
      } catch (err) {
        errors.push(`${folderName}: ${String(err.message || err)}`)
        continue
      }

      if (filterList !== null) {
        const matches = filterList.has(slug.toLowerCase()) ||
          filterList.has(folderName.toLowerCase()) ||
          (fmName !== '' && filterList.has(fmName.toLowerCase()))
        if (!matches) continue
      }

      const desc = typeof parsed.frontmatter.description === 'string' ? parsed.frontmatter.description.trim() : ''
      if (desc === '') {
        errors.push(`${slug}: SKILL.md is missing a "description" field in frontmatter.`)
        continue
      }

      const destDir = join(this.libDir, slug)
      if (!isPathInside(destDir, this.libDir)) {
        errors.push(`${slug}: invalid target path.`)
        continue
      }
      if (existsSync(destDir) && !overwrite) {
        skipped.push(slug)
        continue
      }

      copyDirClean(dir, destDir)
      // Ensure SKILL.md uses normalized slug if frontmatter name differed or had trailing CRLF
      writeMeta(destDir, {
        group: defaultGroup,
        source: sourceType,
        sourceUrl,
        ...(typeof options.sourceCommit === 'string' && /^[a-f0-9]{40}$/i.test(options.sourceCommit) ? { sourceCommit: options.sourceCommit } : {}),
        ...(sourceType === 'git' && options.sourceRepoRoot ? { sourcePath: relative(options.sourceRepoRoot, dir).replaceAll('\\', '/') || '.' } : {}),
        note,
        ...(typeof options.license === 'string' && options.license.trim() !== ''
          ? { license: options.license.trim() }
          : {}),
        addedAt: Date.now(),
        updatedAt: Date.now(),
      })
      imported.push(slug)
    }

    if (filterList !== null && imported.length === 0 && skipped.length === 0 && errors.length === 0) {
      throw new Error(`No skills matching "${options.skillFilter}" were found in ${absSource}.`)
    }

    return { imported, skipped, errors }
  }

  async importFromGitHubApi(parsed, options, cloneDir) {
    const { owner, repo } = parsed.githubRepo
    const headers = { 'User-Agent': 'dsh-skills-hub' }
    let branch = parsed.branch
    if (!branch) {
      const repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
        headers,
        signal: AbortSignal.timeout(15_000),
      })
      if (!repoRes.ok) {
        throw new Error(`GitHub repo lookup failed (${repoRes.status}) for ${owner}/${repo}.`)
      }
      const repoInfo = await repoRes.json()
      branch = typeof repoInfo?.default_branch === 'string' && repoInfo.default_branch !== ''
        ? repoInfo.default_branch
        : 'main'
    }

    // Resolve the branch once so listings and downloaded files come from one immutable revision.
    const commitRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits/${encodeURIComponent(branch)}`, { headers, signal: AbortSignal.timeout(15_000) })
    if (!commitRes.ok) throw new Error(`GitHub revision lookup failed (${commitRes.status}).`)
    const commitInfo = await commitRes.json()
    const sourceCommit = typeof commitInfo?.sha === 'string' && /^[a-f0-9]{40}$/i.test(commitInfo.sha) ? commitInfo.sha : ''
    if (!sourceCommit) throw new Error('GitHub did not return an immutable commit SHA.')
    const treeRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${sourceCommit}?recursive=1`,
      { headers, signal: AbortSignal.timeout(20_000) },
    )
    if (!treeRes.ok) {
      throw new Error(`GitHub tree lookup failed (${treeRes.status}) for ${owner}/${repo}@${branch}.`)
    }
    const treeJson = await treeRes.json()
    if (treeJson?.truncated) throw new Error('GitHub truncated the repository tree; use a targeted Git clone or a smaller source.')
    const blobs = Array.isArray(treeJson?.tree)
      ? treeJson.tree.filter((item) => item?.type === 'blob' && typeof item.path === 'string')
      : []

    const subPrefix = parsed.subpath ? parsed.subpath.replace(/^\/+|\/+$/g, '') : ''
    const skillDirs = []
    for (const item of blobs) {
      const p = item.path
      if (p !== 'SKILL.md' && !p.endsWith('/SKILL.md')) continue
      if (subPrefix !== '' && p !== `${subPrefix}/SKILL.md` && !p.startsWith(`${subPrefix}/`)) continue
      const rel = subPrefix === '' ? p : p.slice(subPrefix.length + 1)
      const relParts = rel.split('/')
      if (relParts.length - 1 > 4) continue
      const skillDir = p === 'SKILL.md' ? '' : p.slice(0, -'/SKILL.md'.length)
      skillDirs.push(skillDir)
    }
    if (skillDirs.length === 0) {
      throw new Error(`No SKILL.md files found in ${owner}/${repo}${subPrefix ? `/${subPrefix}` : ''}.`)
    }

    const filterTokens = typeof options.skillFilter === 'string' && options.skillFilter.trim() !== ''
      ? new Set(options.skillFilter.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
      : null
    let chosenDirs = skillDirs
    if (filterTokens !== null) {
      const byFolder = skillDirs.filter((d) => {
        const folder = (d === '' ? parsed.repoSlug : d.split('/').pop()).toLowerCase()
        return filterTokens.has(folder)
      })
      if (byFolder.length > 0) chosenDirs = byFolder
      else chosenDirs = skillDirs.slice(0, 30)
    }

    mkdirSync(cloneDir, { recursive: true })
    const rawBase = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${sourceCommit}`
    for (const dirPrefix of chosenDirs) {
      const matchingBlobs = blobs.filter((b) =>
        dirPrefix === '' ? !b.path.startsWith('.') : b.path.startsWith(`${dirPrefix}/`),
      )
      if (matchingBlobs.length > 2000) throw new Error('Skill has too many files for the GitHub API fallback; import a local clone instead.')
      for (const blob of matchingBlobs) {
        const encodedPath = blob.path.split('/').map((seg) => encodeURIComponent(seg)).join('/')
        const destFile = resolve(cloneDir, blob.path)
        if (!isPathInside(destFile, cloneDir)) continue
        const fileRes = await fetch(`${rawBase}/${encodedPath}`, {
          headers,
          signal: AbortSignal.timeout(15_000),
        })
        if (!fileRes.ok) {
          throw new Error(`Failed to fetch ${blob.path} (${fileRes.status}).`)
        }
        const buf = Buffer.from(await fileRes.arrayBuffer())
        mkdirSync(dirname(destFile), { recursive: true })
        writeFileSync(destFile, buf)
      }
    }
    return sourceCommit
  }

  async importFromGit(options = {}) {
    const parsed = parseGitUrl(options.url)
    const tmpBase = mkdtempSync(join(tmpdir(), 'dsh-skills-hub-'))
    const cloneDir = join(tmpBase, 'repo')
    try {
      const args = process.platform === 'win32'
        ? ['-c', 'core.longpaths=true', 'clone', '--depth', '1']
        : ['clone', '--depth', '1']
      if (parsed.branch) args.push('-b', parsed.branch)
      args.push('--', parsed.repoUrl, cloneDir)
      let sourceCommit = ''
      try {
        await execFile('git', args, { timeout: 25_000, windowsHide: true })
        const { stdout } = await execFile('git', ['-C', cloneDir, 'rev-parse', 'HEAD'], { timeout: 10_000, windowsHide: true })
        sourceCommit = String(stdout).trim()
      } catch (gitErr) {
        if (!parsed.githubRepo) throw gitErr
        rmSync(cloneDir, { recursive: true, force: true })
        sourceCommit = await this.importFromGitHubApi(parsed, options, cloneDir)
      }
      const scanRoot = parsed.subpath ? resolve(cloneDir, parsed.subpath) : cloneDir
      if (!existsSync(scanRoot) || (scanRoot !== cloneDir && !isPathInside(scanRoot, cloneDir))) {
        throw new Error(`Subpath "${parsed.subpath}" was not found inside repository.`)
      }
      const group = typeof options.group === 'string' && options.group.trim() !== ''
        ? options.group.trim()
        : toSlug(parsed.repoSlug)
      const leafSlug = parsed.subpath ? basename(parsed.subpath.replace(/\/+$/, '')) : parsed.repoSlug
      return this.importFromDirectory(scanRoot, {
        skillFilter: options.skillFilter,
        group,
        overwrite: options.overwrite === true,
        sourceType: 'git',
        sourceUrl: String(options.url ?? '').trim(),
        sourceCommit,
        sourceRepoRoot: cloneDir,
        note: typeof options.note === 'string' ? options.note : '',
        fallbackSlug: leafSlug,
      })
    } finally {
      rmSync(tmpBase, { recursive: true, force: true })
    }
  }

  scanGlobalSkills() {
    const inLib = new Set(this.listSkills().map((s) => s.slug))
    const found = []
    const seenSlugs = new Set()
    for (const root of globalSkillRoots()) {
      if (!existsSync(root.dir)) continue
      let entries
      try {
        entries = readdirSync(root.dir, { withFileTypes: true })
      } catch {
        continue
      }
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue
        const dir = join(root.dir, entry.name)
        const mdPath = join(dir, 'SKILL.md')
        if (!existsSync(mdPath)) continue
        let slug
        try {
          slug = toSlug(entry.name)
        } catch {
          continue
        }
        if (seenSlugs.has(slug)) continue
        seenSlugs.add(slug)
        let description = ''
        try {
          const parsed = parseSkillMarkdown(readFileSync(mdPath, 'utf8'))
          description = String(parsed.frontmatter.description ?? '').trim()
        } catch {
          description = ''
        }
        found.push({
          slug,
          description,
          sourceRoot: root.label,
          dir,
          alreadyInLibrary: inLib.has(slug),
        })
      }
    }
    return found.sort((a, b) => a.slug.localeCompare(b.slug))
  }
}
