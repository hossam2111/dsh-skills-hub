#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerHttpRoutes } from '../lib/http.js'
import { SkillsHubService } from '../lib/service.js'
import { renderStandaloneHtml } from '../lib/standalone-ui.js'

function parseCliArgs(argv) {
  const positionals = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) {
      positionals.push(arg)
      continue
    }
    const raw = arg.slice(2)
    if (raw.includes('=')) {
      const eq = raw.indexOf('=')
      flags[raw.slice(0, eq)] = raw.slice(eq + 1)
      continue
    }
    const next = argv[i + 1]
    if (
      raw === 'no-open' ||
      raw === 'no-git-exclude' ||
      raw === 'overwrite' ||
      raw === 'help' ||
      !next ||
      next.startsWith('--')
    ) {
      flags[raw] = true
    } else {
      flags[raw] = next
      i++
    }
  }
  return { command: positionals[0] || 'help', rest: positionals.slice(1), flags }
}

export function createStandaloneServer({ service, initialCwd = '', initialLang = 'ar' } = {}) {
  const hubService = service || new SkillsHubService()
  const routes = new Map()
  const webServer = {
    register(route) {
      routes.set(route.path, route.handler)
      return () => routes.delete(route.path)
    },
  }
  const disposeRoutes = registerHttpRoutes(webServer, hubService, {
    resolveSessionCwd: () => initialCwd,
    listWorkspaces: () => (initialCwd ? [{ id: 'cli', title: initialCwd, path: initialCwd }] : []),
  })

  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0]
    if (urlPath === '/' || urlPath === '/index.html') {
      const html = renderStandaloneHtml({
        initialCwd,
        initialLang,
        mode: 'http',
      })
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(html)
      return
    }
    const handler = routes.get(urlPath)
    if (handler) {
      handler(req, res)
      return
    }
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: false, error: 'Not found' }))
  })

  server.on('close', () => {
    disposeRoutes()
  })

  return server
}

function openBrowser(url) {
  if (!/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(url)) return
  try {
    if (process.platform === 'win32') {
      const child = spawn('cmd', ['/c', 'start', '', url], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      })
      child.unref()
    } else if (process.platform === 'darwin') {
      const child = spawn('open', [url], { detached: true, stdio: 'ignore' })
      child.unref()
    } else {
      const child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' })
      child.unref()
    }
  } catch {
    // non-fatal if headless
  }
}

function printHelp() {
  console.log([
    'dsh-skills-hub CLI & Standalone Local UI',
    '',
    'Usage:',
    '  skills-hub ui [--cwd <dir>] [--port <n>] [--lang ar|en] [--no-open]',
    '  skills-hub status [--cwd <dir>]',
    '  skills-hub list',
    '  skills-hub apply [--cwd <dir>] [--skills a,b] [--preset <id>] [--prompt <id>] [--targets agents,claude,github,cursor] [--rules AGENTS.md,CLAUDE.md] [--no-git-exclude]',
    '  skills-hub export [filePath]',
    '  skills-hub import <filePath> [--overwrite]',
    '  skills-hub help',
  ].join('\n'))
}

