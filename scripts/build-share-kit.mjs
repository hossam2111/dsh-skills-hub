import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { userInfo } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SkillsHubService } from '../lib/service.js'
import { buildVsix, buildZipBuffer } from './build-vsix.mjs'

const ROOT_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)))

const SENSITIVE_ENTRY_RE = /(?:^|\/)(?:\.git|node_modules|\.env(?:\..*)?|.*credentials.*|.*refresh_token.*)(?:$|\/)|oauth|\.(?:pem|key|p12|pfx)$/i
const LOCAL_URL_PATH_RE = /^(?:[A-Za-z]:[\\/]|\/|~|file:\/\/)/i

function collectDirFiles(baseDir, relDir, outEntries, targetPrefix, options = {}) {
  const fullDir = relDir ? join(baseDir, relDir) : baseDir
  if (!existsSync(fullDir)) return
  const skipDirNames = options.skipDirs || new Set(['.git', 'node_modules'])
  const skipRelPrefixes = options.skipRelPrefixes || []
  const skipBasenames = options.skipBasenames || new Set()
  const filterExt = options.filterExt || null

  for (const entry of readdirSync(fullDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue
    const relPath = relDir ? `${relDir}/${entry.name}` : entry.name
    const posixRel = relPath.replace(/\\/g, '/')

    if (entry.isDirectory()) {
      if (skipDirNames.has(entry.name)) continue
      if (skipRelPrefixes.some((p) => posixRel === p || posixRel.startsWith(`${p}/`))) continue
      collectDirFiles(baseDir, relPath, outEntries, targetPrefix, options)
      continue
    }

    if (!entry.isFile()) continue
    if (skipBasenames.has(entry.name)) continue
    if (entry.name.endsWith('.log')) continue
    if (filterExt && !filterExt.some((ext) => entry.name.endsWith(ext))) continue

    outEntries.push({
      name: `${targetPrefix}/${posixRel}`,
      data: readFileSync(join(baseDir, relPath)),
    })
  }
}

function sanitizeAgyPackageJson(rawPkg) {
  const allowedFields = [
    'name',
    'version',
    'description',
    'type',
    'license',
    'icon',
    'keywords',
    'main',
    'types',
    'bin',
    'exports',
    'dependencies',
    'peerDependencies',
    'peerDependenciesMeta',
    'dsh',
    'files',
    'engines',
    'repository',
    'bugs',
    'homepage',
  ]
  const clean = {}
  for (const key of allowedFields) {
    if (rawPkg[key] !== undefined) clean[key] = rawPkg[key]
  }
  return JSON.stringify(clean, null, 2) + '\n'
}

function sanitizeSkillsHubPackageJson(rawPkg) {
  const clean = structuredClone(rawPkg)
  clean.scripts = {
    ui: 'node ./bin/skills-hub.mjs ui',
  }
  clean.files = [
    'index.js',
    'client.js',
    'lib',
    'bin',
    'cordis.patch.yml',
    'locale/*.json',
    'docs',
    'icon.svg',
    'README.md',
  ]
  return JSON.stringify(clean, null, 2) + '\n'
}

function collectSkillsHubEntries(entries) {
  const prefix = 'plugins/dsh-skills-hub'
  const rootPkg = JSON.parse(readFileSync(join(ROOT_DIR, 'package.json'), 'utf8'))
  entries.push({ name: `${prefix}/package.json`, data: sanitizeSkillsHubPackageJson(rootPkg) })

  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md']) {
    const abs = join(ROOT_DIR, file)
    if (existsSync(abs)) {
      entries.push({ name: `${prefix}/${file}`, data: readFileSync(abs) })
    }
  }

  collectDirFiles(ROOT_DIR, 'lib', entries, prefix, { filterExt: ['.js'] })
  collectDirFiles(ROOT_DIR, 'bin', entries, prefix, { filterExt: ['.mjs', '.js'] })
  collectDirFiles(ROOT_DIR, 'locale', entries, prefix, { filterExt: ['.json'] })

  for (const docFile of ['docs/DETAIL.md', 'docs/DETAIL.ar.md', 'docs/preview.svg']) {
    const abs = join(ROOT_DIR, docFile)
    if (existsSync(abs)) {
      entries.push({ name: `${prefix}/${docFile}`, data: readFileSync(abs) })
    }
  }
}

