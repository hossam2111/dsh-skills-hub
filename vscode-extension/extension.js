const { randomBytes } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const vscode = require('vscode')

let corePromise = null
let activePanel = null
let statusBarItem = null

async function loadCore() {
  if (!corePromise) {
    corePromise = (async () => {
      const localLib = path.join(__dirname, 'lib', 'service.js')
      const libDir = fs.existsSync(localLib)
        ? path.join(__dirname, 'lib')
        : path.join(__dirname, '..', 'lib')
      const [{ SkillsHubService }, { renderStandaloneHtml }] = await Promise.all([
        import(pathToFileURL(path.join(libDir, 'service.js')).href),
        import(pathToFileURL(path.join(libDir, 'standalone-ui.js')).href),
      ])
      return {
        service: new SkillsHubService(),
        renderStandaloneHtml,
      }
    })()
  }
  return corePromise
}

function getWorkspaceCwd(folderUri) {
  if (folderUri && typeof folderUri.fsPath === 'string' && folderUri.fsPath !== '') {
    return folderUri.fsPath
  }
  const folders = vscode.workspace.workspaceFolders
  if (Array.isArray(folders) && folders.length > 0) {
    return folders[0].uri.fsPath
  }
  return ''
}

function listWorkspaceChoices() {
  const folders = vscode.workspace.workspaceFolders
  if (!Array.isArray(folders)) return []
  return folders.map((f) => ({
    id: f.uri.toString(),
    title: f.name,
    path: f.uri.fsPath,
  }))
}

async function refreshStatusBar() {
  if (!statusBarItem) return
  try {
    const { service } = await loadCore()
    const cwd = getWorkspaceCwd()
    const state = service.getState({ cwd, workspaces: listWorkspaceChoices() })
    const count = Array.isArray(state.project?.enabledSkills) ? state.project.enabledSkills.length : 0
    const targets = Array.isArray(state.project?.syncTargets) ? state.project.syncTargets.join(', ') : 'agents'
    statusBarItem.text = count > 0 ? `$(layers) Skills: ${count}` : '$(layers) Skills'
    statusBarItem.tooltip = state.projectRoot
      ? `Skills Hub (${state.projectRoot})\n${count} active skill(s) · Targets: ${targets}`
      : 'Open Skills Hub Manager'
  } catch {
    statusBarItem.text = '$(layers) Skills'
    statusBarItem.tooltip = 'Open Skills Hub Manager'
  }
}