async function runCli() {
  const { command, rest, flags } = parseCliArgs(process.argv.slice(2))
  if (flags.help || command === 'help' || command === '--help' || command === '-h') {
    printHelp()
    return
  }

  const service = new SkillsHubService()
  const cwd = typeof flags.cwd === 'string' && flags.cwd.trim() !== ''
    ? resolve(flags.cwd)
    : process.cwd()

  if (command === 'ui') {
    const requestedPort = flags.port !== undefined ? Number(flags.port) : 4789
    const lang = String(flags.lang || 'ar').toLowerCase().startsWith('en') ? 'en' : 'ar'
    const server = createStandaloneServer({ service, initialCwd: cwd, initialLang: lang })

    const listenOn = (port) =>
      new Promise((resolveListen, rejectListen) => {
        server.once('error', rejectListen)
        server.listen(port, '127.0.0.1', () => {
          server.removeListener('error', rejectListen)
          resolveListen(server.address().port)
        })
      })

    let boundPort
    try {
      boundPort = await listenOn(Number.isFinite(requestedPort) && requestedPort >= 0 ? requestedPort : 4789)
    } catch (err) {
      if (err?.code === 'EADDRINUSE' && flags.port === undefined) {
        boundPort = await listenOn(0)
      } else {
        throw err
      }
    }

    const url = `http://127.0.0.1:${boundPort}`
    console.log(`Skills Hub UI running at ${url}`)
    console.log(`Library: ${service.library.libDir}`)
    console.log(`Project: ${cwd}`)
    if (!flags['no-open']) {
      openBrowser(url)
    }
    return
  }

  if (command === 'status') {
    const state = service.getState({ cwd })
    console.log(JSON.stringify({
      hubDir: state.hubDir,
      libraryDir: state.libraryDir,
      librarySkillsCount: state.librarySkills.length,
      projectRoot: state.projectRoot,
      project: state.project,
      diskState: state.diskState,
    }, null, 2))
    return
  }

  if (command === 'list') {
    const state = service.getState()
    console.log(`Library (${state.librarySkills.length} skills) at ${state.libraryDir}:`)
    for (const sk of state.librarySkills) {
      console.log(`  - ${sk.slug} [${sk.group}]${sk.note ? ` (${sk.note})` : ''}`)
    }
    console.log(`\nPresets (${state.presets.length}):`)
    for (const p of state.presets) {
      console.log(`  - ${p.id}: ${p.titleEn || p.title} (${p.skills.length} skills)`)
    }
    return
  }

  if (command === 'apply') {
    const cfg = service.store.read()
    let enabledSkills = typeof flags.skills === 'string'
      ? flags.skills.split(',').map((s) => s.trim()).filter(Boolean)
      : []
    let promptId = typeof flags.prompt === 'string' ? flags.prompt.trim() : undefined

    if (typeof flags.preset === 'string' && flags.preset.trim() !== '') {
      const preset = cfg.presets.find((p) => p.id === flags.preset.trim())
      if (!preset) {
        throw new Error(`Preset "${flags.preset}" was not found.`)
      }
      if (enabledSkills.length === 0) enabledSkills = [...preset.skills]
      if (promptId === undefined) promptId = preset.promptId ?? undefined
    }

    const syncTargets = typeof flags.targets === 'string'
      ? flags.targets.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined
    const rulesFiles = typeof flags.rules === 'string'
      ? flags.rules.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined

    const res = service.applyProject({
      projectRoot: cwd,
      enabledSkills,
      promptId: promptId ?? 'new-project',
      gitExclude: !flags['no-git-exclude'],
      syncTargets,
      rulesFiles,
    })
    console.log(JSON.stringify(res, null, 2))
    return
  }

  if (command === 'export') {
    const outPath = resolve(rest[0] || `skills-hub-bundle-${new Date().toISOString().slice(0, 10)}.json`)
    const { bundle } = service.exportBundle()
    writeFileSync(outPath, JSON.stringify(bundle, null, 2) + '\n', 'utf8')
    console.log(`Exported ${bundle.skills.length} skill(s), ${bundle.prompts.length} prompt(s), ${bundle.presets.length} preset(s) -> ${outPath}`)
    return
  }

  if (command === 'import') {
    const fileArg = rest[0]
    if (!fileArg) {
      throw new Error('Bundle file path is required: skills-hub import <filePath> [--overwrite]')
    }
    const filePath = resolve(fileArg)
    if (!existsSync(filePath)) {
      throw new Error(`Bundle file does not exist: ${filePath}`)
    }
    const bundle = JSON.parse(readFileSync(filePath, 'utf8'))
    const res = service.importBundle(bundle, { overwrite: Boolean(flags.overwrite) })
    console.log(JSON.stringify(res, null, 2))
    return
  }

  throw new Error(`Unknown command "${command}". Run "skills-hub help" for usage.`)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isMain) {
  runCli().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exitCode = 1
  })
}