function collectAgyLinkEntries(agyDir, entries) {
  const pkgPath = join(agyDir, 'package.json')
  const distIndex = join(agyDir, 'dist', 'index.js')
  if (!existsSync(pkgPath) || !existsSync(distIndex)) {
    throw new Error(`Invalid agy-link directory (missing package.json or dist/index.js): ${agyDir}`)
  }

  const prefix = 'plugins/dsh-agy-link'
  const rawPkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  entries.push({ name: `${prefix}/package.json`, data: sanitizeAgyPackageJson(rawPkg) })

  for (const file of ['cordis.patch.yml', 'README.md', 'LICENSE', 'CHANGELOG.md']) {
    const abs = join(agyDir, file)
    if (existsSync(abs)) {
      entries.push({ name: `${prefix}/${file}`, data: readFileSync(abs) })
    }
  }

  for (const sub of ['dist', 'assets', 'locale', 'docs']) {
    collectDirFiles(agyDir, sub, entries, prefix, {
      skipRelPrefixes: ['docs/archive'],
      skipBasenames: new Set(['FIX-REPORT.md', '.env', '.DS_Store']),
    })
  }

  return { name: rawPkg.name || 'dsh-agy-link', version: rawPkg.version || 'unknown' }
}

function buildSanitizedBundle(hubDir) {
  const service = new SkillsHubService({ hubDir })
  const { bundle } = service.exportBundle()
  const sanitized = {
    format: bundle.format,
    version: bundle.version,
    exportedAt: bundle.exportedAt,
    skills: (bundle.skills || []).map((skill) => {
      const meta = { ...(skill.meta || {}) }
      if (typeof meta.sourceUrl === 'string' && LOCAL_URL_PATH_RE.test(meta.sourceUrl.trim())) {
        meta.sourceUrl = ''
      }
      return {
        slug: skill.slug,
        meta,
        files: skill.files || [],
      }
    }),
    prompts: bundle.prompts || [],
    presets: bundle.presets || [],
  }
  if ('projects' in sanitized) delete sanitized.projects
  return sanitized
}

function renderSetupBat() {
  return [
    '@echo off',
    'cd /d "%~dp0"',
    'powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" -Interactive',
    'if errorlevel 1 (',
    '  echo.',
    '  echo Setup finished with warnings or errors.',
    '  pause',
    '  exit /b 1',
    ')',
    'echo.',
    'pause',
    '',
  ].join('\r\n')
}

