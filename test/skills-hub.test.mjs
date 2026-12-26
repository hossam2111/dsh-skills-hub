import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, watch, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import { buildSkillMarkdown, parseSkillMarkdown } from '../lib/frontmatter.js'
import { registerHttpRoutes } from '../lib/http.js'
import { parseGitUrl, SkillLibrary } from '../lib/library.js'
import { findProjectRoot, normalizeProjectKey } from '../lib/paths.js'
import { exportBundle, importBundle } from '../lib/portability.js'
import { applyPreStepInjection, CONTEXT_SOURCE_KIND } from '../lib/pre-step.js'
import { analyzeProject } from '../lib/recommender.js'
import {
  readProjectSkillState,
  RULES_BLOCK_END,
  RULES_BLOCK_START,
  syncManagedRulesFile,
  syncProjectSkills,
} from '../lib/project-sync.js'
import { SkillsHubService } from '../lib/service.js'
import { getCuratedDiscovery, validateDiscoveryCatalog } from '../lib/curated-sources.js'
import { renderStandaloneHtml } from '../lib/standalone-ui.js'
import { createDefaultConfig } from '../lib/store.js'
import { createStandaloneServer } from '../bin/skills-hub.mjs'
import { buildShareKit } from '../scripts/build-share-kit.mjs'

const PKG_DIR = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

function makeTempDir(prefix = 'dsh-skills-hub-test-') {
  return mkdtempSync(join(tmpdir(), prefix))
}

test('frontmatter parser and builder handle single-line, multiline scalars, and flags', () => {
  const raw = [
    '---',
    'name: custom-ui',
    'description: >-',
    '  Build crisp interfaces',
    '  without generic templates.',
    'disable-model-invocation: true',
    'user-invocable: yes',
    '---',
    '',
    '# Instructions',
    'Follow typography scale.',
  ].join('\n')

  const parsed = parseSkillMarkdown(raw)
  assert.equal(parsed.hasFrontmatter, true)
  assert.equal(parsed.frontmatter.name, 'custom-ui')
  assert.equal(parsed.frontmatter.description, 'Build crisp interfaces without generic templates.')
  assert.equal(parsed.frontmatter['disable-model-invocation'], true)
  assert.equal(parsed.frontmatter['user-invocable'], true)
  assert.match(parsed.body, /Follow typography scale\./)

  const built = buildSkillMarkdown({
    name: 'built-skill',
    description: 'Line one\nLine two',
    body: '## Step 1\nDo work.',
  })
  const roundTrip = parseSkillMarkdown(built)
  assert.equal(roundTrip.frontmatter.name, 'built-skill')
  assert.equal(roundTrip.frontmatter.description, 'Line one\nLine two')
  assert.equal(roundTrip.body.trim(), '## Step 1\nDo work.')
})

test('parseGitUrl accepts https and owner/repo shorthand and rejects unsafe schemes/flags', () => {
  assert.deepEqual(parseGitUrl('obra/superpowers'), {
    repoUrl: 'https://github.com/obra/superpowers.git',
    branch: null,
    subpath: null,
    repoSlug: 'superpowers',
    githubRepo: { owner: 'obra', repo: 'superpowers' },
  })
  assert.deepEqual(parseGitUrl('https://github.com/heydamir/unslop/tree/main/skills/unslop'), {
    repoUrl: 'https://github.com/heydamir/unslop.git',
    branch: 'main',
    subpath: 'skills/unslop',
    repoSlug: 'unslop',
    githubRepo: { owner: 'heydamir', repo: 'unslop' },
  })
  assert.deepEqual(parseGitUrl('https://github.com/vercel-labs/skills/blob/main/skills%2Ffind-skills%2FSKILL.md'), {
    repoUrl: 'https://github.com/vercel-labs/skills.git',
    branch: 'main',
    subpath: 'skills/find-skills',
    repoSlug: 'skills',
    githubRepo: { owner: 'vercel-labs', repo: 'skills' },
  })
  assert.equal(parseGitUrl('https://github.com/owner/repo/blob/main/SKILL.md').subpath, null)
  assert.equal(parseGitUrl('https://gitlab.com/team/my-skills.git').githubRepo, null)
  assert.throws(() => parseGitUrl('https://github.com/owner/repo/blob/main/..%2F..%2Fetc%2Fpasswd'))
  assert.throws(() => parseGitUrl('file:///etc/passwd'))
  assert.throws(() => parseGitUrl('http://github.com/a/b'))
  assert.throws(() => parseGitUrl('--upload-pack=evil'))
  assert.throws(() => parseGitUrl('https://user:pass@github.com/a/b.git'))
})