async function openManager(folderUri) {
  const { service, renderStandaloneHtml } = await loadCore()
  const initialCwd = getWorkspaceCwd(folderUri)
  const initialLang = String(vscode.env.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'

  if (activePanel) {
    activePanel.reveal(vscode.ViewColumn.One)
    return
  }

  const panel = vscode.window.createWebviewPanel(
    'skillsHubManager',
    'Skills Hub',
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
    },
  )
  activePanel = panel

  const cspNonce = randomBytes(16).toString('hex')
  panel.webview.html = renderStandaloneHtml({
    initialCwd,
    initialLang,
    mode: 'vscode',
    cspNonce,
  })

  panel.onDidDispose(() => {
    if (activePanel === panel) activePanel = null
  })

  panel.webview.onDidReceiveMessage(async (msg) => {
    const id = msg && typeof msg.id === 'number' ? msg.id : null
    if (id === null) return
    const op = String(msg.op || '')
    const payload = msg.payload && typeof msg.payload === 'object' ? msg.payload : {}
    try {
      let data
      switch (op) {
        case 'state':
          data = service.getState({
            cwd: payload.cwd !== undefined ? payload.cwd : initialCwd,
            workspaces: listWorkspaceChoices(),
          })
          break
        case 'readSkill':
          data = service.readSkill(payload.slug)
          break
        case 'apply':
          data = service.applyProject(payload)
          void refreshStatusBar()
          break
        case 'createSkill':
          data = service.createSkill(payload)
          void refreshStatusBar()
          break
        case 'importGit':
          data = await service.importFromGit(payload)
          void refreshStatusBar()
          break
        case 'importLocal':
          data = service.importFromLocal(payload)
          void refreshStatusBar()
          break
        case 'setFavorite':
          data = service.setFavorite(payload)
          break
        case 'deleteSkill':
          data = service.deleteSkill(payload.slug)
          void refreshStatusBar()
          break
        case 'savePrompt':
          data = service.savePrompt(payload)
          break
        case 'deletePrompt':
          data = service.deletePrompt(payload.id)
          break
        case 'savePreset':
          data = service.savePreset(payload)
          break
        case 'deletePreset':
          data = service.deletePreset(payload.id)
          break
        case 'exportBundle':
          data = service.exportBundle()
          break
        case 'importBundle':
          data = service.importBundle(payload.bundle || payload, { overwrite: payload.overwrite === true })
          void refreshStatusBar()
          break
        case 'copyText':
          await vscode.env.clipboard.writeText(String(payload.text || ''))
          data = { ok: true }
          break
        case 'pickFolder': {
          const picked = await vscode.window.showOpenDialog({
            canSelectFolders: true,
            canSelectFiles: false,
            canSelectMany: false,
          })
          data = { folderPath: picked?.[0]?.fsPath || '' }
          break
        }
        case 'exportBundleFile': {
          const defaultUri = vscode.Uri.file(
            path.join(initialCwd || require('node:os').homedir(), `skills-hub-bundle-${new Date().toISOString().slice(0, 10)}.json`),
          )
          const targetUri = await vscode.window.showSaveDialog({
            defaultUri,
            filters: { JSON: ['json'] },
          })
          if (!targetUri) {
            data = { canceled: true }
            break
          }
          const { bundle } = service.exportBundle()
          fs.writeFileSync(targetUri.fsPath, JSON.stringify(bundle, null, 2) + '\n', 'utf8')
          data = { canceled: false, filePath: targetUri.fsPath }
          break
        }
        case 'importBundleFile': {
          const picked = await vscode.window.showOpenDialog({
            canSelectFiles: true,
            canSelectFolders: false,
            canSelectMany: false,
            filters: { JSON: ['json'] },
          })
          if (!picked?.[0]) {
            data = { canceled: true }
            break
          }
          const parsed = JSON.parse(fs.readFileSync(picked[0].fsPath, 'utf8'))
          data = service.importBundle(parsed, { overwrite: payload.overwrite === true })
          void refreshStatusBar()
          break
        }
        default:
          throw new Error(`Unsupported operation: ${op}`)
      }
      await panel.webview.postMessage({ id, ok: true, data })
    } catch (err) {
      await panel.webview.postMessage({
        id,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      })
    }
  })
}

async function applyQuickPreset() {
  const { service } = await loadCore()
  const cwd = getWorkspaceCwd()
  if (!cwd) {
    vscode.window.showWarningMessage('Skills Hub: Open a project folder first.')
    return
  }
  const state = service.getState({ cwd })
  const items = state.presets.map((p) => ({
    label: p.titleEn || p.title,
    description: `${p.skills.length} skill(s)`,
    detail: p.skills.join(', '),
    preset: p,
  }))
  const chosen = await vscode.window.showQuickPick(items, {
    placeHolder: `Choose a Starter Preset to apply to ${path.basename(cwd)}`,
  })
  if (!chosen) return
  // The command palette must not bypass review: show the exact per-target
  // delta, keep the custom prompt, and refuse to apply a stale confirmation.
  const makeReview = (snapshot) => {
    const preset = snapshot.presets.find(p => p.id === chosen.preset.id)
    if (!snapshot.project || !preset) return null
    const wanted = [...new Set(preset.skills)]
    const available = new Set(snapshot.librarySkills.map(s => s.slug))
    const missing = wanted.filter(s => !available.has(s))
    const project = snapshot.project
    const lines = []
    const conflicts = []
    for (const key of snapshot.availableTargets) {
      const disk = snapshot.diskState.targets[key]
      const active = project.syncTargets.includes(key)
      const selected = active ? wanted : []
      const add = selected.filter(s => !disk.dirSkills.includes(s))
      const remove = disk.managedSkills.filter(s => !selected.includes(s))
      const keep = selected.filter(s => disk.managedSkills.includes(s))
      const clash = selected.filter(s => disk.unmanagedSkills.includes(s))
      conflicts.push(...clash.map(s => '.' + key + '/skills/' + s))
      if (active || remove.length) lines.push(
        '.' + key + '/skills: Add [' + add.join(', ') + '] · Remove [' + remove.join(', ') + '] · Sync/keep [' + keep.join(', ') + ']',
      )
    }
    const payload = {
      projectRoot: snapshot.projectRoot, enabledSkills: wanted, promptId: preset.promptId,
      customPrompt: project.customPrompt, syncTargets: project.syncTargets, rulesFiles: project.rulesFiles,
      autoInject: project.autoInject, gitExclude: project.gitExclude,
    }
    return { payload, lines, missing, conflicts, signature: JSON.stringify({ payload, lines, missing, conflicts, activeRules: snapshot.diskState.activeRulesFiles }) }
  }
  const review = makeReview(service.getState({ cwd }))
  if (!review || review.missing.length || review.conflicts.length) {
    vscode.window.showWarningMessage('Skills Hub: Preset cannot be applied. Missing skills: ' + (review?.missing.join(', ') || 'none') +
      '. Conflicting manual skills: ' + (review?.conflicts.join(', ') || 'none') + '. Review in the Skills Hub manager.')
    return
  }
  const confirm = 'Apply reviewed changes'
  const answer = await vscode.window.showWarningMessage(
    'Skills Hub: Review preset changes for ' + review.payload.projectRoot,
    { modal: true, detail: review.lines.join('\n') + '\nRules: ' + (review.payload.rulesFiles.join(', ') || 'none') +
      '\nStarter prompt: ' + (review.payload.promptId || 'none') +
      '\nSaved custom prompt will be preserved. Manual skills are not modified.' },
    confirm,
  )
  if (answer !== confirm) return
  const latest = makeReview(service.getState({ cwd }))
  if (!latest || latest.signature !== review.signature) {
    vscode.window.showWarningMessage('Skills Hub: Project changed during review. Please review the preset again.')
    return
  }
  let res
  try {
    res = service.applyProject(latest.payload)
  } catch (error) {
    vscode.window.showErrorMessage('Skills Hub: ' + (error instanceof Error ? error.message : String(error)))
    return
  }
  await refreshStatusBar()
  vscode.window.showInformationMessage(
    `Skills Hub: Synced ${res.syncResult.synced.length} skill(s) to ${res.syncResult.syncedTargets.join(', ')}.`,
  )
}