function renderKitInstallPs1(hasAgy, hasBundle) {
  return `param(
  [ValidateSet('all', 'zadloop', 'editors', 'ui')]
  [string]$Mode = 'all',
  [switch]$Interactive,
  [switch]$NoSkills,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$KitDir = Split-Path -Parent $MyInvocation.MyCommand.Path

function Resolve-CmdOrPath {
  param([string[]]$CmdNames, [string[]]$FallbackPaths)
  foreach ($c in $CmdNames) {
    $found = Get-Command $c -ErrorAction SilentlyContinue
    if ($found) { return $found.Source }
  }
  foreach ($p in $FallbackPaths) {
    if ($p -and (Test-Path $p)) { return $p }
  }
  return $null
}

function Invoke-IdeInstall {
  param([string]$ExePath, [string]$IdeName, [string]$VsixPath)
  if ($DryRun) {
    Write-Host "  [DRY-RUN] $IdeName <- $VsixPath"
    return $true
  }
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & $ExePath --install-extension $VsixPath --force 2>&1 | Out-Host
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevPref
  }
  if ($code -ne 0) {
    Write-Warning "$IdeName install exited with code $code"
    return $false
  }
  Write-Host "  [OK] Installed in $IdeName"
  return $true
}

$DshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:APPDATA 'ZadLoop\\harness' }
$DshBin = Join-Path $env:LOCALAPPDATA 'Programs\\ZadLoop\\resources\\app.asar.unpacked\\runtime\\node_modules\\@deepseek-ai\\dsh\\lib\\bin.js'
$RuntimeNode = Join-Path $DshHome 'dsh-runtimes\\dsh-primary-runtime\\dependencies\\node\\bin\\node.exe'
$NodeExe = Resolve-CmdOrPath -CmdNames @('node') -FallbackPaths @($RuntimeNode)

$ZadLoopDetected = (Test-Path $DshBin) -and (Test-Path $DshHome)
$VsCodeExe = Resolve-CmdOrPath -CmdNames @('code') -FallbackPaths @(
  (Join-Path $env:LOCALAPPDATA 'Programs\\Microsoft VS Code\\bin\\code.cmd')
)
$AgyIdeExe = Resolve-CmdOrPath -CmdNames @('antigravity-ide') -FallbackPaths @(
  (Join-Path $env:LOCALAPPDATA 'Programs\\Antigravity IDE\\bin\\antigravity-ide.cmd')
)
$CursorExe = Resolve-CmdOrPath -CmdNames @('cursor') -FallbackPaths @(
  (Join-Path $env:LOCALAPPDATA 'Programs\\cursor\\resources\\app\\bin\\cursor.cmd')
)

$VsixPath = Join-Path $KitDir 'vscode\\skills-hub.vsix'
$BundlePath = Join-Path $KitDir 'bundle\\starter-skills.json'
$HubSrc = Join-Path $KitDir 'plugins\\dsh-skills-hub'
$AgySrc = Join-Path $KitDir 'plugins\\dsh-agy-link'
$PermanentRoot = if ($ZadLoopDetected) { Join-Path $DshHome 'local-plugins' } else { Join-Path $env:USERPROFILE '.skills-hub-kit\\plugins' }

Write-Host ''
Write-Host '=== ZadLoop & Editors Skills Kit ==='
Write-Host ("  Node.js         : " + $(if ($NodeExe) { $NodeExe } else { 'not found' }))
Write-Host ("  ZadLoop         : " + $(if ($ZadLoopDetected) { 'detected' } else { 'not found' }))
Write-Host ("  VS Code         : " + $(if ($VsCodeExe) { 'detected' } else { 'not found' }))
Write-Host ("  Antigravity IDE : " + $(if ($AgyIdeExe) { 'detected' } else { 'not found' }))
Write-Host ("  Cursor          : " + $(if ($CursorExe) { 'detected' } else { 'not found' }))
Write-Host ("  Bundle          : " + $(if ((Test-Path $BundlePath) -and (-not $NoSkills)) { 'included' } else { 'skipped' }))
Write-Host ''

if ($Interactive -and (-not $DryRun)) {
  Write-Host 'Choose installation mode:'
  Write-Host '  [1] Install Everything Detected (ZadLoop + VS Code / Antigravity / Cursor + Skills) [Recommended]'
  Write-Host '  [2] ZadLoop Only (Skills Hub + Antigravity Link + Skills)'
  Write-Host '  [3] Editors Only (VS Code / Antigravity IDE / Cursor + Skills)'
  Write-Host '  [4] Open Standalone Skills Hub Web UI now (no install needed)'
  Write-Host '  [0] Exit'
  $choice = Read-Host 'Select [1-4, default=1]'
  switch ($choice.Trim()) {
    ''  { $Mode = 'all' }
    '1' { $Mode = 'all' }
    '2' { $Mode = 'zadloop' }
    '3' { $Mode = 'editors' }
    '4' { $Mode = 'ui' }
    '0' { exit 0 }
    default { throw "Invalid choice: $choice" }
  }
}

if ($Mode -eq 'ui') {
  if (-not $NodeExe) { throw 'Node.js (>= 24) is required for Standalone Web UI.' }
  $cliPath = Join-Path $HubSrc 'bin\\skills-hub.mjs'
  if ($DryRun) {
    Write-Host "[DRY-RUN] Would launch: $NodeExe $cliPath ui"
    exit 0
  }
  & $NodeExe $cliPath ui
  exit $LASTEXITCODE
}

$warnings = @()

if ($Mode -eq 'all' -or $Mode -eq 'zadloop') {
  if ($ZadLoopDetected -and $NodeExe) {
    Write-Host '[ZadLoop] Installing plugins into permanent profile directory...'
    $PermHub = Join-Path $PermanentRoot 'dsh-skills-hub'
    $PermAgy = Join-Path $PermanentRoot 'dsh-agy-link'
    if ($DryRun) {
      Write-Host "  [DRY-RUN] Copy $HubSrc -> $PermHub and run: dsh plugin --profile web add $PermHub"
      if (${hasAgy ? '$true' : '$false'} -and (Test-Path $AgySrc)) {
        Write-Host "  [DRY-RUN] Copy $AgySrc -> $PermAgy and run: dsh plugin --profile web add $PermAgy"
      }
    } else {
      New-Item -ItemType Directory -Force -Path $PermanentRoot | Out-Null
      if (Test-Path $PermHub) { Remove-Item -Recurse -Force $PermHub }
      Copy-Item -Recurse -Force $HubSrc $PermHub

      $pluginsToAdd = @($PermHub)
      if (Test-Path $AgySrc) {
        if (Test-Path $PermAgy) { Remove-Item -Recurse -Force $PermAgy }
        Copy-Item -Recurse -Force $AgySrc $PermAgy
        $pluginsToAdd += $PermAgy
      }

      $tempShim = $null
      $oldPath = $env:PATH
      try {
        if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
          $bundledPnpm = Join-Path $DshHome 'dsh-runtimes\\dsh-primary-runtime\\dependencies\\pnpm\\bin\\pnpm.cjs'
          if (Test-Path $bundledPnpm) {
            $tempShim = Join-Path $env:TEMP ('skhub-kit-pnpm-' + $PID)
            New-Item -ItemType Directory -Force -Path $tempShim | Out-Null
            Set-Content -Path (Join-Path $tempShim 'pnpm.cmd') -Value "@echo off\`r\`n\`"$NodeExe\`" \`"$bundledPnpm\`" %*" -Encoding ASCII
            $env:PATH = "$tempShim;$env:PATH"
          }
        }
        $env:DSH_HOME = $DshHome
        foreach ($pkgDir in $pluginsToAdd) {
          Write-Host "  -> dsh plugin --profile web add $pkgDir"
          & $NodeExe $DshBin plugin --profile web add $pkgDir
          if ($LASTEXITCODE -ne 0) {
            $warnings += "ZadLoop plugin add failed for $pkgDir (if dsh-agy-link needs qrcode, check internet connection)."
          }
        }
      } finally {
        $env:PATH = $oldPath
        if ($tempShim -and (Test-Path $tempShim)) { Remove-Item -Recurse -Force $tempShim -ErrorAction SilentlyContinue }
      }
    }
  } else {
    Write-Host '[ZadLoop] ZadLoop runtime not found — skipping ZadLoop install.'
  }
}

if ($Mode -eq 'all' -or $Mode -eq 'editors') {
  Write-Host '[Editors] Installing Skills Hub .vsix extension...'
  $anyEditor = $false
  if ($VsCodeExe) {
    $anyEditor = $true
    if (-not (Invoke-IdeInstall -ExePath $VsCodeExe -IdeName 'VS Code' -VsixPath $VsixPath)) { $warnings += 'VS Code VSIX install failed.' }
  }
  if ($AgyIdeExe) {
    $anyEditor = $true
    if (-not (Invoke-IdeInstall -ExePath $AgyIdeExe -IdeName 'Antigravity IDE' -VsixPath $VsixPath)) { $warnings += 'Antigravity IDE VSIX install failed.' }
  }
  if ($CursorExe) {
    $anyEditor = $true
    if (-not (Invoke-IdeInstall -ExePath $CursorExe -IdeName 'Cursor' -VsixPath $VsixPath)) { $warnings += 'Cursor VSIX install failed.' }
  }
  if (-not $anyEditor) {
    Write-Host "  No supported editor CLI detected on PATH. Manual install: code --install-extension \`"$VsixPath\`" --force"
  }
}

if ((-not $NoSkills) -and (${hasBundle ? '$true' : '$false'}) -and (Test-Path $BundlePath)) {
  if ($NodeExe) {
    $PermCli = Join-Path (Join-Path $PermanentRoot 'dsh-skills-hub') 'bin\\skills-hub.mjs'
    $CliToUse = if (Test-Path $PermCli) { $PermCli } else { Join-Path $HubSrc 'bin\\skills-hub.mjs' }
    if ($DryRun) {
      Write-Host "[Skills] [DRY-RUN] Would import starter bundle: $BundlePath (skipping existing skills)"
    } else {
      Write-Host '[Skills] Importing starter skills bundle (skipping existing)...'
      & $NodeExe $CliToUse import $BundlePath
      if ($LASTEXITCODE -ne 0) { $warnings += 'Failed to import starter-skills.json bundle.' }
    }
  } else {
    $warnings += 'Node.js not found to import starter-skills.json automatically.'
  }
}

Write-Host ''
if ($warnings.Count -gt 0) {
  Write-Host 'Completed with warnings:' -ForegroundColor Yellow
  foreach ($w in $warnings) { Write-Host "  ! $w" -ForegroundColor Yellow }
} else {
  Write-Host 'All selected components finished cleanly.' -ForegroundColor Green
}
Write-Host 'Next steps:'
Write-Host '  1. In ZadLoop: restart/reload, then sign in with your own Google account in Settings -> Antigravity Link.'
Write-Host '  2. In VS Code / Antigravity IDE / Cursor: click "Skills" in the bottom-right status bar.'
`
}

