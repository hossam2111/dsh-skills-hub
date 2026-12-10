param(
  [ValidateSet('all', 'zadloop', 'vscode', 'antigravity', 'cursor', 'cli')]
  [string]$Target = 'all',
  [string]$ImportBundle = '',
  [switch]$Overwrite
)

$ErrorActionPreference = 'Stop'
$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RepoDir

function Resolve-IdeExe {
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
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & $ExePath --install-extension $VsixPath --force 2>&1 | Out-Host
    $exitCode = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevPref
  }
  if ($exitCode -ne 0) {
    throw "$IdeName extension installation failed (exit code $exitCode)."
  }
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$dshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:APPDATA 'ZadLoop\harness' }
$runtimeNode = Join-Path $dshHome 'dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
$nodeExe = if ($nodeCmd) { $nodeCmd.Source } elseif (Test-Path $runtimeNode) { $runtimeNode } else { $null }

if (-not $nodeExe) {
  throw 'Node.js (>= 24) was not found on PATH or inside ZadLoop runtime.'
}

Write-Host '[1/4] Building VS Code / Antigravity IDE / Cursor .vsix package...'
& $nodeExe (Join-Path $RepoDir 'scripts\build-vsix.mjs')
if ($LASTEXITCODE -ne 0) { throw 'VSIX build failed.' }
$vsixPath = Join-Path $RepoDir 'dist\skills-hub-latest.vsix'

if ($Target -eq 'all' -or $Target -eq 'zadloop') {
  $dshBin = Join-Path $env:LOCALAPPDATA 'Programs\ZadLoop\resources\app.asar.unpacked\runtime\node_modules\@deepseek-ai\dsh\lib\bin.js'
  $webProfile = Join-Path $dshHome 'profiles\web'
  if ((Test-Path $dshBin) -and (Test-Path $webProfile)) {
    Write-Host '[2/4] Linking plugin into ZadLoop web profile...'
    $tempShimDir = $null
    $oldPath = $env:PATH
    try {
      if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
        $bundledPnpm = Join-Path $dshHome 'dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.cjs'
        if (Test-Path $bundledPnpm) {
          $tempShimDir = Join-Path $env:TEMP ('skhub-shim-' + $PID)
          New-Item -ItemType Directory -Force -Path $tempShimDir | Out-Null
          Set-Content -Path (Join-Path $tempShimDir 'pnpm.cmd') -Value "@echo off`r`n`"$nodeExe`" `"$bundledPnpm`" %*" -Encoding ASCII
          $env:PATH = "$tempShimDir;$env:PATH"
        }
      }
      $env:DSH_HOME = $dshHome
      & $nodeExe $dshBin plugin --profile web add $RepoDir
      if ($LASTEXITCODE -ne 0) { throw 'dsh plugin add failed.' }
    } finally {
      $env:PATH = $oldPath
      if ($tempShimDir -and (Test-Path $tempShimDir)) {
        Remove-Item -Recurse -Force $tempShimDir -ErrorAction SilentlyContinue
      }
    }
  } else {
    Write-Host '[2/4] ZadLoop profile not detected — skipping ZadLoop step.'
  }
}

if ($Target -eq 'all' -or $Target -eq 'vscode') {
  $codeExe = Resolve-IdeExe -CmdNames @('code') -FallbackPaths @(
    (Join-Path $env:LOCALAPPDATA 'Programs\Microsoft VS Code\bin\code.cmd')
  )
  if ($codeExe) {
    Write-Host '[3a] Installing extension into VS Code...'
    Invoke-IdeInstall -ExePath $codeExe -IdeName 'VS Code' -VsixPath $vsixPath
  } else {
    Write-Host '[3a] VS Code CLI (code) not found — install manually via:'
    Write-Host "       code --install-extension `"$vsixPath`" --force"
  }
}

if ($Target -eq 'all' -or $Target -eq 'antigravity') {
  $agyExe = Resolve-IdeExe -CmdNames @('antigravity-ide') -FallbackPaths @(
    (Join-Path $env:LOCALAPPDATA 'Programs\Antigravity IDE\bin\antigravity-ide.cmd')
  )
  if ($agyExe) {
    Write-Host '[3b] Installing extension into Antigravity IDE...'
    Invoke-IdeInstall -ExePath $agyExe -IdeName 'Antigravity IDE' -VsixPath $vsixPath
  } else {
    Write-Host '[3b] Antigravity IDE CLI not found — skipping.'
  }
}

if ($Target -eq 'all' -or $Target -eq 'cursor') {
  $cursorExe = Resolve-IdeExe -CmdNames @('cursor') -FallbackPaths @(
    (Join-Path $env:LOCALAPPDATA 'Programs\cursor\resources\app\bin\cursor.cmd')
  )
  if ($cursorExe) {
    Write-Host '[3c] Installing extension into Cursor...'
    Invoke-IdeInstall -ExePath $cursorExe -IdeName 'Cursor' -VsixPath $vsixPath
  }
}

if ($Target -eq 'cli') {
  Write-Host '[CLI] Linking global skills-hub binary via npm link...'
  npm link
}

if ($ImportBundle -ne '') {
  Write-Host "[4/4] Importing skills bundle: $ImportBundle"
  $importArgs = @((Join-Path $RepoDir 'bin\skills-hub.mjs'), 'import', $ImportBundle)
  if ($Overwrite) { $importArgs += '--overwrite' }
  & $nodeExe @importArgs
  if ($LASTEXITCODE -ne 0) { throw 'Bundle import failed.' }
}

Write-Host ''
Write-Host 'Done. Quick ways to open Skills Hub:'
Write-Host '  - ZadLoop: reload/restart ZadLoop -> click Skills pill in session header'
Write-Host '  - VS Code / Antigravity IDE / Cursor: click "Skills" in the bottom-right status bar'
Write-Host "  - Standalone Web UI (any machine): node `"$RepoDir\bin\skills-hub.mjs`" ui"
Write-Host "  - Build Shareable Kit (.zip): node `"$RepoDir\scripts\build-share-kit.mjs`""