test('SkillLibrary CRUD, raw paste, local import, and slug safety', () => {
  const dir = makeTempDir()
  try {
    const lib = new SkillLibrary(dir)

    // Structured create
    const created = lib.saveSkill({
      slug: 'api-rules',
      description: 'API design conventions.',
      body: '# API Rules\nAlways return JSON errors.',
      group: 'backend',
      note: 'Internal',
    })
    assert.equal(created.slug, 'api-rules')
    assert.equal(created.meta.group, 'backend')

    // Duplicate without overwrite throws
    assert.throws(() =>
      lib.saveSkill({
        slug: 'api-rules',
        description: 'Duplicate',
        body: 'Duplicate body',
      }),
    )

    // Raw SKILL.md paste
    const rawSaved = lib.saveSkill({
      rawMarkdown: '---\nname: pasted-skill\ndescription: Pasted directly\n---\n\nDo great work.',
      group: 'custom',
    })
    assert.equal(rawSaved.slug, 'pasted-skill')

    // Invalid slug rejected
    assert.throws(() =>
      lib.saveSkill({ slug: '../escape', description: 'Bad', body: 'Bad' }),
    )
    assert.throws(() =>
      lib.saveSkill({ slug: 'Bad Space', description: 'Bad', body: 'Bad' }),
    )

    // Local directory import with skillFilter
    const srcRoot = join(dir, 'src-repo')
    mkdirSync(join(srcRoot, 'skills', 'alpha'), { recursive: true })
    mkdirSync(join(srcRoot, 'skills', 'beta'), { recursive: true })
    writeFileSync(
      join(srcRoot, 'skills', 'alpha', 'SKILL.md'),
      '---\nname: alpha\ndescription: Alpha skill\n---\nAlpha body',
    )
    writeFileSync(
      join(srcRoot, 'skills', 'beta', 'SKILL.md'),
      '---\nname: beta\ndescription: Beta skill\n---\nBeta body',
    )

    const imp = lib.importFromDirectory(srcRoot, {
      skillFilter: 'beta',
      group: 'imported',
    })
    assert.deepEqual(imp.imported, ['beta'])
    assert.ok(lib.listSkills().some((s) => s.slug === 'beta'))
    assert.ok(!lib.listSkills().some((s) => s.slug === 'alpha'))

    // Direct subpath import preserves frontmatter name over fallbackSlug
    const impSub = lib.importFromDirectory(join(srcRoot, 'skills', 'alpha'), {
      fallbackSlug: 'skills',
      group: 'imported',
    })
    assert.deepEqual(impSub.imported, ['alpha'])
    assert.ok(lib.listSkills().some((s) => s.slug === 'alpha'))

    // Direct subpath import preserves frontmatter name even when fallbackSlug differs
    const subImp = lib.importFromDirectory(join(srcRoot, 'skills', 'alpha'), {
      fallbackSlug: 'skills',
      group: 'imported',
      overwrite: true,
    })
    assert.deepEqual(subImp.imported, ['alpha'])

    // Delete
    lib.deleteSkill('api-rules')
    assert.ok(!lib.listSkills().some((s) => s.slug === 'api-rules'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('syncProjectSkills manages hub skills safely, preserves manual skills, and updates .git/info/exclude', () => {
  const dir = makeTempDir()
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'project')
    mkdirSync(join(projDir, '.git', 'info'), { recursive: true })
    mkdirSync(join(projDir, '.agents', 'skills', 'manual-skill'), { recursive: true })
    writeFileSync(
      join(projDir, '.agents', 'skills', 'manual-skill', 'SKILL.md'),
      '---\nname: manual-skill\ndescription: Hand-authored repo skill\n---\nKeep me!',
    )

    const lib = new SkillLibrary(hubDir)
    lib.saveSkill({ slug: 'skill-a', description: 'Skill A', body: 'Body A' })
    lib.saveSkill({ slug: 'skill-b', description: 'Skill B', body: 'Body B' })

    // Enable A and B
    const res1 = syncProjectSkills(projDir, ['skill-a', 'skill-b'], lib.libDir, { gitExclude: true })
    assert.deepEqual(res1.synced, ['skill-a', 'skill-b'])
    assert.equal(res1.gitExcluded, true)
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'skill-a', 'SKILL.md')))
    assert.ok(!existsSync(join(projDir, '.agents', 'skills', 'skill-a', '.skills-hub-meta.json')))
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'manual-skill', 'SKILL.md')))

    // Idempotent git exclude check
    const res2 = syncProjectSkills(projDir, ['skill-a'], lib.libDir, { gitExclude: true })
    assert.deepEqual(res2.synced, ['skill-a'])
    assert.deepEqual(res2.removed, ['skill-b'])
    assert.equal(res2.gitExcluded, false)
    assert.ok(!existsSync(join(projDir, '.agents', 'skills', 'skill-b')))
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'manual-skill', 'SKILL.md')))

    const excludeText = readFileSync(join(projDir, '.git', 'info', 'exclude'), 'utf8')
    assert.equal(excludeText.match(/\.agents\/skills\//g)?.length, 1)

    const state = readProjectSkillState(projDir)
    assert.deepEqual(state.managedSkills, ['skill-a'])
    assert.deepEqual(state.unmanagedSkills, ['manual-skill'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('sync preflight keeps unmanaged same-slug skill and makes no partial changes across targets', () => {
  const dir = makeTempDir()
  try {
    const project = join(dir, 'project')
    const manual = join(project, '.github', 'skills', 'same-name')
    mkdirSync(manual, { recursive: true })
    writeFileSync(join(manual, 'SKILL.md'), 'manual project skill')
    writeFileSync(join(manual, 'reference.md'), 'manual reference')
    const lib = new SkillLibrary(join(dir, 'hub'))
    lib.saveSkill({ slug: 'same-name', description: 'Library copy', body: 'Different body' })
    lib.saveSkill({ slug: 'existing-managed', description: 'Managed skill', body: 'Keep on failed apply' })
    syncProjectSkills(project, ['existing-managed'], lib.libDir, { syncTargets: ['agents'], gitExclude: false })

    assert.throws(() => syncProjectSkills(project, ['same-name'], lib.libDir, {
      syncTargets: ['agents', 'github'], gitExclude: false,
    }), /Skill sync conflict.*same-name/)
    assert.equal(readFileSync(join(manual, 'SKILL.md'), 'utf8'), 'manual project skill')
    assert.equal(readFileSync(join(manual, 'reference.md'), 'utf8'), 'manual reference')
    assert.ok(existsSync(join(project, '.agents', 'skills', 'existing-managed', 'SKILL.md')))
    assert.ok(!existsSync(join(project, '.agents', 'skills', 'same-name')))
    assert.deepEqual(readProjectSkillState(project).targets.github.unmanagedSkills, ['same-name'])

    syncProjectSkills(project, [], lib.libDir, { syncTargets: ['agents', 'github'], gitExclude: false })
    assert.ok(existsSync(join(manual, 'SKILL.md')))
    assert.ok(existsSync(join(manual, 'reference.md')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('catalog exposes curated taxonomy without changing stored user groups and preserves provenance', () => {
  const dir = makeTempDir()
  try {
    const hub = new SkillsHubService({ hubDir: join(dir, 'hub') })
    hub.createSkill({ slug: 'context-engineering', description: 'Context management', body: 'Example.', group: 'ui-design' })
    hub.createSkill({ slug: 'pdf', description: 'Document tasks', body: 'Example.', group: 'workflow' })
    hub.createSkill({ slug: 'custom-task', description: 'My own task', body: 'Example.', group: 'my-team' })
    const state = hub.getState()
    const bySlug = new Map(state.librarySkills.map((s) => [s.slug, s]))
    assert.equal(bySlug.get('context-engineering').group, 'ui-design')
    assert.equal(bySlug.get('context-engineering').catalogGroup, 'agent-workflow')
    assert.equal(bySlug.get('pdf').catalogGroup, 'productivity')
    assert.equal(bySlug.get('custom-task').catalogSubcategory, 'my-team')
    assert.ok(state.catalog.sources.some((s) => s.repo === 'anthropics/skills'))
    assert.ok(state.catalog.categories.business)
    hub.createSkill({ slug: 'context-engineering', description: 'My own category', body: 'Example.', group: 'my-team', overwrite: true })
    const reclassified = hub.getState().librarySkills.find((s) => s.slug === 'context-engineering')
    assert.equal(reclassified.group, 'my-team')
    assert.equal(reclassified.catalogGroup, 'custom')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('Muse discovery data is shared but never installs or promotes sources', () => {
  const dir = makeTempDir()
  try {
    const hub = new SkillsHubService({ hubDir: join(dir, 'hub') })
    const data = hub.getState()
    const curated = data.catalog.curated
    assert.equal(curated.sources.length, 10)
    assert.equal(curated.presets.length, 5)
    assert.equal(curated.sources.filter(x => x.status === 'candidate').length, 9)
    assert.equal(curated.sources.filter(x => x.status === 'reference').length, 1)
    assert.ok(curated.sources.every(x => x.canActivate === false && x.reviewGates.length === 6 && x.reviewGates.every(g => !g.done)))
    assert.ok(curated.presets.every(p => !data.presets.some(s => s.id === p.id)))
    assert.equal(data.librarySkills.length, 0)
    assert.deepEqual(validateDiscoveryCatalog(curated), [])
  } finally { rmSync(dir,{recursive:true,force:true}) }
})
test('Muse catalog rejects approved status, fake SHA, external schemes, repo mismatch and unknown plans', () => {
  const c = getCuratedDiscovery()
  c.sources[0].status = 'approved'
  c.sources[0].pinnedCommit = 'a'.repeat(40)
  c.sources[1].url = 'javascript:alert(1)'
  c.sources[2].url = 'https://github.com/other/repo'
  c.presets[0].sourceIds.push('missing')
  assert.equal(validateDiscoveryCatalog(c).length, 4)
})
test('findProjectRoot climbs to .git ancestor and normalizeProjectKey normalizes Windows drive case', () => {
  const dir = makeTempDir()
  try {
    const repo = join(dir, 'repo')
    const nested = join(repo, 'packages', 'app')
    mkdirSync(join(repo, '.git'), { recursive: true })
    mkdirSync(nested, { recursive: true })
    assert.equal(findProjectRoot(nested), repo)
    assert.equal(normalizeProjectKey(repo), normalizeProjectKey(repo + '/'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('applyPreStepInjection injects before human prompt, deduplicates by digest, respects rewind, and passes agy-link filter', () => {
  const dir = makeTempDir()
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'proj')
    // Explicit fixture root: the test runner may itself live inside a parent Git workspace.
    mkdirSync(join(projDir, '.git'), { recursive: true })
    const svc = new SkillsHubService({ hubDir })
    svc.createSkill({ slug: 'ui-clean', description: 'Clean UI rules', body: 'Use clean spacing.' })
    svc.applyProject({
      projectRoot: projDir,
      enabledSkills: ['ui-clean'],
      promptId: 'new-project',
      autoInject: true,
    })

    const humanMsg = { id: 'u1', role: 'user', content: [{ type: 'text', text: 'Build dashboard' }], source: { kind: 'user' } }

    // Empty decision.messages must NOT inject (prevents waking empty step 0)
    const emptyOut = applyPreStepInjection(svc, {
      agent: { session: { seq: 0, events: [] } },
      decision: { kind: 'enter', messages: [] },
      cwd: projDir,
    })
    assert.equal(emptyOut.messages.length, 0)

    // First turn injects context BEFORE human message
    const out1 = applyPreStepInjection(svc, {
      agent: { session: { seq: 0, events: [] } },
      decision: { kind: 'enter', messages: [humanMsg] },
      cwd: projDir,
    })
    assert.equal(out1.messages.length, 2)
    assert.equal(out1.messages[0].source.kind, CONTEXT_SOURCE_KIND)
    assert.equal(out1.messages[1].id, 'u1')
    assert.match(out1.messages[0].content[0].text, /<project_skills_and_rules>/)
    assert.match(out1.messages[0].content[0].text, /ui-clean/)

    const digest = out1.messages[0].source.digest

    // Subsequent step with active session event carrying same digest skips duplicate injection
    const out2 = applyPreStepInjection(svc, {
      agent: {
        session: {
          seq: 1,
          surface: {
            nodes: [0],
            activeHistory: { isActive: () => true },
          },
          eventAt: () => ({
            seq: 0,
            type: 'user/message',
            data: out1.messages[0],
          }),
        },
      },
      decision: { kind: 'enter', messages: [humanMsg] },
      cwd: projDir,
    })
    assert.equal(out2.messages.length, 1)

    // Rewound session event (activeHistory.isActive === false) re-injects cleanly
    const outRewound = applyPreStepInjection(svc, {
      agent: {
        session: {
          seq: 1,
          surface: {
            nodes: [],
            activeHistory: { isActive: () => false },
          },
          eventAt: () => ({
            seq: 0,
            type: 'user/message',
            data: out1.messages[0],
          }),
        },
      },
      decision: { kind: 'enter', messages: [humanMsg] },
      cwd: projDir,
    })
    assert.equal(outRewound.messages.length, 2)
    assert.equal(outRewound.messages[0].source.digest, digest)

    // Verify agy-link's isSyntheticHarnessMessage does NOT strip our context
    const agyPromptText = join('J:', 'gemini', 'agy-link-fix', 'src', 'provider', 'prompt-text.ts')
    if (existsSync(agyPromptText)) {
      const code = readFileSync(agyPromptText, 'utf8')
      assert.ok(!code.includes(CONTEXT_SOURCE_KIND))
      assert.ok(!out1.messages[0].content[0].text.startsWith('<system-reminder>'))
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('HTTP routes handle state, skill CRUD, project apply, prompts, presets, and invalid requests', async () => {
  const dir = makeTempDir()
  const routes = new Map()
  let server
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'proj')
    // Explicit fixture root: the test runner may itself live inside a parent Git workspace.
    mkdirSync(join(projDir, '.git'), { recursive: true })
    const svc = new SkillsHubService({ hubDir })
    const webServer = {
      register(route) {
        routes.set(route.path, route.handler)
        return () => routes.delete(route.path)
      },
    }
    const dispose = registerHttpRoutes(webServer, svc, {
      resolveSessionCwd: () => projDir,
      listWorkspaces: () => [{ id: 'w1', title: 'proj', path: projDir }],
    })

    server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0]
      const handler = routes.get(urlPath)
      if (!handler) {
        res.writeHead(404)
        res.end()
        return
      }
      handler(req, res)
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    const base = `http://127.0.0.1:${server.address().port}`

    const state1 = await (await fetch(`${base}/plugins/skills-hub/state?sessionId=s1`)).json()
    assert.equal(state1.ok, true)
    assert.equal(state1.projectRoot, projDir)

    const createRes = await (
      await fetch(`${base}/plugins/skills-hub/skills/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'http-skill', description: 'HTTP skill', body: 'Use HTTP carefully.' }),
      })
    ).json()
    assert.equal(createRes.ok, true)
    assert.equal(createRes.skill.slug, 'http-skill')

    const readRes = await (
      await fetch(`${base}/plugins/skills-hub/skills/read?slug=http-skill`)
    ).json()
    assert.equal(readRes.ok, true)
    assert.match(readRes.skill.rawMarkdown, /Use HTTP carefully\./)

    const applyRes = await (
      await fetch(`${base}/plugins/skills-hub/project/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectRoot: projDir, enabledSkills: ['http-skill'], promptId: 'new-project' }),
      })
    ).json()
    assert.equal(applyRes.ok, true)
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'http-skill', 'SKILL.md')))

    const promptSave = await (
      await fetch(`${base}/plugins/skills-hub/prompts/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'My Prompt', text: 'Always check edge cases.' }),
      })
    ).json()
    assert.equal(promptSave.ok, true)

    const presetSave = await (
      await fetch(`${base}/plugins/skills-hub/presets/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'My Pack', skills: ['http-skill'], promptId: promptSave.prompt.id }),
      })
    ).json()
    assert.equal(presetSave.ok, true)

    const delPrompt = await (
      await fetch(`${base}/plugins/skills-hub/prompts/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: promptSave.prompt.id }),
      })
    ).json()
    assert.equal(delPrompt.ok, true)

    const delPreset = await (
      await fetch(`${base}/plugins/skills-hub/presets/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: presetSave.preset.id }),
      })
    ).json()
    assert.equal(delPreset.ok, true)

    const delSkill = await (
      await fetch(`${base}/plugins/skills-hub/skills/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'http-skill' }),
      })
    ).json()
    assert.equal(delSkill.ok, true)

    const methodErr = await fetch(`${base}/plugins/skills-hub/project/apply`)
    assert.equal(methodErr.status, 405)

    const jsonErr = await fetch(`${base}/plugins/skills-hub/skills/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-valid-json',
    })
    assert.equal(jsonErr.status, 400)

    dispose()
    assert.equal(routes.size, 0)
  } finally {
    await new Promise((r) => (server ? server.close(r) : r()))
    rmSync(dir, { recursive: true, force: true })
  }
})

test('bundle manifest, locales, artwork, and client contract checks pass', () => {
  const pkg = JSON.parse(readFileSync(join(PKG_DIR, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'dsh-skills-hub')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.exports['.'] && pkg.exports['./client'] && pkg.exports['./icon'] && pkg.exports['./locale/*.json'])

  const en = JSON.parse(readFileSync(join(PKG_DIR, 'locale', 'en.json'), 'utf8'))
  const ar = JSON.parse(readFileSync(join(PKG_DIR, 'locale', 'ar.json'), 'utf8'))
  assert.ok(en.meta.title && en.meta.description && existsSync(join(PKG_DIR, en.meta.detail)))
  assert.ok(ar.meta.title && ar.meta.description && existsSync(join(PKG_DIR, ar.meta.detail)))

  const iconSvg = readFileSync(join(PKG_DIR, 'icon.svg'), 'utf8')
  assert.match(iconSvg, /viewBox="0 0 36 36"/)
  assert.ok(!/<script|<style|<text|<foreignObject/i.test(iconSvg))

  const previewSvg = readFileSync(join(PKG_DIR, 'docs', 'preview.svg'), 'utf8')
  assert.match(previewSvg, /viewBox="0 0 640 300"/)
  assert.ok(!/<script|<style|<text|<foreignObject/i.test(previewSvg))

  const clientJs = readFileSync(join(PKG_DIR, 'client.js'), 'utf8')
  assert.match(clientJs, /window\.__ModuleLoader__\.load/)
  assert.match(clientJs, /conversation\.session\.header\.actions/)
  assert.match(clientJs, /--dsw-alias-/)
  assert.match(clientJs, /security:\s*'Security & Pre-Launch'/)
  assert.match(clientJs, /inset-inline-start/)
  assert.match(clientJs, /translateX\(-14px\)/)
  assert.match(clientJs, /skhub-num/)
  assert.match(clientJs, /'bdi'/)
  assert.match(clientJs, /bundle\/export/)
  assert.ok(!clientJs.includes('dsh-client-ui-primitives'))
  assert.ok(!clientJs.includes('18 3.5L19.1'))

  // Verify client module registers slots cleanly with mock __ModuleLoader__
  let loadedDef = null
  const clientCtx = {
    window: {
      __ModuleLoader__: {
        load(def) {
          loadedDef = def
        },
      },
    },
  }
  vm.runInNewContext(clientJs, clientCtx)
  assert.equal(loadedDef?.id, 'dsh-skills-hub')
  const mod = loadedDef.factory((id) => {
    if (id === 'react') {
      return { createElement: () => null, useState: (v) => [v, () => {}], useEffect: () => {}, useRef: (v) => ({ current: v }) }
    }
    if (id === 'react-dom') return { createPortal: () => null }
    throw new Error(`Unexpected client require(${id})`)
  })
  assert.deepEqual([...mod.inject], ['slots', 'locale'])
  const registeredSlots = []
  mod.apply({
    locale: { register: () => () => {}, bind: () => () => '', getSnapshot: () => ({ active: 'en', revision: 0 }), subscribe: () => () => {} },
    effect: (fn) => { const clean = fn(); if (typeof clean === 'function') clean(); },
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta, comp) => registeredSlots.push({ meta, comp }),
    },
  })
  assert.deepEqual([...registeredSlots.map((s) => s.meta.name)], [
    'conversation.session.header.actions',
    'settings.section',
    'settings.section.icon',
  ])

  const defaults = createDefaultConfig()
  const reviewPrompt = defaults.prompts.find((p) => p.id === 'pre-launch-review')
  assert.ok(reviewPrompt && reviewPrompt.text.includes('gitleaks git --redact --no-banner'))
  const auditPreset = defaults.presets.find((p) => p.id === 'pre-launch-audit')
  assert.ok(auditPreset && auditPreset.skills.includes('pre-launch-review') && auditPreset.promptId === 'pre-launch-review')
})

test('multi-target sync and managed AGENTS.md / CLAUDE.md rules preserve user content safely', () => {
  const dir = makeTempDir()
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'project')
    mkdirSync(join(projDir, '.git', 'info'), { recursive: true })
    mkdirSync(join(projDir, '.github', 'skills', 'manual-gh'), { recursive: true })
    writeFileSync(
      join(projDir, '.github', 'skills', 'manual-gh', 'SKILL.md'),
      '---\nname: manual-gh\ndescription: Manual Copilot skill\n---\nKeep.',
    )
    writeFileSync(
      join(projDir, 'AGENTS.md'),
      '# Team Conventions\n\nKeep this top section.\n',
      'utf8',
    )

    const svc = new SkillsHubService({ hubDir })
    svc.createSkill({ slug: 'clean-ui', description: 'UI craft rules', body: 'Use 4px grid.' })

    const res1 = svc.applyProject({
      projectRoot: projDir,
      enabledSkills: ['clean-ui'],
      promptId: 'new-project',
      syncTargets: ['agents', 'claude', 'github', 'cursor'],
      rulesFiles: ['AGENTS.md', 'CLAUDE.md'],
      gitExclude: true,
    })

    assert.deepEqual(res1.syncResult.syncedTargets, ['agents', 'claude', 'github', 'cursor'])
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'clean-ui', 'SKILL.md')))
    assert.ok(existsSync(join(projDir, '.claude', 'skills', 'clean-ui', 'SKILL.md')))
    assert.ok(existsSync(join(projDir, '.github', 'skills', 'clean-ui', 'SKILL.md')))
    assert.ok(existsSync(join(projDir, '.cursor', 'skills', 'clean-ui', 'SKILL.md')))
    assert.ok(existsSync(join(projDir, '.github', 'skills', 'manual-gh', 'SKILL.md')))

    const agentsMd = readFileSync(join(projDir, 'AGENTS.md'), 'utf8')
    assert.match(agentsMd, /# Team Conventions/)
    assert.match(agentsMd, /Keep this top section\./)
    assert.ok(agentsMd.includes(RULES_BLOCK_START) && agentsMd.includes(RULES_BLOCK_END))
    assert.match(agentsMd, /clean-ui/)

    const claudeMd = readFileSync(join(projDir, 'CLAUDE.md'), 'utf8')
    assert.ok(claudeMd.includes(RULES_BLOCK_START))

    const excludeText = readFileSync(join(projDir, '.git', 'info', 'exclude'), 'utf8')
    assert.match(excludeText, /\.claude\/skills\//)
    assert.match(excludeText, /\.github\/skills\//)
    assert.match(excludeText, /\.cursor\/skills\//)

    // Append custom footer after managed block, then disable github/claude/cursor & CLAUDE.md
    writeFileSync(join(projDir, 'AGENTS.md'), agentsMd + '\n## Bottom Manual Note\nDo not erase.\n', 'utf8')

    svc.applyProject({
      projectRoot: projDir,
      enabledSkills: ['clean-ui'],
      promptId: 'ui-polish',
      syncTargets: ['agents'],
      rulesFiles: ['AGENTS.md'],
      gitExclude: true,
    })

    // Unchecked target directories should clean only hub-managed skills, keeping manual-gh untouched
    assert.ok(existsSync(join(projDir, '.agents', 'skills', 'clean-ui', 'SKILL.md')))
    assert.ok(!existsSync(join(projDir, '.claude', 'skills', 'clean-ui')))
    assert.ok(!existsSync(join(projDir, '.github', 'skills', 'clean-ui')))
    assert.ok(existsSync(join(projDir, '.github', 'skills', 'manual-gh', 'SKILL.md')))

    // CLAUDE.md only contained our block so disabling it removes the file cleanly
    assert.ok(!existsSync(join(projDir, 'CLAUDE.md')))

    // AGENTS.md updated only inside markers while preserving top and bottom user sections
    const updatedAgentsMd = readFileSync(join(projDir, 'AGENTS.md'), 'utf8')
    assert.match(updatedAgentsMd, /# Team Conventions/)
    assert.match(updatedAgentsMd, /## Bottom Manual Note/)
    assert.match(updatedAgentsMd, /Do not erase\./)
    assert.equal(updatedAgentsMd.match(/dsh-skills-hub:start/g)?.length, 1)

    // Removing managed block when AGENTS.md has manual content leaves manual content intact
    syncManagedRulesFile(projDir, 'AGENTS.md', null)
    const strippedAgentsMd = readFileSync(join(projDir, 'AGENTS.md'), 'utf8')
    assert.ok(!strippedAgentsMd.includes(RULES_BLOCK_START))
    assert.match(strippedAgentsMd, /# Team Conventions/)
    assert.match(strippedAgentsMd, /## Bottom Manual Note/)

    const disk = readProjectSkillState(projDir)
    assert.deepEqual(disk.targets.github.unmanagedSkills, ['manual-gh'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('portable bundle export and import preserve nested files, custom prompts/presets, and reject traversal', () => {
  const dir = makeTempDir()
  try {
    const srcHub = join(dir, 'src-hub')
    const dstHub = join(dir, 'dst-hub')
    const svc1 = new SkillsHubService({ hubDir: srcHub })
    svc1.createSkill({
      slug: 'rtl-craft',
      description: 'RTL Arabic styling',
      body: '# RTL\nUse logical properties.',
      group: 'ui-design',
      note: 'Tested',
    })
    const refDir = join(svc1.library.libDir, 'rtl-craft', 'references')
    mkdirSync(refDir, { recursive: true })
    writeFileSync(join(refDir, 'checklist.md'), '# Checklist\n- Use <bdi>\n', 'utf8')
    writeFileSync(join(refDir, 'sample.bin'), Buffer.from([0x00, 0x01, 0x02, 0xff]))

    const savedPrompt = svc1.savePrompt({ id: 'my-arabic-prompt', title: 'قواعدي', text: 'التزم بالعربية الواضحة.' })
    svc1.savePreset({ id: 'my-pack', title: 'حزمتي', skills: ['rtl-craft'], promptId: savedPrompt.prompt.id })

    const bundle = exportBundle(svc1)
    assert.equal(bundle.format, 'dsh-skills-hub-bundle')
    assert.equal(bundle.version, 1)
    const rtlEntry = bundle.skills.find((s) => s.slug === 'rtl-craft')
    assert.ok(rtlEntry)
    assert.ok(rtlEntry.files.some((f) => f.path === 'references/checklist.md' && f.encoding === 'utf8'))
    assert.ok(rtlEntry.files.some((f) => f.path === 'references/sample.bin' && f.encoding === 'base64'))

    const svc2 = new SkillsHubService({ hubDir: dstHub })
    const res1 = importBundle(svc2, bundle, { overwrite: false })
    assert.deepEqual(res1.skills.imported, ['rtl-craft'])
    assert.ok(res1.prompts.imported.includes('my-arabic-prompt'))
    assert.ok(res1.presets.imported.includes('my-pack'))
    assert.equal(
      readFileSync(join(svc2.library.libDir, 'rtl-craft', 'references', 'checklist.md'), 'utf8'),
      '# Checklist\n- Use <bdi>\n',
    )
    assert.deepEqual(
      readFileSync(join(svc2.library.libDir, 'rtl-craft', 'references', 'sample.bin')),
      Buffer.from([0x00, 0x01, 0x02, 0xff]),
    )

    // Second import with overwrite=false skips existing
    const res2 = importBundle(svc2, bundle, { overwrite: false })
    assert.deepEqual(res2.skills.skipped, ['rtl-craft'])

    // Overwrite=true replaces existing cleanly
    const res3 = importBundle(svc2, bundle, { overwrite: true })
    assert.deepEqual(res3.skills.imported, ['rtl-craft'])

    // Path traversal inside bundle entry is rejected safely
    const badBundle = {
      format: 'dsh-skills-hub-bundle',
      version: 1,
      skills: [
        {
          slug: 'evil-skill',
          files: [
            { path: 'SKILL.md', encoding: 'utf8', content: '---\nname: evil-skill\ndescription: x\n---\nhi' },
            { path: '../escaped.txt', encoding: 'utf8', content: 'pwn' },
          ],
        },
      ],
      prompts: [],
      presets: [],
    }
    const resBad = importBundle(svc2, badBundle, { overwrite: true })
    assert.equal(resBad.skills.imported.length, 0)
    assert.equal(resBad.skills.errors.length, 1)
    assert.ok(!existsSync(join(svc2.library.libDir, 'escaped.txt')))
    assert.ok(!existsSync(join(svc2.library.libDir, 'evil-skill')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('HTTP bundle endpoints and standalone server UI work offline cleanly', async () => {
  const dir = makeTempDir()
  let server
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'proj')
    mkdirSync(projDir, { recursive: true })
    const svc = new SkillsHubService({ hubDir })
    svc.createSkill({ slug: 'portable-skill', description: 'Portable', body: 'Works everywhere.' })

    server = createStandaloneServer({ service: svc, initialCwd: projDir, initialLang: 'ar' })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    const base = `http://127.0.0.1:${server.address().port}`

    const uiRes = await fetch(`${base}/`)
    assert.equal(uiRes.status, 200)
    const html = await uiRes.text()
    assert.match(html, /Content-Security-Policy/)
    assert.match(html, /Skills Hub/)
    assert.ok(!/https?:\/\/[^"']*cdn/i.test(html))
    const scriptMatch = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(html)
    assert.ok(scriptMatch, 'standalone UI should contain inline script with CSP nonce')
    assert.doesNotThrow(() => new vm.Script(scriptMatch[1], { filename: 'standalone-ui-http.js' }))

    const vsHtml = renderStandaloneHtml({ initialCwd: projDir, initialLang: 'en', mode: 'vscode', cspNonce: 'abc12345def' })
    assert.match(vsHtml, /script-src 'nonce-abc12345def'/)
    const vsScriptMatch = /<script nonce="abc12345def">([\s\S]*?)<\/script>/.exec(vsHtml)
    assert.ok(vsScriptMatch, 'vscode webview HTML should contain nonce script')
    assert.doesNotThrow(() => new vm.Script(vsScriptMatch[1], { filename: 'standalone-ui-vscode.js' }))

    const stateRes = await (await fetch(`${base}/plugins/skills-hub/state?cwd=${encodeURIComponent(projDir)}`)).json()
    assert.equal(stateRes.ok, true)
    assert.ok(Array.isArray(stateRes.availableTargets) && stateRes.availableTargets.includes('github'))
    assert.ok(Array.isArray(stateRes.availableRulesFiles) && stateRes.availableRulesFiles.includes('AGENTS.md'))

    const expRes = await (await fetch(`${base}/plugins/skills-hub/bundle/export`)).json()
    assert.equal(expRes.ok, true)
    assert.equal(expRes.bundle.format, 'dsh-skills-hub-bundle')
    assert.ok(expRes.bundle.skills.some((s) => s.slug === 'portable-skill'))

    const dstSvc = new SkillsHubService({ hubDir: join(dir, 'hub2') })
    const dstServer = createStandaloneServer({ service: dstSvc, initialCwd: projDir, initialLang: 'en' })
    await new Promise((r) => dstServer.listen(0, '127.0.0.1', r))
    try {
      const dstBase = `http://127.0.0.1:${dstServer.address().port}`
      const impRes = await (
        await fetch(`${dstBase}/plugins/skills-hub/bundle/import`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bundle: expRes.bundle, overwrite: true }),
        })
      ).json()
      assert.equal(impRes.ok, true)
      assert.deepEqual(impRes.skills.imported, ['portable-skill'])
    } finally {
      await new Promise((r) => dstServer.close(r))
    }
  } finally {
    await new Promise((r) => (server ? server.close(r) : r()))
    rmSync(dir, { recursive: true, force: true })
  }
})

function readZipEntryNames(zipPath) {
  const buf = readFileSync(zipPath)
  const eocdSig = 0x06054b50
  let eocdOffset = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === eocdSig) {
      eocdOffset = i
      break
    }
  }
  assert.ok(eocdOffset >= 0, 'ZIP EOCD header missing')
  const count = buf.readUInt16LE(eocdOffset + 8)
  let pos = buf.readUInt32LE(eocdOffset + 16)
  const names = []
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(pos), 0x02014b50)
    const nameLen = buf.readUInt16LE(pos + 28)
    const extraLen = buf.readUInt16LE(pos + 30)
    const commentLen = buf.readUInt16LE(pos + 32)
    names.push(buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8'))
    pos += 46 + nameLen + extraLen + commentLen
  }
  return names
}

test('buildShareKit packages ZadLoop plugins, VSIX, sanitized starter bundle, and strips agy dev scripts & local paths', () => {
  const dir = makeTempDir()
  try {
    const hubDir = join(dir, 'hub')
    const agyDir = join(dir, 'agy-link')
    const outDir = join(dir, 'release')
    const vsixDir = join(dir, 'dist')

    // Populate hub with a locally sourced skill containing a Windows path in sourceUrl
    const svc = new SkillsHubService({ hubDir })
    const localSkillSrc = join(dir, 'Users', 'Alice', 'my-local-skill')
    mkdirSync(localSkillSrc, { recursive: true })
    writeFileSync(
      join(localSkillSrc, 'SKILL.md'),
      '---\nname: local-craft\ndescription: Local UI craft skill\n---\nKeep it clean.\nBad example: file:/Users/me/Desktop/logo.png and C:\\Users\\data\\config.json\n',
      'utf8',
    )
    svc.importFromLocal({ sourcePath: localSkillSrc, group: 'ui-design' })

    // Create mock agy-link directory with runtime files + things that MUST be excluded
    mkdirSync(join(agyDir, 'dist'), { recursive: true })
    mkdirSync(join(agyDir, 'assets'), { recursive: true })
    mkdirSync(join(agyDir, 'locale'), { recursive: true })
    mkdirSync(join(agyDir, 'docs', 'archive'), { recursive: true })
    mkdirSync(join(agyDir, 'node_modules', 'qrcode'), { recursive: true })
    mkdirSync(join(agyDir, '.git'), { recursive: true })
    writeFileSync(
      join(agyDir, 'package.json'),
      JSON.stringify({
        name: 'dsh-agy-link',
        version: '0.6.47-local.2',
        type: 'module',
        main: './dist/index.js',
        dependencies: { qrcode: '^1.5.4' },
        devDependencies: { tsdown: '^0.22.14' },
        scripts: { build: 'tsdown', prepare: 'npm run build' },
        dsh: { bundle: { patch: './cordis.patch.yml' } },
      }, null, 2),
      'utf8',
    )
    writeFileSync(join(agyDir, 'dist', 'index.js'), 'export function apply() {}\n', 'utf8')
    writeFileSync(join(agyDir, 'assets', 'icon.svg'), '<svg viewBox="0 0 24 24"></svg>\n', 'utf8')
    writeFileSync(join(agyDir, 'locale', 'en.json'), '{}\n', 'utf8')
    writeFileSync(join(agyDir, 'docs', 'ARCHITECTURE.md'), '# Arch\n', 'utf8')
    writeFileSync(join(agyDir, 'docs', 'archive', 'secret-draft.md'), '# Skip\n', 'utf8')
    writeFileSync(join(agyDir, 'cordis.patch.yml'), '- insert: []\n', 'utf8')
    writeFileSync(join(agyDir, 'FIX-REPORT.md'), '# Skip me\n', 'utf8')
    writeFileSync(join(agyDir, 'node_modules', 'qrcode', 'index.js'), 'module.exports={}', 'utf8')
    writeFileSync(join(agyDir, '.git', 'HEAD'), 'ref: refs/heads/main\n', 'utf8')

    const res = buildShareKit({ outDir, vsixDir, agyDir, hubDir })
    assert.ok(existsSync(res.zipPath))
    assert.equal(res.hasAgy, true)
    assert.equal(res.skillsCount, 1)

    const vsixEntries = readZipEntryNames(join(vsixDir, 'skills-hub-latest.vsix'))
    assert.ok(vsixEntries.includes('extension/lib/catalog.js'), 'VSIX must include shared catalog metadata')
    assert.ok(vsixEntries.includes('extension/lib/curated-sources.js'), 'VSIX must include Muse discovery metadata')
    assert.ok(vsixEntries.includes('extension/lib/recommender.js'), 'VSIX must include extension/lib/recommender.js')
    assert.ok(vsixEntries.includes('extension/lib/standalone-ui.js'), 'VSIX must include extension/lib/standalone-ui.js')

    const entries = readZipEntryNames(res.zipPath)
    for (const expected of [
      'zadloop-skills-kit/Setup.bat',
      'zadloop-skills-kit/install.ps1',
      'zadloop-skills-kit/install.sh',
      'zadloop-skills-kit/README-AR.md',
      'zadloop-skills-kit/README.md',
      'zadloop-skills-kit/vscode/skills-hub.vsix',
      'zadloop-skills-kit/plugins/dsh-skills-hub/package.json',
      'zadloop-skills-kit/plugins/dsh-skills-hub/bin/skills-hub.mjs',
      'zadloop-skills-kit/plugins/dsh-agy-link/package.json',
      'zadloop-skills-kit/plugins/dsh-agy-link/dist/index.js',
      'zadloop-skills-kit/bundle/starter-skills.json',
    ]) {
      assert.ok(entries.includes(expected), `Expected ZIP entry missing: ${expected}`)
    }

    assert.ok(!entries.some((e) => e.includes('node_modules/')))
    assert.ok(!entries.some((e) => e.includes('.git/')))
    assert.ok(!entries.some((e) => e.includes('docs/archive/')))
    assert.ok(!entries.some((e) => e.includes('FIX-REPORT.md')))

    const stagedAgyPkg = JSON.parse(
      readFileSync(join(res.unpackedDir, 'plugins', 'dsh-agy-link', 'package.json'), 'utf8'),
    )
    assert.equal(stagedAgyPkg.dependencies?.qrcode, '^1.5.4')
    assert.equal(stagedAgyPkg.devDependencies, undefined)
    assert.equal(stagedAgyPkg.scripts, undefined)

    const stagedBundleRaw = readFileSync(join(res.unpackedDir, 'bundle', 'starter-skills.json'), 'utf8')
    const stagedBundle = JSON.parse(stagedBundleRaw)
    assert.equal('projects' in stagedBundle, false)
    const craftSkill = stagedBundle.skills.find((s) => s.slug === 'local-craft')
    assert.ok(craftSkill)
    assert.equal(craftSkill.meta.sourceUrl, '')
    assert.ok(!/Users[\\/]+Alice/i.test(stagedBundleRaw))

    // Real Windows user path embedded inside skill instructions must still be blocked
    svc.createSkill({
      slug: 'leaking-skill',
      description: 'Leaks local path',
      body: 'Read C:\\Users\\Alice\\secret.txt before proceeding.',
    })
    assert.throws(
      () => buildShareKit({ outDir, vsixDir, agyDir, hubDir }),
      /Privacy audit failed: bundle contains local Windows user path/,
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('syncProjectSkills mirrors in place safely under concurrent watcher reads without EPERM and cleans stale files', async () => {
  const dir = makeTempDir()
  let watcher = null
  let readerTimer = null
  try {
    const hubDir = join(dir, 'hub')
    const projDir = join(dir, 'proj')
    const skillsRoot = join(projDir, '.agents', 'skills')
    const preExistingSkillDir = join(skillsRoot, 'watched-skill')
    mkdirSync(join(preExistingSkillDir, 'references'), { recursive: true })
    writeFileSync(join(preExistingSkillDir, 'SKILL.md'), '---\nname: watched-skill\ndescription: Old\n---\nOld body')
    writeFileSync(join(preExistingSkillDir, 'references', 'stale.md'), 'remove me')
    // This fixture represents an earlier hub-managed copy, not an unmanaged skill.
    writeFileSync(join(skillsRoot, '.skills-hub-managed.json'), JSON.stringify({ managed: ['watched-skill'] }))

    const lib = new SkillLibrary(hubDir)
    lib.saveSkill({
      slug: 'watched-skill',
      description: 'Updated watcher-safe skill',
      body: 'Body v1',
    })

    // Simulate active ZadLoop dsh-skill-filesystem watcher + rapid stat/read contention
    const skillMdDest = join(preExistingSkillDir, 'SKILL.md')
    watcher = watch(skillsRoot, { recursive: true }, () => {
      try {
        if (existsSync(skillMdDest)) readFileSync(skillMdDest, 'utf8')
      } catch {
        // ignore concurrent read errors in simulated watcher
      }
    })
    readerTimer = setInterval(() => {
      try {
        if (existsSync(skillMdDest)) readFileSync(skillMdDest, 'utf8')
      } catch {
        // ignore transient read contention
      }
    }, 2)

    for (let i = 0; i < 5; i++) {
      lib.saveSkill({
        slug: 'watched-skill',
        description: `Updated v${i}`,
        body: `Body v${i}`,
        overwrite: true,
      })
      const res = syncProjectSkills(projDir, ['watched-skill'], lib.libDir, { gitExclude: false })
      assert.deepEqual(res.synced, ['watched-skill'])
      await new Promise((r) => setTimeout(r, 8))
    }

    assert.ok(existsSync(skillMdDest))
    assert.match(readFileSync(skillMdDest, 'utf8'), /Body v4/)
    assert.ok(!existsSync(join(preExistingSkillDir, 'references', 'stale.md')))

    // Identical re-sync should preserve existing file mtime without rewriting unchanged bytes
    const beforeMtime = statSync(skillMdDest).mtimeMs
    await new Promise((r) => setTimeout(r, 25))
    syncProjectSkills(projDir, ['watched-skill'], lib.libDir, { gitExclude: false })
    const afterMtime = statSync(skillMdDest).mtimeMs
    assert.equal(afterMtime, beforeMtime)
  } finally {
    if (readerTimer) clearInterval(readerTimer)
    if (watcher) watcher.close()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('analyzeProject detects Next.js, Marketing context, and empty folders safely', () => {
  const dir = makeTempDir()
  try {
    const librarySkills = [
      'nextjs-app-router-patterns', 'react-expert', 'frontend-design', 'typescript-pro',
      'tailwind-design-system', 'unslop', 'prisma-client-api', 'database-migration',
      'playwright-expert', 'webapp-testing', 'verification-before-completion',
      'product-marketing', 'brand', 'copywriting', 'marketing-plan', 'seo-audit', 'cro',
      'brainstorming', 'writing-plans',
    ].map((slug) => ({ slug }))
    const presets = createDefaultConfig().presets

    // 1. Next.js + Prisma + Playwright + TypeScript + Tailwind
    const webProj = join(dir, 'web-app')
    mkdirSync(join(webProj, 'prisma'), { recursive: true })
    writeFileSync(
      join(webProj, 'package.json'),
      JSON.stringify({
        dependencies: { next: '15.0.0', react: '19.0.0', '@prisma/client': '6.0.0' },
        devDependencies: { typescript: '5.7.0', tailwindcss: '4.0.0', '@playwright/test': '1.50.0' },
      }),
    )
    writeFileSync(join(webProj, 'prisma', 'schema.prisma'), 'datasource db { provider = "postgresql" }')

    const webRec = analyzeProject(webProj, librarySkills, presets)
    const stackIds = webRec.detectedStack.map((s) => s.id)
    assert.ok(stackIds.includes('nextjs'))
    assert.ok(stackIds.includes('prisma'))
    assert.ok(stackIds.includes('playwright'))
    assert.ok(stackIds.includes('typescript'))
    assert.ok(stackIds.includes('tailwind'))
    assert.ok(webRec.recommendedSkills.some((r) => r.slug === 'nextjs-app-router-patterns'))
    assert.ok(webRec.recommendedSkills.some((r) => r.slug === 'prisma-client-api'))
    assert.ok(webRec.recommendedSkills.some((r) => r.slug === 'playwright-expert'))
    assert.ok(webRec.recommendedPresets.some((p) => p.id === 'web-full'))

    // 2. Marketing & Brand project
    const mktProj = join(dir, 'mkt-app')
    mkdirSync(join(mktProj, '.agents'), { recursive: true })
    writeFileSync(join(mktProj, '.agents', 'product-marketing.md'), '# Product Marketing')
    const mktRec = analyzeProject(mktProj, librarySkills, presets)
    assert.ok(mktRec.detectedStack.some((s) => s.id === 'marketing'))
    assert.ok(mktRec.recommendedSkills.some((r) => r.slug === 'product-marketing'))
    assert.ok(mktRec.recommendedPresets.some((p) => p.id === 'brand-identity-studio'))

    // 3. Empty / non-existent folder returns safe fallback
    const emptyProj = join(dir, 'empty')
    mkdirSync(emptyProj, { recursive: true })
    const emptyRec = analyzeProject(emptyProj, librarySkills, presets)
    assert.deepEqual(emptyRec.detectedStack, [])
    assert.ok(emptyRec.recommendedPresets.length > 0)
    assert.ok(emptyRec.recommendedSkills.length > 0)
    assert.deepEqual(analyzeProject(join(dir, 'does-not-exist'), librarySkills, presets).detectedStack, [])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('SkillLibrary and bundle portability preserve license metadata without polluting notes', () => {
  const dir = makeTempDir()
  try {
    const srcRepo = join(dir, 'src-repo')
    const hub1 = join(dir, 'hub1')
    const hub2 = join(dir, 'hub2')
    mkdirSync(join(srcRepo, 'skills', 'licensed-skill'), { recursive: true })
    writeFileSync(
      join(srcRepo, 'skills', 'licensed-skill', 'SKILL.md'),
      '---\nname: licensed-skill\ndescription: Clean licensed skill\n---\nInstructions.',
    )

    const svc1 = new SkillsHubService({ hubDir: hub1 })
    svc1.library.importFromDirectory(srcRepo, {
      group: 'marketing',
      license: 'MIT',
      sourceType: 'git',
      sourceUrl: 'https://github.com/example/skills',
      sourceCommit: 'a'.repeat(40),
      sourceRepoRoot: srcRepo,
      note: '',
    })
    const listed1 = svc1.library.listSkills().find((s) => s.slug === 'licensed-skill')
    assert.equal(listed1.license, 'MIT')
    assert.equal(listed1.note, '')
    assert.equal(listed1.sourceCommit, 'a'.repeat(40))
    assert.equal(listed1.sourcePath, 'skills/licensed-skill')
    assert.equal(listed1.sourceLabel, 'example/skills')

    const { bundle } = svc1.exportBundle()
    const svc2 = new SkillsHubService({ hubDir: hub2 })
    svc2.importBundle(bundle, { overwrite: true })
    const listed2 = svc2.library.listSkills().find((s) => s.slug === 'licensed-skill')
    assert.equal(listed2.license, 'MIT')
    assert.equal(listed2.note, '')
    assert.equal(listed2.source, 'git')
    assert.equal(listed2.sourceCommit, 'a'.repeat(40))
    assert.equal(listed2.sourcePath, 'skills/licensed-skill')
    assert.equal(listed2.sourceLabel, 'example/skills')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('GitHub API import uses a single immutable revision and rejects truncated trees', async () => {
  const dir = makeTempDir()
  const oldFetch = globalThis.fetch
  const commit = 'b'.repeat(40)
  const calls = []
  let truncated = false
  try {
    globalThis.fetch = async (url) => {
      url = String(url); calls.push(url)
      if (url.includes('/commits/main')) return Response.json({ sha: commit })
      if (url.includes('/git/trees/' + commit)) return Response.json({ truncated, tree: [{ type: 'blob', path: 'skills/demo/SKILL.md' }, { type: 'blob', path: 'skills/demo/reference.md' }] })
      if (url.includes('/' + commit + '/skills/demo/SKILL.md')) return new Response('---\nname: demo\ndescription: Example skill\n---\nExample')
      if (url.includes('/' + commit + '/skills/demo/reference.md')) return new Response('reference')
      throw new Error('Unexpected fetch: ' + url)
    }
    const lib = new SkillLibrary(join(dir, 'hub'))
    const parsed = parseGitUrl('https://github.com/example/skills/tree/main/skills/demo')
    const clone = join(dir, 'clone')
    assert.equal(await lib.importFromGitHubApi(parsed, {}, clone), commit)
    assert.equal(readFileSync(join(clone, 'skills/demo/reference.md'), 'utf8'), 'reference')
    assert.equal(calls.filter((u) => u.includes('raw.githubusercontent.com')).length, 2)
    assert.ok(calls.filter((u) => u.includes('raw.githubusercontent.com')).every((u) => u.includes('/'+commit+'/')))
    truncated = true
    await assert.rejects(() => lib.importFromGitHubApi(parsed, {}, join(dir,'second')), /truncated/)
  } finally {
    globalThis.fetch = oldFetch
    rmSync(dir, { recursive: true, force: true })
  }
})

test('favoriteSkills persist, toggle via HTTP & service, transfer in bundles, and clean up on skill delete', async () => {
  const dir = makeTempDir()
  let server
  try {
    const hub1 = join(dir, 'hub1')
    const hub2 = join(dir, 'hub2')
    const svc = new SkillsHubService({ hubDir: hub1 })
    svc.createSkill({ slug: 'design-hillclimb', description: 'UI hillclimb council', body: 'Run hillclimb.', group: 'ui-design' })
    svc.createSkill({ slug: 'api-craft', description: 'API conventions', body: 'Keep REST clean.', group: 'backend' })

    // design-hillclimb is favorited by default when present
    const st1 = svc.getState({})
    assert.deepEqual(st1.favoriteSkills, ['design-hillclimb'])
    assert.equal(st1.librarySkills.find((s) => s.slug === 'design-hillclimb')?.favorite, true)
    assert.equal(st1.librarySkills.find((s) => s.slug === 'api-craft')?.favorite, false)

    // Toggle api-craft via HTTP endpoint
    const routes = new Map()
    const webServer = {
      register(entry) {
        routes.set(entry.path, entry.handler)
        return () => routes.delete(entry.path)
      },
    }
    const dispose = registerHttpRoutes(webServer, svc)
    server = http.createServer((req, res) => {
      const pathOnly = (req.url || '').split('?')[0]
      const h = routes.get(pathOnly)
      if (!h) { res.writeHead(404); res.end(); return }
      h(req, res)
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    const base = `http://127.0.0.1:${server.address().port}`

    const favRes = await (await fetch(`${base}/plugins/skills-hub/skills/favorite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: 'api-craft', favorite: true }),
    })).json()
    assert.equal(favRes.ok, true)
    assert.equal(favRes.favorite, true)
    assert.deepEqual(favRes.favoriteSkills, ['design-hillclimb', 'api-craft'])

    // Export & import bundle preserves favorites
    const { bundle } = svc.exportBundle()
    assert.deepEqual(bundle.favoriteSkills, ['design-hillclimb', 'api-craft'])
    const svc2 = new SkillsHubService({ hubDir: hub2 })
    svc2.importBundle(bundle, { overwrite: true })
    assert.deepEqual(svc2.getState({}).favoriteSkills, ['design-hillclimb', 'api-craft'])

    // Deleting a favorited skill removes it from favoriteSkills
    svc.deleteSkill('api-craft')
    assert.deepEqual(svc.getState({}).favoriteSkills, ['design-hillclimb'])

    // Client & standalone UI contracts include Favorites
    const clientJs = readFileSync(join(PKG_DIR, 'client.js'), 'utf8')
    assert.match(clientJs, /skills\/favorite/)
    assert.match(clientJs, /viewFavorites/)
    const vsHtml = renderStandaloneHtml({ initialCwd: '', initialLang: 'ar', mode: 'vscode', cspNonce: 'favtest1234' })
    const scriptMatch = /<script nonce="favtest1234">([\s\S]*?)<\/script>/.exec(vsHtml)
    assert.ok(scriptMatch)
    assert.doesNotThrow(() => new vm.Script(scriptMatch[1], { filename: 'standalone-fav.js' }))
    assert.match(scriptMatch[1], /setFavorite/)

    dispose()
  } finally {
    await new Promise((r) => (server ? server.close(r) : r()))
    rmSync(dir, { recursive: true, force: true })
  }
})


test('VS Code quick preset command reviews delta, cancels without writes and preserves custom prompt', async () => {
  const { createRequire, default: Module } = await import('node:module')
  const require = createRequire(import.meta.url)
  const dir = makeTempDir()
  const oldHub = process.env.SKILLS_HUB_DIR
  const oldDsh = process.env.DSH_HOME
  const oldLoad = Module._load
  const hubDir = join(dir, 'hub')
  const project = join(dir, 'project')
  const commands = new Map()
  let choice = true, confirm = false, detail = '', stale = false, reviewed = 0
  let svc
  const mock = {
    workspace: { workspaceFolders: [{name:'project', uri:{fsPath:project,toString:()=>project}}], onDidChangeWorkspaceFolders:()=>({}) },
    env: {language:'en'}, StatusBarAlignment:{Right:1},
    commands:{registerCommand:(id,fn)=>{commands.set(id,fn);return {}}},
    window: {
      createStatusBarItem:()=>({show(){}}),
      showQuickPick:async items=>choice?items.find(x=>x.preset.id==='test-preset'):undefined,
      showWarningMessage:async (msg,options,button)=> {
        if (!options?.modal) return
        reviewed++; detail=options.detail
        if(stale) svc.applyProject({projectRoot:project,enabledSkills:['old-skill'],customPrompt:'new during review',syncTargets:['agents','github'],rulesFiles:['AGENTS.md']})
        return confirm?button:undefined
      },
      showInformationMessage(){}, showErrorMessage(msg){throw Error(msg)}
    }
  }
  let ext
  try {
    process.env.SKILLS_HUB_DIR=hubDir; process.env.DSH_HOME=join(dir,'dsh')
    mkdirSync(join(project,'.git'),{recursive:true})
    mkdirSync(join(project,'.github','skills','manual'),{recursive:true})
    writeFileSync(join(project,'.github','skills','manual','SKILL.md'),'manual content')
    svc=new SkillsHubService({hubDir})
    for(const slug of ['old-skill','new-skill']) svc.createSkill({slug,description:slug,body:'test'})
    svc.savePreset({id:'test-preset',title:'Test preset',skills:['new-skill']})
    svc.applyProject({projectRoot:project,enabledSkills:['old-skill'],customPrompt:'keep my prompt',syncTargets:['agents','github'],rulesFiles:['AGENTS.md']})
    const configPath=join(hubDir,'config.json'), before=readFileSync(configPath,'utf8')
    Module._load=function(id,...args){return id==='vscode'?mock:oldLoad.call(this,id,...args)}
    ext=require('../vscode-extension/extension.js')
    Module._load=oldLoad
    ext.activate({subscriptions:[]})
    choice=false
    await commands.get('skillsHub.quickPreset')()
    assert.equal(reviewed,0)
    choice=true
    await commands.get('skillsHub.quickPreset')()
    assert.equal(reviewed,1)
    assert.match(detail,/\.agents\/skills: Add \[new-skill\] · Remove \[old-skill\]/)
    assert.match(detail,/\.github\/skills: Add \[new-skill\] · Remove \[old-skill\]/)
    assert.equal(readFileSync(configPath,'utf8'),before)
    assert.ok(existsSync(join(project,'.agents','skills','old-skill','SKILL.md')))
    assert.ok(!existsSync(join(project,'.agents','skills','new-skill')))
    confirm=true;stale=true
    await commands.get('skillsHub.quickPreset')()
    assert.equal(svc.getState({cwd:project}).project.customPrompt,'new during review')
    assert.ok(!existsSync(join(project,'.agents','skills','new-skill')))
    stale=false
    await commands.get('skillsHub.quickPreset')()
    assert.equal(svc.getState({cwd:project}).project.customPrompt,'new during review')
    assert.ok(existsSync(join(project,'.github','skills','new-skill','SKILL.md')))
    assert.ok(!existsSync(join(project,'.agents','skills','old-skill')))
    assert.equal(readFileSync(join(project,'.github','skills','manual','SKILL.md'),'utf8'),'manual content')
    svc.applyProject({projectRoot:project,enabledSkills:['new-skill']})
    assert.equal(svc.getState({cwd:project}).project.customPrompt,'new during review')
    svc.applyProject({projectRoot:project,enabledSkills:['new-skill'],customPrompt:''})
    assert.equal(svc.getState({cwd:project}).project.customPrompt,'')
  } finally {
    ext?.deactivate(); Module._load=oldLoad
    if(oldHub===undefined) delete process.env.SKILLS_HUB_DIR; else process.env.SKILLS_HUB_DIR=oldHub
    if(oldDsh===undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME=oldDsh
    rmSync(dir,{recursive:true,force:true})
  }
})

test('product dashboard reports saved projects and the standalone demo compiles', () => {
  const dir=makeTempDir()
  try {
    const project=join(dir,'project')
    mkdirSync(project)
    const service=new SkillsHubService({hubDir:join(dir,'hub')})
    service.createSkill({slug:'skill-one',description:'Sample',body:'test'})
    service.applyProject({projectRoot:project,enabledSkills:['skill-one'],syncTargets:['agents','github'],customPrompt:'sample rule'})
    const state=service.getState({cwd:project})
    assert.equal(state.savedProjects.length,1)
    assert.equal(state.savedProjects[0].skillCount,1)
    assert.deepEqual(state.savedProjects[0].syncTargets,['agents','github'])
    const html=renderStandaloneHtml({mode:'demo',demoData:state})
    assert.match(html,/id="panel-home"/)
    assert.match(html,/id="panel-sync"/)
    assert.match(html,/id="demo-notice"/)
    assert.doesNotThrow(()=>new vm.Script(html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1]))
  } finally {rmSync(dir,{recursive:true,force:true})}
})