function renderKitInstallSh() {
  return `#!/usr/bin/env bash
set -euo pipefail

KIT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
MODE="all"
NO_SKILLS="0"
DRY_RUN="0"

for arg in "$@"; do
  case "$arg" in
    --mode=*) MODE="\${arg#*=}" ;;
    zadloop|editors|ui|all) MODE="$arg" ;;
    --no-skills) NO_SKILLS="1" ;;
    --dry-run) DRY_RUN="1" ;;
  esac
done

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js (>= 24) is required." >&2
  exit 1
fi

if [[ "$MODE" == "ui" ]]; then
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[DRY-RUN] node $KIT_DIR/plugins/dsh-skills-hub/bin/skills-hub.mjs ui"
    exit 0
  fi
  exec node "$KIT_DIR/plugins/dsh-skills-hub/bin/skills-hub.mjs" ui
fi

if [[ "$(uname)" == "Darwin" ]]; then
  DSH_HOME_DEFAULT="$HOME/Library/Application Support/ZadLoop/harness"
else
  DSH_HOME_DEFAULT="$HOME/.dsh"
fi
DSH_HOME="\${DSH_HOME:-$DSH_HOME_DEFAULT}"
PERM_ROOT="$DSH_HOME/local-plugins"
VSIX_PATH="$KIT_DIR/vscode/skills-hub.vsix"
BUNDLE_PATH="$KIT_DIR/bundle/starter-skills.json"

if [[ "$MODE" == "all" || "$MODE" == "zadloop" ]]; then
  if command -v dsh >/dev/null 2>&1; then
    echo "[ZadLoop] Installing plugins into $PERM_ROOT..."
    if [[ "$DRY_RUN" == "1" ]]; then
      echo "  [DRY-RUN] Copy plugins & run dsh plugin --profile web add"
    else
      mkdir -p "$PERM_ROOT"
      rm -rf "$PERM_ROOT/dsh-skills-hub"
      cp -R "$KIT_DIR/plugins/dsh-skills-hub" "$PERM_ROOT/dsh-skills-hub"
      dsh plugin --profile web add "$PERM_ROOT/dsh-skills-hub"
      if [[ -d "$KIT_DIR/plugins/dsh-agy-link" ]]; then
        rm -rf "$PERM_ROOT/dsh-agy-link"
        cp -R "$KIT_DIR/plugins/dsh-agy-link" "$PERM_ROOT/dsh-agy-link"
        dsh plugin --profile web add "$PERM_ROOT/dsh-agy-link"
      fi
    fi
  else
    echo "[ZadLoop] dsh CLI not found — skipping ZadLoop install."
  fi
fi

if [[ "$MODE" == "all" || "$MODE" == "editors" ]]; then
  for cli in code antigravity-ide cursor; do
    if command -v "$cli" >/dev/null 2>&1; then
      echo "[Editors] Installing extension in $cli..."
      if [[ "$DRY_RUN" == "1" ]]; then
        echo "  [DRY-RUN] $cli --install-extension $VSIX_PATH --force"
      else
        "$cli" --install-extension "$VSIX_PATH" --force
      fi
    fi
  done
fi

if [[ "$NO_SKILLS" == "0" && -f "$BUNDLE_PATH" ]]; then
  echo "[Skills] Importing starter bundle..."
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "  [DRY-RUN] node $KIT_DIR/plugins/dsh-skills-hub/bin/skills-hub.mjs import $BUNDLE_PATH"
  else
    node "$KIT_DIR/plugins/dsh-skills-hub/bin/skills-hub.mjs" import "$BUNDLE_PATH"
  fi
fi

echo ""
echo "Done."
`
}