async function exportBundleCommand() {
  const { service } = await loadCore()
  const cwd = getWorkspaceCwd()
  const targetUri = await vscode.window.showSaveDialog({
    defaultUri: vscode.Uri.file(
      path.join(cwd || require('node:os').homedir(), `skills-hub-bundle-${new Date().toISOString().slice(0, 10)}.json`),
    ),
    filters: { JSON: ['json'] },
  })
  if (!targetUri) return
  const { bundle } = service.exportBundle()
  fs.writeFileSync(targetUri.fsPath, JSON.stringify(bundle, null, 2) + '\n', 'utf8')
  vscode.window.showInformationMessage(`Skills Hub: Exported ${bundle.skills.length} skill(s).`)
}

async function importBundleCommand() {
  const { service } = await loadCore()
  const picked = await vscode.window.showOpenDialog({
    canSelectFiles: true,
    canSelectFolders: false,
    canSelectMany: false,
    filters: { JSON: ['json'] },
  })
  if (!picked?.[0]) return
  const mode = await vscode.window.showQuickPick(
    [
      { label: 'Skip existing items', overwrite: false },
      { label: 'Overwrite matching items', overwrite: true },
    ],
    { placeHolder: 'Choose conflict handling for existing skills/prompts' },
  )
  if (!mode) return
  const parsed = JSON.parse(fs.readFileSync(picked[0].fsPath, 'utf8'))
  const res = service.importBundle(parsed, { overwrite: mode.overwrite })
  await refreshStatusBar()
  vscode.window.showInformationMessage(
    `Skills Hub: Imported ${res.skills.imported.length} skill(s) (${res.skills.skipped.length} skipped).`,
  )
}

function activate(context) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100)
  statusBarItem.command = 'skillsHub.open'
  statusBarItem.text = '$(layers) Skills'
  statusBarItem.show()
  context.subscriptions.push(statusBarItem)

  context.subscriptions.push(
    vscode.commands.registerCommand('skillsHub.open', openManager),
    vscode.commands.registerCommand('skillsHub.quickPreset', applyQuickPreset),
    vscode.commands.registerCommand('skillsHub.exportBundle', exportBundleCommand),
    vscode.commands.registerCommand('skillsHub.importBundle', importBundleCommand),
    vscode.workspace.onDidChangeWorkspaceFolders(() => void refreshStatusBar()),
  )

  void refreshStatusBar()
}

function deactivate() {
  activePanel = null
}

module.exports = {
  activate,
  deactivate,
}
