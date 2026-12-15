const DEFAULT_TIMEOUT_MS = 15_000
const GIT_IMPORT_TIMEOUT_MS = 65_000
const MAX_BODY_BYTES = 512 * 1024
const BUNDLE_MAX_BODY_BYTES = 50 * 1024 * 1024

const answered = new WeakSet()

export function sendJson(res, status, body) {
  if (!res || answered.has(res)) return
  answered.add(res)
  try {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    res.end(JSON.stringify(body))
  } catch {
    // socket already closed
  }
}

export function queryParam(req, key) {
  const rawUrl = typeof req?.url === 'string' ? req.url : ''
  const idx = rawUrl.indexOf('?')
  if (idx === -1) return ''
  try {
    const params = new URLSearchParams(rawUrl.slice(idx + 1))
    return params.get(key) ?? ''
  } catch {
    return ''
  }
}

export function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve) => {
    const chunks = []
    let size = 0
    let tooLarge = false
    if (typeof req?.on !== 'function') {
      resolve({ value: {}, tooLarge: false, invalid: false })
      return
    }
    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk ?? ''))
      size += buf.length
      if (size > maxBytes) {
        tooLarge = true
        chunks.length = 0
        return
      }
      chunks.push(buf)
    })
    req.on('end', () => {
      if (tooLarge) {
        resolve({ value: {}, tooLarge: true, invalid: false })
        return
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim()
      if (raw === '') {
        resolve({ value: {}, tooLarge: false, invalid: false })
        return
      }
      try {
        const parsed = JSON.parse(raw)
        if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
          resolve({ value: parsed, tooLarge: false, invalid: false })
          return
        }
        resolve({ value: {}, tooLarge: false, invalid: true })
      } catch {
        resolve({ value: {}, tooLarge: false, invalid: true })
      }
    })
    req.on('error', () => {
      resolve({ value: {}, tooLarge: false, invalid: true })
    })
  })
}

function runRoute(res, fn, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const timer = setTimeout(() => {
    sendJson(res, 504, { ok: false, error: 'Request timed out' })
  }, timeoutMs)
  timer.unref?.()
  Promise.resolve()
    .then(fn)
    .catch((err) => {
      const message = err instanceof Error ? err.message : String(err)
      sendJson(res, 400, { ok: false, error: message })
    })
    .finally(() => clearTimeout(timer))
}

async function readPostBody(req, res, maxBytes = MAX_BODY_BYTES) {
  const method = typeof req?.method === 'string' ? req.method.toUpperCase() : 'GET'
  if (method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' })
    return null
  }
  const body = await readJsonBody(req, maxBytes)
  if (body.tooLarge) {
    sendJson(res, 413, { ok: false, error: 'Request payload too large' })
    return null
  }
  if (body.invalid) {
    sendJson(res, 400, { ok: false, error: 'Invalid JSON request body' })
    return null
  }
  return body.value
}

export function registerHttpRoutes(webServer, service, helpers = {}) {
  if (!webServer || typeof webServer.register !== 'function') return () => {}
  const disposers = []
  const reg = (path, handler) => {
    const dispose = webServer.register({ kind: 'exact', path, handler })
    if (typeof dispose === 'function') disposers.push(dispose)
  }

  reg('/plugins/skills-hub/state', (req, res) => {
    runRoute(res, async () => {
      const sessionId = queryParam(req, 'sessionId')
      const rawCwd = queryParam(req, 'cwd')
      const resolvedCwd = rawCwd || (typeof helpers.resolveSessionCwd === 'function' ? helpers.resolveSessionCwd(sessionId) : '')
      const workspaces = typeof helpers.listWorkspaces === 'function' ? helpers.listWorkspaces() : []
      const state = service.getState({ cwd: resolvedCwd, workspaces })
      sendJson(res, 200, state)
    })
  })

  reg('/plugins/skills-hub/skills/read', (req, res) => {
    runRoute(res, async () => {
      const slug = queryParam(req, 'slug')
      sendJson(res, 200, service.readSkill(slug))
    })
  })

  reg('/plugins/skills-hub/project/apply', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.applyProject(body))
    })
  })

  reg('/plugins/skills-hub/skills/create', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.createSkill(body))
    })
  })

  reg('/plugins/skills-hub/skills/import-git', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      const result = await service.importFromGit(body)
      sendJson(res, 200, result)
    }, GIT_IMPORT_TIMEOUT_MS)
  })

  reg('/plugins/skills-hub/skills/import-local', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.importFromLocal(body))
    })
  })

  reg('/plugins/skills-hub/skills/favorite', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.setFavorite(body))
    })
  })

  reg('/plugins/skills-hub/skills/delete', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.deleteSkill(body.slug))
    })
  })

  reg('/plugins/skills-hub/prompts/save', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.savePrompt(body))
    })
  })

  reg('/plugins/skills-hub/prompts/delete', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.deletePrompt(body.id))
    })
  })

  reg('/plugins/skills-hub/presets/save', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.savePreset(body))
    })
  })

  reg('/plugins/skills-hub/presets/delete', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res)
      if (!body) return
      sendJson(res, 200, service.deletePreset(body.id))
    })
  })

  reg('/plugins/skills-hub/bundle/export', (_req, res) => {
    runRoute(res, async () => {
      sendJson(res, 200, service.exportBundle())
    })
  })

  reg('/plugins/skills-hub/bundle/import', (req, res) => {
    runRoute(res, async () => {
      const body = await readPostBody(req, res, BUNDLE_MAX_BODY_BYTES)
      if (!body) return
      const payload = body.bundle && typeof body.bundle === 'object' ? body.bundle : body
      sendJson(res, 200, service.importBundle(payload, { overwrite: body.overwrite === true }))
    })
  })

  return () => {
    for (const dispose of disposers) {
      try {
        dispose()
      } catch {
        // ignore teardown errors
      }
    }
  }
}