function renderKitReadmeAr(summary) {
  return `# حزمة إضافات Skills Hub + Antigravity Link

هذه الحزمة جاهزة للتركيب الفوري على جهازك، وتشمل:

- **\`plugins/dsh-skills-hub\`**: إضافة مركز المهارات (\`Skills Hub\`) لـ **ZadLoop** + واجهة ويب مستقلة.
${summary.hasAgy ? '- **`plugins/dsh-agy-link`**: إضافة **Antigravity Link** لربط ZadLoop باشتراك Google Antigravity الخاص بك (بدون أي بيانات شخصية أو tokens من المرسل).\n' : ''}- **\`vscode/skills-hub.vsix\`**: إضافة **Skills Hub** لـ **VS Code** و**Antigravity IDE** و**Cursor**.
${summary.skillsCount > 0 ? `- **\`bundle/starter-skills.json\`**: مكتبة مبدئية تحتوي على **${summary.skillsCount} Skill** وقوالب بداية جاهزة.\n` : ''}
## التثبيت على Windows (في خطوة واحدة)

1. فك الضغط عن الملف في أي مكان.
2. اضغط دبل كليك على **\`Setup.bat\`** (أو شغّل \`.\\install.ps1\` من PowerShell).
3. اختر من القائمة:
   - **\`[1]\`** تثبيت كل شيء متاح على جهازك تلقائيًا (ZadLoop + VS Code / Antigravity IDE / Cursor + المكتبة).
   - أو **\`[4]\`** لفتح واجهة Skills Hub في المتصفح فورًا بدون تثبيت أي شيء.

## التثبيت على macOS / Linux

\`\`\`bash
chmod +x install.sh
./install.sh
\`\`\`

## بعد التثبيت

- **ZadLoop**: أعد تشغيل ZadLoop واضغط على زر **المهارات / Skills** في الشريط العلوي للجلسة، ومن الإعدادات ← **Antigravity Link** سجّل الدخول بحساب Google الخاص بك.
- **VS Code / Antigravity IDE / Cursor**: اضغط على زر **Skills** في شريط الحالة بالأسفل لتفعيل المهارات ومزامنتها (\`.agents/skills\`، \`.github/skills\`، \`.claude/skills\`، \`AGENTS.md\`).
- **ملاحظة الخصوصية**: هذه الحزمة خالية تمامًا من أي مفاتيح أو حسابات Google أو مسارات مشاريع خاصة بالمرسل.
`
}

function renderKitReadmeEn(summary) {
  return `# ZadLoop & Editors Skills Kit

Ready-to-install bundle containing:

- **\`plugins/dsh-skills-hub\`**: Skills Hub plugin for **ZadLoop** + standalone local Web UI & CLI.
${summary.hasAgy ? `- **\`plugins/dsh-agy-link\`**: Clean runtime package of **dsh-agy-link** (v${summary.agyVersion}) for ZadLoop (zero sender credentials).\n` : ''}- **\`vscode/skills-hub.vsix\`**: **Skills Hub** extension for **VS Code**, **Antigravity IDE**, **Cursor**, and **Windsurf**.
${summary.skillsCount > 0 ? `- **\`bundle/starter-skills.json\`**: Starter bundle with **${summary.skillsCount} skill(s)**, starter prompts, and presets.\n` : ''}
## Quick Install

### Windows
Double-click **\`Setup.bat\`** (or run \`.\\install.ps1\` in PowerShell).

### macOS / Linux
\`\`\`bash
chmod +x install.sh
./install.sh
\`\`\`

### Standalone Web UI Only (No Install)
\`\`\`bash
node plugins/dsh-skills-hub/bin/skills-hub.mjs ui
\`\`\`

## Notes
- No OAuth tokens, credentials, local project configs, or machine user paths are included in this kit.
- Inside ZadLoop, open Settings → Antigravity Link to sign in with your own Google account.
`
}

function auditKitEntries(entries, bundleObj) {
  for (const entry of entries) {
    const posix = entry.name.replace(/\\/g, '/')
    if (SENSITIVE_ENTRY_RE.test(posix)) {
      throw new Error(`Privacy audit blocked sensitive entry path in kit: ${posix}`)
    }
  }
  if (bundleObj) {
    if ('projects' in bundleObj) {
      throw new Error('Privacy audit failed: bundle must not contain projects map.')
    }
    for (const skill of bundleObj.skills || []) {
      const srcUrl = String(skill?.meta?.sourceUrl ?? '')
      if (LOCAL_URL_PATH_RE.test(srcUrl)) {
        throw new Error(`Privacy audit failed: skill "${skill?.slug}" retained local sourceUrl.`)
      }
    }
    const serialized = JSON.stringify(bundleObj)
    // Match real Windows user profile paths while ignoring non-drive prefixes (e.g. file:/Users/...)
    // and explicit generic documentation placeholders (e.g. C:/Users/..., C:\Users\data, C:\Users\username).
    const docPlaceholderUsers = new Set(['...', 'data', 'me', 'user', 'username', 'yourname', 'example', 'placeholder'])
    const winUserPathRe = /(?<![A-Za-z])[A-Za-z]:(?:\\{1,2}|\/)Users(?:\\{1,2}|\/)([^\\/"\s]+)/gi
    for (const match of serialized.matchAll(winUserPathRe)) {
      const userSeg = String(match[1] ?? '').toLowerCase()
      if (!docPlaceholderUsers.has(userSeg)) {
        throw new Error(`Privacy audit failed: bundle contains local Windows user path (${match[0]}).`)
      }
    }
    const curUser = userInfo().username
    if (curUser && new RegExp(`Users(?:\\\\{1,2}|\\/)${curUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(serialized)) {
      throw new Error('Privacy audit failed: bundle contains current user profile path.')
    }
  }
}

export function buildShareKit(options = {}) {
  const outDir = resolve(options.outDir || join(ROOT_DIR, 'release'))
  const vsixDir = resolve(options.vsixDir || join(ROOT_DIR, 'dist'))
  const kitName = typeof options.kitName === 'string' && options.kitName.trim() !== '' ? options.kitName.trim() : 'zadloop-skills-kit'
  const includeSkills = options.includeSkills !== false

  const defaultAgy = resolve(ROOT_DIR, '..', 'agy-link-fix')
  const agyDir = options.agyDir === null
    ? null
    : (typeof options.agyDir === 'string' ? resolve(options.agyDir) : (existsSync(defaultAgy) ? defaultAgy : null))

  const vsixBuild = buildVsix(vsixDir)
  const rawEntries = []

  // 1. Skills Hub ZadLoop plugin + standalone CLI
  collectSkillsHubEntries(rawEntries)

  // 2. dsh-agy-link clean runtime plugin (strictly read-only from agyDir)
  let agyMeta = null
  if (agyDir) {
    agyMeta = collectAgyLinkEntries(agyDir, rawEntries)
  }

  // 3. VS Code / Antigravity IDE / Cursor .vsix
  rawEntries.push({
    name: 'vscode/skills-hub.vsix',
    data: readFileSync(vsixBuild.latestPath),
  })

  // 4. Sanitized portable skills bundle
  let bundleObj = null
  if (includeSkills) {
    bundleObj = buildSanitizedBundle(options.hubDir)
    rawEntries.push({
      name: 'bundle/starter-skills.json',
      data: JSON.stringify(bundleObj, null, 2) + '\n',
    })
  }

  const summary = {
    hasAgy: Boolean(agyMeta),
    agyVersion: agyMeta?.version || '',
    skillsCount: bundleObj?.skills?.length || 0,
    promptsCount: bundleObj?.prompts?.length || 0,
    presetsCount: bundleObj?.presets?.length || 0,
  }

  // 5. Installers & guides
  rawEntries.push({ name: 'Setup.bat', data: renderSetupBat() })
  rawEntries.push({ name: 'install.ps1', data: renderKitInstallPs1(summary.hasAgy, includeSkills) })
  rawEntries.push({ name: 'install.sh', data: renderKitInstallSh() })
  rawEntries.push({ name: 'README-AR.md', data: renderKitReadmeAr(summary) })
  rawEntries.push({ name: 'README.md', data: renderKitReadmeEn(summary) })

  auditKitEntries(rawEntries, bundleObj)

  // Materialize unpacked folder release/<kitName>/ AND release/<kitName>.zip
  const kitUnpackedDir = join(outDir, kitName)
  rmSync(kitUnpackedDir, { recursive: true, force: true })
  mkdirSync(kitUnpackedDir, { recursive: true })

  for (const entry of rawEntries) {
    const dest = join(kitUnpackedDir, entry.name)
    mkdirSync(dirname(dest), { recursive: true })
    writeFileSync(dest, entry.data)
  }

  const zipEntries = rawEntries.map((entry) => ({
    name: `${kitName}/${entry.name}`,
    data: entry.data,
  }))
  const zipBuf = buildZipBuffer(zipEntries)
  const zipPath = join(outDir, `${kitName}.zip`)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(zipPath, zipBuf)

  return {
    kitName,
    zipPath,
    unpackedDir: kitUnpackedDir,
    fileCount: rawEntries.length,
    bytes: zipBuf.length,
    ...summary,
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isMain) {
  const args = new Set(process.argv.slice(2))
  const res = buildShareKit({
    includeSkills: !args.has('--no-skills'),
    agyDir: args.has('--no-agy') ? null : undefined,
  })
  const mb = (res.bytes / (1024 * 1024)).toFixed(2)
  console.log(`Built shareable kit: ${res.zipPath} (${mb} MB, ${res.fileCount} files)`)
  console.log(`  - dsh-skills-hub: included`)
  console.log(`  - dsh-agy-link  : ${res.hasAgy ? `included (v${res.agyVersion})` : 'skipped'}`)
  console.log(`  - vscode .vsix  : included`)
  console.log(`  - starter skills: ${res.skillsCount} skill(s), ${res.promptsCount} prompt(s), ${res.presetsCount} preset(s)`)
}
