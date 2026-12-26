import { randomBytes } from 'node:crypto'

function escapeJsonForHtml(value) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')
}

export function renderStandaloneHtml({
  initialCwd = '',
  initialLang = 'ar',
  mode = 'http',
  cspNonce = '',
  demoData = null,
} = {}) {
  const safeMode = mode === 'vscode' ? 'vscode' : mode === 'demo' ? 'demo' : 'http'
  const safeLang = String(initialLang).toLowerCase().startsWith('ar') ? 'ar' : 'en'
  const nonce = (typeof cspNonce === 'string' && /^[A-Za-z0-9_-]{8,}$/.test(cspNonce))
    ? cspNonce
    : randomBytes(16).toString('hex')

  const csp = safeMode === 'vscode'
    ? `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';`
    : `default-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self';`

  const bootJson = escapeJsonForHtml({
    mode: safeMode,
    initialCwd: String(initialCwd ?? ''),
    initialLang: safeLang,
    demoData: safeMode === 'demo' ? demoData : null,
  })

  return `<!DOCTYPE html>
<html lang="${safeLang}" dir="${safeLang === 'ar' ? 'rtl' : 'ltr'}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>Skills Hub</title>
<style>
${safeMode === 'vscode' ? `
:root {
  --dsw-alias-bg-base: var(--vscode-editor-background, #141518);
  --dsw-alias-bg-layer-1: var(--vscode-sideBar-background, #1a1c21);
  --dsw-alias-bg-layer-2: var(--vscode-input-background, #22252c);
  --dsw-alias-bg-layer-3: var(--vscode-list-inactiveSelectionBackground, #282c36);
  --dsw-alias-bg-module-platform: var(--vscode-badge-background, #262932);
  --dsw-alias-interactive-bg-hover: var(--vscode-list-hoverBackground, rgba(255, 255, 255, 0.06));
  --dsw-alias-border-l2: var(--vscode-panel-border, rgba(128, 128, 128, 0.2));
  --dsw-alias-border-l3: var(--vscode-input-border, rgba(128, 128, 128, 0.3));
  --dsw-alias-border-l4: var(--vscode-focusBorder, rgba(128, 128, 128, 0.45));
  --dsw-alias-border-selected: var(--vscode-focusBorder, #3b82f6);
  --dsw-alias-label-primary: var(--vscode-foreground, #e5e7eb);
  --dsw-alias-label-secondary: var(--vscode-descriptionForeground, #a1a1aa);
  --dsw-alias-label-tertiary: var(--vscode-descriptionForeground, #8b919d);
  --dsw-alias-label-on-color: var(--vscode-button-foreground, #ffffff);
  --dsw-alias-state-business-primary: var(--vscode-button-background, #2563eb);
  --dsw-alias-state-success-primary: var(--vscode-testing-iconPassed, #22c55e);
  --dsw-alias-state-success-tertiary: rgba(34, 197, 94, 0.14);
  --dsw-alias-state-warn-label: var(--vscode-editorWarning-foreground, #f59e0b);
  --dsw-alias-state-warn-primary: var(--vscode-editorWarning-foreground, #f59e0b);
  --dsw-alias-state-warn-tertiary: rgba(245, 158, 11, 0.14);
  --dsw-alias-state-error-primary: var(--vscode-errorForeground, #ef4444);
  --dsw-alias-state-error-tertiary: rgba(239, 68, 68, 0.14);
  --skhub-font: var(--vscode-font-family, 'IBM Plex Sans Arabic', 'Noto Sans Arabic', 'Segoe UI', system-ui, sans-serif);
}
` : `
:root, html[data-theme="dark"] {
  --dsw-alias-bg-base: #131519;
  --dsw-alias-bg-layer-1: #181b21;
  --dsw-alias-bg-layer-2: #20242c;
  --dsw-alias-bg-layer-3: #262b35;
  --dsw-alias-bg-module-platform: #242832;
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.055);
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.08);
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.14);
  --dsw-alias-border-l4: rgba(255, 255, 255, 0.24);
  --dsw-alias-border-selected: #3b82f6;
  --dsw-alias-label-primary: #eceef2;
  --dsw-alias-label-secondary: #b1b6c2;
  --dsw-alias-label-tertiary: #7e8594;
  --dsw-alias-label-on-color: #ffffff;
  --dsw-alias-state-business-primary: #2563eb;
  --dsw-alias-state-success-primary: #22c55e;
  --dsw-alias-state-success-tertiary: rgba(34, 197, 94, 0.14);
  --dsw-alias-state-warn-label: #fbbf24;
  --dsw-alias-state-warn-primary: #f59e0b;
  --dsw-alias-state-warn-tertiary: rgba(245, 158, 11, 0.14);
  --dsw-alias-state-error-primary: #f87171;
  --dsw-alias-state-error-tertiary: rgba(239, 68, 68, 0.14);
  --skhub-font: 'IBM Plex Sans Arabic', 'Noto Sans Arabic', 'Segoe UI', system-ui, sans-serif;
}
html[data-theme="light"] {
  --dsw-alias-bg-base: #f6f7f9;
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #f1f3f6;
  --dsw-alias-bg-layer-3: #e8eef8;
  --dsw-alias-bg-module-platform: #eaedf2;
  --dsw-alias-interactive-bg-hover: rgba(15, 23, 42, 0.045);
  --dsw-alias-border-l2: rgba(15, 23, 42, 0.08);
  --dsw-alias-border-l3: rgba(15, 23, 42, 0.14);
  --dsw-alias-border-l4: rgba(15, 23, 42, 0.26);
  --dsw-alias-border-selected: #2563eb;
  --dsw-alias-label-primary: #111827;
  --dsw-alias-label-secondary: #4b5563;
  --dsw-alias-label-tertiary: #6b7280;
  --dsw-alias-label-on-color: #ffffff;
  --dsw-alias-state-business-primary: #2563eb;
  --dsw-alias-state-success-primary: #16a34a;
  --dsw-alias-state-success-tertiary: rgba(22, 163, 74, 0.1);
  --dsw-alias-state-warn-label: #b45309;
  --dsw-alias-state-warn-primary: #d97706;
  --dsw-alias-state-warn-tertiary: rgba(217, 119, 6, 0.1);
  --dsw-alias-state-error-primary: #dc2626;
  --dsw-alias-state-error-tertiary: rgba(220, 38, 38, 0.1);
}
`}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--skhub-font);
  font-size: 13px;
  line-height: 1.65;
}
html[dir="rtl"], html[dir="rtl"] * { letter-spacing: 0; }
[dir="rtl"] .skhub-icon-dir { transform: scaleX(-1); }
.skhub-num { font-variant-numeric: tabular-nums; }
.skhub-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}
.skhub-app {
  max-width: 1280px;
  min-height: 100vh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}
.skhub-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  position: sticky;
  top: 0;
  z-index: 20;
}
.skhub-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.skhub-brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-state-business-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.skhub-title { font-size: 14px; font-weight: 600; line-height: 1.35; }
.skhub-sub { font-size: 12px; color: var(--dsw-alias-label-tertiary); line-height: 1.4; }
.skhub-project-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.skhub-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  overflow-x: auto;
}
.skhub-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.skhub-tab:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-tab.is-active {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l3);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.skhub-main {
  flex: 1;
  padding: 16px 20px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.skhub-panel[hidden] { display: none; }
.skhub-stack { display: flex; flex-direction: column; gap: 16px; }
.skhub-section {
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.skhub-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.skhub-section-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}
.skhub-muted { font-size: 12px; color: var(--dsw-alias-label-tertiary); line-height: 1.55; }
.skhub-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.skhub-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.skhub-input, .skhub-select, .skhub-textarea {
  width: 100%;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
  line-height: 1.5;
  font-family: inherit;
}
.skhub-input:focus, .skhub-select:focus, .skhub-textarea:focus {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}
[dir="rtl"] .skhub-input-ltr:placeholder-shown { text-align: end; }
.skhub-textarea { min-height: 96px; resize: vertical; line-height: 1.6; }
.skhub-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease, transform 100ms ease;
}
.skhub-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l4); }
.skhub-btn:active:not(:disabled) { transform: scale(0.985); }
.skhub-btn:disabled { opacity: 0.48; cursor: not-allowed; }
.skhub-btn-primary {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-on-color);
  font-weight: 600;
}
.skhub-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-state-business-primary); opacity: 0.92; }
.skhub-btn-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--dsw-alias-label-secondary);
  padding: 4px 8px;
  font-size: 12px;
}
.skhub-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-btn-danger { color: var(--dsw-alias-state-error-primary); }
.skhub-btn-danger:hover:not(:disabled) { border-color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-state-error-tertiary); }
.skhub-btn-sm { padding: 4px 10px; font-size: 12px; border-radius: 6px; }
.skhub-presets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 10px;
}
.skhub-preset-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12.5px;
  font-weight: 500;
  text-align: start;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}
.skhub-preset-card:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }
.skhub-preset-card.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
}
.skhub-preset-card.is-active::before,
.skhub-skill-item.is-checked::before,
.skhub-list-row.is-active::before,
.skhub-nav-item.is-active::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 6px;
  bottom: 6px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary);
}
.skhub-preset-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.skhub-preset-title { font-size: 13px; font-weight: 600; line-height: 1.4; color: var(--dsw-alias-label-primary); }
.skhub-preset-sub { font-size: 11.5px; line-height: 1.45; color: var(--dsw-alias-label-tertiary); }
.skhub-preset-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.skhub-mini-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 5px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.3;
}
.skhub-search-wrap { position: relative; display: flex; align-items: center; width: 100%; }
.skhub-search-icon { position: absolute; inset-inline-start: 12px; color: var(--dsw-alias-label-tertiary); pointer-events: none; display: inline-flex; }
.skhub-search-input { padding-inline-start: 36px; padding-inline-end: 32px; }
.skhub-search-clear {
  position: absolute;
  inset-inline-end: 8px;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.skhub-search-clear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-search-clear[hidden] { display: none; }
.skhub-project-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  flex-wrap: nowrap;
}
.skhub-budget-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
}
.skhub-budget-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.skhub-budget-pill.is-optimal { border-color: var(--dsw-alias-state-success-primary); background: var(--dsw-alias-state-success-tertiary); color: var(--dsw-alias-state-success-primary); }
.skhub-budget-pill.is-moderate { border-color: var(--dsw-alias-state-warn-primary); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); }
.skhub-budget-pill.is-heavy { border-color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-state-error-tertiary); color: var(--dsw-alias-state-error-primary); }
.skhub-active-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
}
.skhub-chip-x {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.skhub-chip-x:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-workbench {
  display: grid;
  grid-template-columns: 228px 1fr;
  min-height: 420px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
.skhub-sidebar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 8px;
  border-inline-end: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  overflow-y: auto;
  max-height: 580px;
}
.skhub-nav-group { display: flex; flex-direction: column; gap: 2px; }
.skhub-nav-group-title { padding: 4px 8px 2px; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-tertiary); }
.skhub-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  padding: 6px 8px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  text-align: start;
  cursor: pointer;
  font-family: inherit;
}
.skhub-nav-item:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-nav-item.is-active { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l3); color: var(--dsw-alias-label-primary); font-weight: 600; }
.skhub-nav-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  padding: 0 5px;
  height: 16px;
  border-radius: 999px;
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-on-color);
  font-size: 10.5px;
  font-weight: 600;
}
.skhub-pane { display: flex; flex-direction: column; min-width: 0; max-height: 580px; }
.skhub-pane-head { padding: 10px 14px; border-bottom: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); flex-shrink: 0; }
.skhub-pane-body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 14px; }
.skhub-filter-rail { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.skhub-filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
}
.skhub-filter-pill:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.skhub-filter-pill.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.skhub-skill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 10px;
}
.skhub-skill-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  cursor: pointer;
  overflow: hidden;
}
.skhub-skill-item:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l3); }
.skhub-skill-item.is-checked {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
}
.skhub-skill-edit-btn,
.skhub-star-btn { transition: opacity 120ms ease, color 120ms ease; }
.skhub-star-btn { opacity: 0.48; }
.skhub-star-btn:hover { opacity: 1; color: var(--dsw-alias-state-warn-primary); }
.skhub-star-btn.is-fav,
.skhub-star-icon.is-fav { opacity: 1; color: var(--dsw-alias-state-warn-primary); }
.skhub-star-btn.is-fav path,
.skhub-star-icon.is-fav path { fill: currentColor; }
@media (hover: hover) {
  .skhub-skill-edit-btn { opacity: 0; }
  .skhub-skill-item:hover .skhub-skill-edit-btn,
  .skhub-skill-item:focus-within .skhub-skill-edit-btn { opacity: 1; }
}
.skhub-check-box {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1.5px solid var(--dsw-alias-border-l4);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-on-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.skhub-skill-item.is-checked .skhub-check-box,
.skhub-target-pill.is-active .skhub-check-box {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
}
.skhub-skill-desc {
  font-size: 12px;
  line-height: 1.55;
  color: var(--dsw-alias-label-tertiary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.skhub-skill-desc[dir="ltr"] { text-align: left; }
.skhub-empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
  padding: 36px 20px;
  border-radius: 10px;
  border: 1px dashed var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-base);
}
.skhub-accordion { border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.skhub-accordion-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  text-align: start;
  cursor: pointer;
  font-family: inherit;
}
.skhub-accordion-head:hover { background: var(--dsw-alias-interactive-bg-hover); }
.skhub-accordion-body { padding: 12px 14px 14px; border-top: 1px solid var(--dsw-alias-border-l2); display: flex; flex-direction: column; gap: 12px; }
.skhub-accordion-body[hidden] { display: none; }
.skhub-group-label { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
@media (max-width: 780px) {
  .skhub-workbench { grid-template-columns: 1fr; }
  .skhub-sidebar { flex-direction: row; flex-wrap: nowrap; overflow-x: auto; border-inline-end: none; border-bottom: 1px solid var(--dsw-alias-border-l2); max-height: none; }
  .skhub-nav-group { flex-direction: row; align-items: center; }
  .skhub-nav-group-title { display: none; }
  .skhub-nav-item { width: auto; white-space: nowrap; }
  .skhub-pane { max-height: 480px; }
}
.skhub-target-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  gap: 8px;
}
.skhub-target-pill {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  text-align: start;
  cursor: pointer;
  font-family: inherit;
}
.skhub-target-pill.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
}
.skhub-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
  border: 1px solid var(--dsw-alias-border-l2);
}
.skhub-badge-warn {
  color: var(--dsw-alias-state-warn-label);
  background: var(--dsw-alias-state-warn-tertiary);
}
.skhub-list-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
.skhub-list-row.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
}
.skhub-switch-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}
.skhub-switch {
  width: 34px;
  height: 20px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-module-platform);
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}
.skhub-switch[aria-checked="true"] {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
}
.skhub-switch-thumb {
  position: absolute;
  top: 2px;
  inset-inline-start: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsw-alias-label-on-color);
  transition: transform 140ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-switch[aria-checked="true"] .skhub-switch-thumb { transform: translateX(14px); }
[dir="rtl"] .skhub-switch[aria-checked="true"] .skhub-switch-thumb { transform: translateX(-14px); }
.skhub-banner {
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-module-platform);
}
.skhub-banner[hidden] { display: none; }
.skhub-banner.is-ok { border-color: var(--dsw-alias-state-success-primary); background: var(--dsw-alias-state-success-tertiary); }
.skhub-banner.is-err { border-color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-state-error-tertiary); }
@media (max-width: 640px) {
  .skhub-library-controls { flex-wrap:wrap !important; }
  .skhub-library-controls .skhub-search-wrap { flex:1 1 100% !important; min-width:0; }
  .skhub-library-controls .skhub-select { min-width:0 !important; max-width:100%; flex:1 1 auto; }
  .skhub-library-controls .skhub-filter-pill { max-width:100%; }
  .skhub-library-rows .skhub-list-row { flex-direction:column; align-items:stretch; }
  .skhub-library-rows .skhub-list-row > .skhub-row { justify-content:flex-end; }
}
.skhub-overview { display:flex; justify-content:space-between; align-items:center; gap:18px; flex-wrap:wrap; padding:16px 18px; border:1px solid var(--dsw-alias-border-l2); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.skhub-overview-kicker { color:var(--dsw-alias-label-tertiary); font-size:11px; font-weight:700; letter-spacing:.04em; }
.skhub-overview-title { margin:2px 0 4px; font-size:21px; font-weight:700; line-height:1.35; color:var(--dsw-alias-label-primary); }
.skhub-overview-sub { font-size:12px; color:var(--dsw-alias-label-secondary); }
.skhub-overview-metrics { display:flex; flex-wrap:wrap; align-items:stretch; gap:8px; }
.skhub-metric { min-width:86px; padding:8px 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-base); display:flex; flex-direction:column; gap:1px; }
.skhub-metric strong { font-size:19px; line-height:1.3; font-variant-numeric:tabular-nums; }
.skhub-metric span { font-size:11px; color:var(--dsw-alias-label-secondary); }
.skhub-skill-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr)); gap:12px; }
.skhub-skill-item { gap:8px; padding:14px; }
.skhub-nav-item { min-height:35px; }
.skhub-btn:disabled { opacity:.42; cursor:not-allowed; }
.skhub-filter-rail .skhub-select { max-width:100%; }
.skhub-source-directory a { color:var(--dsw-alias-label-primary); text-decoration:underline; }
.skhub-app [hidden] { display:none !important; }
.skhub-skill-meta { display:flex; flex-wrap:wrap; align-items:center; gap:6px; font-size:11px; }
.skhub-skill-meta .skhub-muted { overflow-wrap:anywhere; }
.skhub-source-directory { padding:10px 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; }
.skhub-source-directory summary { cursor:pointer; font-weight:600; }
.skhub-review { width:100%; display:grid; gap:8px; padding:12px; max-height:240px; overflow:auto; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-base); }
.skhub-review[hidden] { display:none; }
.skhub-review-row { display:grid; gap:4px; padding-bottom:8px; border-bottom:1px solid var(--dsw-alias-border-l2); }
.skhub-review-row:last-child { border-bottom:0; padding-bottom:0; }
.skhub-review-row bdi { overflow-wrap:anywhere; }
.skhub-dock {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-top: 1px solid var(--dsw-alias-border-l2);
  z-index: 20;
}
.skhub-dock[hidden] { display: none; }
.skhub-unsaved-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-warn-primary);
  margin-inline-end: 6px;
}
.skhub-code-box {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 180px;
  overflow-y: auto;
}
.skhub-code-box[hidden] { display: none; }
/* Product shell: clear hierarchy and compact responsive navigation */
.skhub-app { max-width: 1510px; }
.skhub-topbar { padding:16px clamp(16px,3vw,36px); }
.skhub-title{font-size:17px;font-weight:750}.skhub-brand-mark{width:40px;height:40px;border-radius:12px;color:#fff;background:#2463eb;border:0}
.skhub-nav{padding:10px clamp(16px,3vw,36px);gap:8px;position:sticky;top:72px;z-index:19}
.skhub-tab{min-height:42px;font-size:13px;padding:8px 14px}.skhub-tab.is-active{border-color:var(--dsw-alias-border-selected)}
.skhub-main{padding:24px clamp(16px,3vw,36px) 32px;min-width:0}
.skhub-product-hero{padding:clamp(20px,4vw,40px);border-radius:18px;background:linear-gradient(125deg,#142c55,#133e59);color:#eef7ff;display:grid;gap:16px;grid-template-columns:1.4fr 1fr;align-items:center;min-width:0}
.skhub-product-hero h1{font-size:clamp(26px,4vw,38px);line-height:1.18;margin:6px 0 10px;letter-spacing:-.035em}.skhub-product-hero p{color:#c7dbf4;max-width:52ch;margin:0 0 18px}
.skhub-product-hero .skhub-btn{background:#fff;color:#183a68;border-color:#fff;font-size:14px;padding:10px 16px}
.skhub-hero-stat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.skhub-hero-stat>div{padding:18px;border-radius:12px;background:#ffffff13;border:1px solid #ffffff25}.skhub-hero-stat strong{display:block;font-size:30px;line-height:1.2}.skhub-hero-stat span{font-size:12px;color:#d5e6fa}
.skhub-feature-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px}
.skhub-feature-card{border:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1);border-radius:14px;padding:20px;display:grid;gap:10px;align-content:start;min-width:0}.skhub-feature-card h3{margin:0;font-size:18px}.skhub-feature-card p{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px}.skhub-feature-card button{justify-self:start}.skhub-feature-card bdi{overflow-wrap:anywhere}
.skhub-step{color:var(--dsw-alias-label-tertiary);font-size:11px;letter-spacing:.07em;font-weight:700}
.skhub-page-intro{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.skhub-page-intro h2{margin:0;font-size:24px;line-height:1.3}.skhub-section{border-radius:14px}
.skhub-source-directory{margin-block:4px}.skhub-source-directory summary{padding:8px 0}
.skhub-discover-controls{display:grid;grid-template-columns:2fr 1fr;gap:8px;min-width:0}
.skhub-source-directory .skhub-list-row{padding:14px;align-items:flex-start}.skhub-source-directory .skhub-list-row>div{min-width:0}
.skhub-sync-summary{display:flex;gap:12px;flex-wrap:wrap;padding:16px;border:1px solid var(--dsw-alias-border-l3);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.skhub-demo{padding:9px 18px;background:#fff0c2;color:#604100;font-size:12px;text-align:center;font-weight:650}
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible{outline:2px solid #60a5fa;outline-offset:2px}
@media(max-width:720px){.skhub-topbar{padding:10px 12px}.skhub-nav{top:60px;padding:8px 12px;overflow:auto}.skhub-tab{padding:8px 10px}.skhub-main{padding:14px 12px}.skhub-product-hero{grid-template-columns:1fr;padding:20px}.skhub-hero-stat>div{padding:12px}.skhub-discover-controls{grid-template-columns:1fr}.skhub-source-directory .skhub-list-row{flex-wrap:wrap}.skhub-dock{padding:12px}.skhub-sub{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<div class="skhub-app">
  <header class="skhub-topbar">
    <div class="skhub-brand">
      <span class="skhub-brand-mark" id="sk-brand-icon"></span>
      <div>
        <div class="skhub-title" id="sk-hdr-title">Skills Hub</div>
        <div class="skhub-sub" id="sk-hdr-sub"></div>
      </div>
    </div>
    <div class="skhub-row">
      <span class="skhub-project-chip" id="sk-project-chip" hidden></span>
      <button type="button" class="skhub-btn skhub-btn-sm" id="sk-lang-btn">EN</button>
      ${safeMode !== 'vscode' ? '<button type="button" class="skhub-btn skhub-btn-sm" id="sk-theme-btn">Light</button>' : ''}
    </div>
  </header>

  ${safeMode === 'demo' ? '<div class="skhub-demo" id="demo-notice"></div>' : ''}
  <nav class="skhub-nav" id="sk-nav" role="tablist"></nav>

  <main class="skhub-main">
    <div class="skhub-banner" id="sk-banner" role="status" hidden></div>

    <section class="skhub-panel skhub-stack" id="panel-home" hidden><div id="sk-home-hero"></div><div id="sk-home-actions" class="skhub-feature-grid"></div><div class="skhub-section" id="sk-home-projects"></div></section>
    <section class="skhub-panel skhub-stack" id="panel-project" style="gap: 12px;">
      <section class="skhub-overview" id="sk-overview"></section>
      <div class="skhub-stack" style="gap: 6px;">
        <div class="skhub-project-bar">
          <span id="sk-proj-folder-icon" style="color: var(--dsw-alias-label-tertiary); display: inline-flex; flex-shrink: 0;"></span>
          <input type="text" class="skhub-input skhub-mono skhub-input-ltr" style="padding-block: 5px;" dir="ltr" id="inp-path">
          ${safeMode === 'vscode' ? '<button type="button" class="skhub-btn skhub-btn-sm" id="btn-browse"></button>' : ''}
          <button type="button" class="skhub-btn skhub-btn-sm" id="btn-load-path"></button>
          <span class="skhub-badge" id="sk-configured-badge" style="flex-shrink: 0;" hidden></span>
        </div>
        <div class="skhub-muted" id="sk-unmanaged" style="padding-inline: 4px;" hidden></div>
      </div>

      <div class="skhub-budget-bar" id="sk-budget-bar"></div>

      <div class="skhub-workbench">
        <aside class="skhub-sidebar" id="sk-sidebar"></aside>
        <div class="skhub-pane">
          <div class="skhub-pane-head">
            <div class="skhub-search-wrap">
              <span class="skhub-search-icon" id="sk-search-icon"></span>
              <input type="text" class="skhub-input skhub-search-input" id="inp-search">
              <button type="button" class="skhub-search-clear" id="btn-clear-search" hidden></button>
            </div>
          </div>
          <div class="skhub-pane-body" id="sk-pane-body"></div>
        </div>
      </div>

      <div id="sk-project-config-slot"><div class="skhub-accordion" id="sk-config-card">
        <button type="button" class="skhub-accordion-head" id="btn-toggle-config" aria-expanded="false">
          <div class="skhub-row" style="gap: 8px; min-width: 0;">
            <span id="sk-config-icon" style="display: inline-flex;"></span>
            <span style="font-weight: 600; font-size: 12.5px;" id="lbl-config-toggle"></span>
            <span class="skhub-row" id="sk-accordion-badges" style="gap: 6px;"></span>
          </div>
          <span id="sk-accordion-chevron" style="display: inline-flex; color: var(--dsw-alias-label-tertiary); transition: transform 140ms ease;"></span>
        </button>
        <div class="skhub-accordion-body" id="sk-accordion-body" hidden>
          <div class="skhub-section-head">
            <span class="skhub-section-title" id="lbl-prompt-section"></span>
            <button type="button" class="skhub-btn skhub-btn-ghost" id="btn-toggle-preview"></button>
          </div>
          <select class="skhub-select" id="sel-prompt"></select>
          <textarea class="skhub-textarea" id="inp-custom-prompt"></textarea>
          <pre class="skhub-code-box" id="sk-context-preview" dir="ltr" hidden></pre>
          <div style="font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary);" id="lbl-targets"></div>
          <div class="skhub-target-grid" id="sk-targets-grid"></div>
          <div style="font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary);" id="lbl-rules"></div>
          <div class="skhub-row" id="sk-rules-grid"></div>
          <div class="skhub-muted" id="lbl-rules-hint"></div>
          <div class="skhub-stack" style="gap: 8px;" id="sk-project-switches"></div>
        </div>
      </div>
      </div>
      <div id="sk-project-next"></div>
    </section>
    <section class="skhub-panel skhub-stack" id="panel-sync" hidden>
      <div id="sk-sync-header"></div><div class="skhub-sync-summary" id="sk-sync-summary"></div><div id="sk-sync-config-slot"></div>
    </section>
    <section class="skhub-panel skhub-stack" id="panel-add" hidden>
      <div id="sk-discover-header"></div>
      <div class="skhub-section">
        <span class="skhub-section-title" id="lbl-git-title"></span>
        <div class="skhub-muted" id="lbl-git-hint"></div>
        <details class="skhub-source-directory"><summary id="lbl-source-directory"></summary><div class="skhub-muted" id="lbl-source-hint"></div><div id="sk-source-directory" class="skhub-stack"></div></details>
        <details class="skhub-source-directory" open><summary id="lbl-curated-directory"></summary><p class="skhub-muted" id="lbl-curated-hint"></p><div class="skhub-discover-controls"><input id="sk-curated-query" class="skhub-input"><select id="sk-curated-status" class="skhub-select"></select></div><div id="sk-curated-directory" class="skhub-stack"></div></details>
        <input type="text" class="skhub-input skhub-mono skhub-input-ltr" dir="ltr" id="inp-git-url">
        <div class="skhub-row">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-git-filter">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-git-group">
        </div>
        <div class="skhub-between">
          <div id="sw-git-overwrite"></div>
          <button type="button" class="skhub-btn skhub-btn-primary" id="btn-import-git"></button>
        </div>
      </div>

      <div class="skhub-section">
        <div class="skhub-between">
          <span class="skhub-section-title" id="lbl-custom-title"></span>
          <div class="skhub-filter-rail">
            <button type="button" class="skhub-filter-pill is-active" id="btn-mode-structured"></button>
            <button type="button" class="skhub-filter-pill" id="btn-mode-raw"></button>
          </div>
        </div>
        <div class="skhub-stack" id="box-custom-structured" style="gap: 8px;">
          <input type="text" class="skhub-input skhub-mono skhub-input-ltr" dir="ltr" id="inp-custom-slug">
          <input type="text" class="skhub-input" id="inp-custom-desc">
          <textarea class="skhub-textarea" id="inp-custom-body"></textarea>
        </div>
        <textarea class="skhub-textarea skhub-mono" dir="ltr" style="min-height: 160px;" id="inp-raw-skill" hidden></textarea>
        <div class="skhub-row">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-custom-group" value="custom">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-custom-note">
        </div>
        <div class="skhub-between">
          <div id="sw-custom-overwrite"></div>
          <button type="button" class="skhub-btn skhub-btn-primary" id="btn-save-custom"></button>
        </div>
      </div>

      <div class="skhub-section">
        <span class="skhub-section-title" id="lbl-local-title"></span>
        <div class="skhub-row" style="flex-wrap: nowrap;">
          <input type="text" class="skhub-input skhub-mono skhub-input-ltr" dir="ltr" id="inp-local-path">
          <button type="button" class="skhub-btn" id="btn-import-local"></button>
        </div>
        <div class="skhub-stack" id="sk-global-list" style="gap: 8px;"></div>
        <div class="skhub-muted" id="sk-library-dir-note"></div>
      </div>
    </section>

    <section class="skhub-panel skhub-stack" id="panel-prompts" hidden>
      <div class="skhub-section">
        <div class="skhub-section-head">
          <span class="skhub-section-title" id="lbl-prompts-title"></span>
          <button type="button" class="skhub-btn skhub-btn-sm" id="btn-new-prompt"></button>
        </div>
        <div class="skhub-stack" id="sk-prompts-list" style="gap: 8px;"></div>
      </div>
      <div class="skhub-section">
        <input type="text" class="skhub-input" id="inp-prompt-title">
        <textarea class="skhub-textarea" style="min-height: 150px;" id="inp-prompt-text"></textarea>
        <div class="skhub-row">
          <button type="button" class="skhub-btn skhub-btn-primary" id="btn-save-prompt"></button>
        </div>
      </div>
    </section>

    <section class="skhub-panel skhub-stack" id="panel-library" hidden>
      <div class="skhub-section" id="lib-list-view">
        <div class="skhub-between">
          <span class="skhub-section-title" id="lbl-lib-title"></span>
          <button type="button" class="skhub-btn skhub-btn-sm" id="btn-rescan-lib"></button>
        </div>
        <div class="skhub-row skhub-library-controls" style="flex-wrap: nowrap;">
          <div class="skhub-search-wrap" style="flex: 1;">
            <span class="skhub-search-icon" id="sk-lib-search-icon"></span>
            <input type="text" class="skhub-input skhub-search-input" id="inp-lib-search">
            <button type="button" class="skhub-search-clear" id="btn-clear-lib-search" hidden></button>
          </div>
          <select class="skhub-select" id="sel-lib-group" style="width: auto; min-width: 190px; flex-shrink: 0;"></select>
          <button type="button" class="skhub-filter-pill" id="btn-lib-fav-only" style="flex-shrink: 0;"></button>
        </div>
        <div class="skhub-filter-rail"><select class="skhub-select" style="width:auto" id="sel-lib-source"></select><select class="skhub-select" style="width:auto" id="sel-lib-license"></select></div>
        <div class="skhub-stack skhub-library-rows" id="sk-lib-list" style="gap: 8px;"></div>
      </div>
      <div class="skhub-section" id="lib-edit-view" hidden>
        <div class="skhub-between">
          <bdi dir="ltr" class="skhub-mono" style="font-weight: 600; font-size: 14px;" id="lbl-viewing-slug"></bdi>
          <button type="button" class="skhub-btn skhub-btn-sm" id="btn-lib-back"></button>
        </div>
        <div class="skhub-row">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-view-group">
          <input type="text" class="skhub-input" style="flex: 1;" id="inp-view-note">
        </div>
        <textarea class="skhub-textarea skhub-mono" dir="ltr" style="min-height: 280px;" id="inp-view-raw"></textarea>
        <div class="skhub-between">
          <button type="button" class="skhub-btn skhub-btn-primary" id="btn-save-viewed"></button>
          <button type="button" class="skhub-btn skhub-btn-danger" id="btn-delete-viewed"></button>
        </div>
      </div>
    </section>

    <section class="skhub-panel skhub-stack" id="panel-portable" hidden>
      <div class="skhub-section">
        <span class="skhub-section-title" id="lbl-export-title"></span>
        <div class="skhub-muted" id="lbl-export-hint"></div>
        <div class="skhub-row">
          <button type="button" class="skhub-btn skhub-btn-primary" id="btn-export-bundle"></button>
        </div>
      </div>
      <div class="skhub-section">
        <span class="skhub-section-title" id="lbl-import-title"></span>
        <div class="skhub-muted" id="lbl-import-hint"></div>
        <div id="sw-portable-overwrite"></div>
        <input type="file" id="inp-bundle-file" accept=".json,application/json" hidden>
        <div class="skhub-row">
          <button type="button" class="skhub-btn" id="btn-import-bundle"></button>
        </div>
      </div>
      <div class="skhub-section">
        <span class="skhub-section-title" id="lbl-setup-title"></span>
        <div class="skhub-muted" id="lbl-setup-hint"></div>
        <div class="skhub-stack" id="sk-setup-commands" style="gap: 8px;"></div>
      </div>
    </section>
  </main>

  <footer class="skhub-dock" id="sk-dock">
    <div class="skhub-review" id="sk-review" role="region" hidden></div>
    <div class="skhub-row">
      <span class="skhub-muted skhub-num" id="sk-dock-summary"></span>
    </div>
    <div class="skhub-row">
      <button type="button" class="skhub-btn" id="btn-copy-context"></button>
      <button type="button" class="skhub-btn skhub-btn-primary" id="btn-apply-project"></button>
      <button type="button" class="skhub-btn skhub-btn-ghost" id="btn-cancel-review" hidden></button>
    </div>
  </footer>
</div>

<script nonce="${nonce}">
(function () {
  const BOOT = ${bootJson};

  const DICT = {
    ar: {
      title: 'مركز المهارات',
      subtitle: 'مهارات المشروع وقوالب البداية والمزامنة',
      tabProject: 'مساحة العمل',
      tabAdd: 'المصادر والاستيراد',
      tabPrompts: 'القواعد',
      tabLibrary: 'مكتبتي',
      tabPortable: 'النقل والـ IDEs',
      pathLabel: 'مجلد المشروع',
      pathPh: 'مسار مجلد المشروع',
      browse: 'استعراض',
      load: 'تحميل',
      synced: 'متزامن',
      unmanaged: 'مهارات يدوية محفوظة ولن تُحذف:',
      presets: 'قوالب البداية السريعة',
      savePreset: 'حفظ كقالب',
      presetNamePh: 'اسم القالب الجديد',
      save: 'حفظ',
      cancel: 'إلغاء',
      searchPh: 'ابحث بالاسم أو الوصف أو المصدر...',
      workspace: 'مساحة عمل المشروع', workspaceHint: 'اكتشف المهارات، خصص مشروعك، وراجع التغييرات قبل المزامنة.', metricLibrary: 'في المكتبة', metricActive: 'محددة', metricRecommended: 'مقترحة',
      curated: 'مصادر ميوز المنتقاة', curatedHint: 'للاكتشاف فقط؛ الترخيص المعلن ليس ترخيصاً محققاً ولا توجد مهارة معتمدة هنا.', candidate: 'مرشحة • غير معتمدة', reference: 'مرجع / أداة', readSource: 'راجع المصدر', discoveryPlans: 'خطط الاستكشاف (لا تُفعّل مهارات)',
      sourceUnknown: 'مصدر غير موثق', licenseUnknown: 'ترخيص غير مسجل', sourceAll: 'كل المصادر', licenseAll: 'كل التراخيص', sourcesTitle: 'دليل المصادر', sourcesHint: 'اختر مصدراً ثم حدد المهارة المطلوبة. لا يتم التثبيت تلقائياً.', sourceIndex: 'فهرس روابط', review: 'مراجعة التغييرات', reviewAdd: 'إضافة', reviewRemove: 'إزالة', reviewKeep: 'مزامنة / إبقاء', reviewConflict: 'تعارض مع مهارة مخصصة', reviewNoChange: 'لا تغييرات في المهارات', reviewHint: 'تأكد من المسارات والتغييرات قبل التطبيق. المهارات المخصصة محمية.', loadBeforeApply: 'حمّل مسار المشروع أولاً لمراجعة التغييرات بأمان.',
      clear: 'مسح المحدد',
      clearAll: 'مسح الكل',
      all: 'الكل',
      selectAll: 'تحديد الكل',
      noSkills: 'لا توجد مهارات مطابقة',
      viewFavorites: 'المفضلة',
      viewPresets: 'قوالب جاهزة',
      viewActive: 'مفعّل للمشروع',
      viewRecommended: 'مقترح للمشروع',
      favoritesEmptyTitle: 'لا توجد مهارات مفضلة بعد',
      favoritesEmptyHint: 'اضغط على أيقونة النجمة في أي مهارة لتثبيتها هنا والوصول إليها بسرعة.',
      enableFavorites: 'تفعيل كل المفضلة',
      favAdd: 'إضافة للمفضلة',
      favRemove: 'إزالة من المفضلة',
      favoritesOnly: 'المفضلة فقط',
      presetsMarketingTitle: 'التسويق والهوية (Marketing & Brand)',
      presetsDevTitle: 'التطوير والأمان (Engineering & Security)',
      budgetEmpty: 'لم يتم اختيار مهارات',
      budgetOptimal: 'مثالي ({n}/8)',
      budgetModerate: 'متوسط ({n} — راقب حجم السياق)',
      budgetHeavy: 'مزدحم ({n} — يستهلك Tokens)',
      detectedStack: 'تم اكتشاف:',
      activeEmptyTitle: 'لا توجد مهارات مفعّلة حاليًا لهذا المشروع',
      activeEmptyHint: 'اختر قالب بداية جاهز أو تصفح مهارات التسويق والهندسة لتفعيل ما يناسب مرحلتك الحالية فقط.',
      browsePresets: 'استعرض قوالب البداية',
      browseMarketing: 'تصفح مهارات التسويق',
      recEmptyTitle: 'لم نكتشف ملفات إطار عمل محدد في هذا المجلد',
      recEmptyHint: 'إليك أفضل نقاط البداية المقترحة لهذا المشروع:',
      recPacksTitle: 'قوالب البداية المقترحة',
      recSkillsTitle: 'المهارات المقترحة للمشروع',
      enableRecommended: 'تفعيل كل المقترح',
      searchResults: 'نتائج البحث في كل المكتبة ({count})',
      showMore: 'عرض المزيد (+{count})',
      configToggle: 'إعدادات القالب والمزامنة',
      promptSection: 'قالب البداية والقواعد الثابتة',
      promptNone: 'بدون قالب بداية',
      customPromptPh: 'تعليمات خاصة بالمشروع الحالي',
      previewCtx: 'معاينة السياق',
      hidePreview: 'إخفاء المعاينة',
      targetsTitle: 'أهداف المزامنة (تعمل مع عدة بيئات)',
      rulesTitle: 'ملفات القواعد في جذر المشروع',
      rulesHint: 'يتم التحديث داخل علامات مخصصة فقط بدون المساس بمحتواك',
      autoInject: 'حقن السياق تلقائيًا عند بداية المحادثة',
      gitExclude: 'إخفاء مجلدات المهارات عبر .git/info/exclude',
      dockSummary: '{skills} مهارة مفعّلة · {targets} أهداف',
      unsaved: 'تغييرات غير محفوظة',
      copyCtx: 'نسخ السياق',
      copied: 'تم النسخ للحافظة',
      apply: 'تطبيق على المشروع',
      applying: 'جاري التطبيق',
      applied: 'تمت مزامنة {count} مهارة إلى {targets}',
      gitTitle: 'استيراد من GitHub أو Git URL',
      gitHint: 'يدعم رابط المستودع أو الاختصار مثل obra/superpowers',
      gitUrlPh: 'https://github.com/owner/repo أو owner/repo',
      filterPh: 'تصفية اسم المهارة (اختياري)',
      groupPh: 'المجموعة (مثل ui-design)',
      overwrite: 'استبدال إذا كانت موجودة',
      importGit: 'استيراد من Git',
      importing: 'جاري الاستيراد',
      customTitle: 'إنشاء أو لصق مهارة جديدة',
      modeStructured: 'نموذج منظم',
      modeRaw: 'لصق SKILL.md',
      slugPh: 'الاسم المختصر (kebab-case)',
      descPh: 'وصف مختصر لاستخدام المهارة',
      notePh: 'ملاحظة اختيارية',
      bodyPh: 'تعليمات المهارة بصيغة Markdown',
      saveSkill: 'حفظ في المكتبة',
      localTitle: 'استيراد من مجلد محلي أو مهارات الجهاز',
      localPh: 'مسار مجلد محلي يحتوي SKILL.md',
      importLocal: 'استيراد المجلد',
      globalFound: 'مهارات متاحة على جهازك:',
      importOne: 'إضافة للمكتبة',
      inLibrary: 'في المكتبة',
      libraryDir: 'مسار المكتبة المركزية',
      promptsTitle: 'قوالب البداية المحفوظة',
      newPrompt: 'قالب جديد',
      promptTitlePh: 'عنوان القالب',
      promptTextPh: 'نص القواعد والتعليمات',
      savePrompt: 'حفظ القالب',
      edit: 'تعديل',
      del: 'حذف',
      confirmDel: 'تأكيد الحذف؟',
      libTitle: 'المهارات في المكتبة ({count})',
      rescan: 'تحديث',
      back: 'رجوع',
      saveRaw: 'حفظ التعديلات',
      exportTitle: 'تصدير المكتبة كاملة لملف واحد',
      exportHint: 'يجمع كل المهارات والقوالب والـ Presets في ملف JSON واحد لنقله لأي جهاز',
      exportBtn: 'تصدير ملف الحزمة (JSON)',
      importTitle: 'استيراد حزمة من جهاز آخر',
      importHint: 'اختر ملف حزمة JSON سبق تصديره من مركز المهارات',
      importBtn: 'اختيار ملف الحزمة واستيراده',
      setupTitle: 'التثبيت والتشغيل على أي جهاز أو محرر',
      setupHint: 'أوامر جاهزة للنسخ لإعداد نفس البيئة على VS Code أو جهاز جديد',
      copiedCmd: 'تم نسخ الأمر',
    },
    en: {
      title: 'Skills Hub',
      subtitle: 'Project skills, starter rules & cross-IDE sync',
      tabProject: 'Workspace',
      tabAdd: 'Sources & Import',
      tabPrompts: 'Starter Prompts',
      tabLibrary: 'My Library',
      tabPortable: 'Portable & IDEs',
      pathLabel: 'Project folder',
      pathPh: 'Enter project folder path',
      browse: 'Browse',
      load: 'Load',
      synced: 'Synced',
      unmanaged: 'Manual repo skills kept untouched:',
      presets: 'Starter Packs',
      savePreset: 'Save Preset',
      presetNamePh: 'New preset title',
      save: 'Save',
      cancel: 'Cancel',
      searchPh: 'Search by name, description or source...',
      workspace: 'Project workspace', workspaceHint: 'Discover skills, configure your project, and review changes before syncing.', metricLibrary: 'In library', metricActive: 'Selected', metricRecommended: 'Recommended',
      curated: 'Muse curated sources', curatedHint: 'Discovery only; declared licenses are unverified and no source here is approved.', candidate: 'Candidate • not approved', reference: 'Reference / tool', readSource: 'Review source', discoveryPlans: 'Discovery plans (not activation presets)',
      sourceUnknown: 'Unrecorded source', licenseUnknown: 'Unrecorded license', sourceAll: 'All sources', licenseAll: 'All licenses', sourcesTitle: 'Source directory', sourcesHint: 'Choose a source then specify the skill. Nothing installs automatically.', sourceIndex: 'Discovery index', review: 'Review changes', reviewAdd: 'Add', reviewRemove: 'Remove', reviewKeep: 'Sync / keep', reviewConflict: 'Conflict with custom skill', reviewNoChange: 'No skill changes', reviewHint: 'Review paths and changes before applying. Custom skills are protected.', loadBeforeApply: 'Load the project path first to review changes safely.',
      clear: 'Clear group',
      clearAll: 'Clear all',
      all: 'All',
      selectAll: 'Select all',
      noSkills: 'No matching skills',
      viewFavorites: 'Favorites',
      viewPresets: 'Starter Packs',
      viewActive: 'Active',
      viewRecommended: 'Recommended',
      favoritesEmptyTitle: 'No favorite skills yet',
      favoritesEmptyHint: 'Click the star icon on any skill card to pin it here for quick picking.',
      enableFavorites: 'Enable all favorites',
      favAdd: 'Add to favorites',
      favRemove: 'Remove from favorites',
      favoritesOnly: 'Favorites only',
      presetsMarketingTitle: 'Marketing & Brand',
      presetsDevTitle: 'Engineering & Security',
      budgetEmpty: 'No skills selected',
      budgetOptimal: 'Optimal ({n}/8)',
      budgetModerate: 'Moderate ({n} active)',
      budgetHeavy: 'Heavy ({n} — high token use)',
      detectedStack: 'Detected:',
      activeEmptyTitle: 'No skills selected for this project yet',
      activeEmptyHint: 'Pick a Starter Pack or browse Marketing & Engineering categories to enable only what your current phase needs.',
      browsePresets: 'Browse Starter Packs',
      browseMarketing: 'Browse Marketing Skills',
      recEmptyTitle: 'No specific framework files found in this folder',
      recEmptyHint: 'Here are recommended starting points for this project:',
      recPacksTitle: 'Recommended Starter Packs',
      recSkillsTitle: 'Recommended Skills',
      enableRecommended: 'Enable all recommended',
      searchResults: 'Search results across library ({count})',
      showMore: 'Show more (+{count})',
      configToggle: 'Starter Prompt & Sync Settings',
      promptSection: 'Starter Prompt & Persistent Rules',
      promptNone: 'No Starter Prompt',
      customPromptPh: 'Write project-specific instructions',
      previewCtx: 'Preview Context',
      hidePreview: 'Hide Preview',
      targetsTitle: 'Sync Targets (Cross-IDE)',
      rulesTitle: 'Managed Root Rules Files',
      rulesHint: 'Updates only inside managed comment markers; manual content stays untouched',
      autoInject: 'Auto-inject context at conversation start',
      gitExclude: 'Exclude synced folders locally via .git/info/exclude',
      dockSummary: '{skills} active · {targets} target(s)',
      unsaved: 'Unsaved changes',
      copyCtx: 'Copy Context',
      copied: 'Copied to clipboard',
      apply: 'Apply to Project',
      applying: 'Applying',
      applied: 'Synced {count} skill(s) to {targets}',
      gitTitle: 'Import from GitHub / Git URL',
      gitHint: 'Supports full HTTPS URLs, subpaths, or owner/repo shorthand',
      gitUrlPh: 'https://github.com/owner/repo or owner/repo',
      filterPh: 'Filter skill name (optional)',
      groupPh: 'Group name (e.g. ui-design)',
      overwrite: 'Overwrite if exists',
      importGit: 'Import from Git',
      importing: 'Importing',
      customTitle: 'Create or Paste a Custom Skill',
      modeStructured: 'Structured Form',
      modeRaw: 'Paste SKILL.md',
      slugPh: 'Skill slug (kebab-case)',
      descPh: 'Short description of when to use this skill',
      notePh: 'Optional note',
      bodyPh: 'Markdown instructions',
      saveSkill: 'Save to Library',
      localTitle: 'Import from Local Folder or Machine Skills',
      localPh: 'Local folder path containing SKILL.md',
      importLocal: 'Import Folder',
      globalFound: 'Skills found on this machine:',
      importOne: 'Add to Library',
      inLibrary: 'In Library',
      libraryDir: 'Central library folder',
      promptsTitle: 'Saved Starter Prompts',
      newPrompt: 'New Prompt',
      promptTitlePh: 'Prompt title',
      promptTextPh: 'Starter instructions and rules',
      savePrompt: 'Save Prompt',
      edit: 'Edit',
      del: 'Delete',
      confirmDel: 'Confirm?',
      libTitle: 'Library Skills ({count})',
      rescan: 'Rescan',
      back: 'Back',
      saveRaw: 'Save Changes',
      exportTitle: 'Export Full Library Bundle',
      exportHint: 'Packages all skills, starter prompts, and presets into one portable JSON file',
      exportBtn: 'Download Bundle (JSON)',
      importTitle: 'Import Bundle from Another Machine',
      importHint: 'Select a previously exported JSON bundle file',
      importBtn: 'Choose Bundle JSON & Import',
      setupTitle: 'Install on VS Code, Cursor & Other PCs',
      setupHint: 'Copyable commands to set up on another machine or IDE',
      copiedCmd: 'Command copied',
    },
  };

  const GROUPS = {
    ar: {
      marketing: 'التسويق والنمو',
      'brand-identity': 'الهوية والعلامة التجارية',
      'ui-design': 'تصميم الواجهات',
      frontend: 'الواجهات الأمامية',
      backend: 'الخلفية والـ APIs',
      database: 'قواعد البيانات والبيانات',
      architecture: 'المعمارية والأنظمة',
      devops: 'البنية التحتية والسحابة',
      security: 'الأمان وما قبل الإطلاق',
      testing: 'الاختبار والمتصفح',
      superpowers: 'حزمة Superpowers',
      workflow: 'سير العمل والبحث',
      'reverse-engineering': 'الهندسة العكسية (REA)',
      custom: 'مهارات مخصصة',
      imported: 'مهارات مستوردة',
    },
    en: {
      marketing: 'Marketing & Growth',
      'brand-identity': 'Brand & Identity',
      'ui-design': 'UI & Design',
      frontend: 'Frontend',
      backend: 'Backend & APIs',
      database: 'Data & Databases',
      architecture: 'Architecture',
      devops: 'DevOps & Cloud',
      security: 'Security & Pre-Launch',
      testing: 'Testing & Browser',
      superpowers: 'Superpowers Suite',
      workflow: 'Workflow & Research',
      'reverse-engineering': 'Reverse Engineering',
      custom: 'Custom Skills',
      imported: 'Imported Skills',
    },
  };

  const TARGETS = [
    { key: 'agents', dir: '.agents/skills', ar: 'ZadLoop وCodex وAGY', en: 'ZadLoop, Codex & AGY' },
    { key: 'claude', dir: '.claude/skills', ar: 'Claude Code', en: 'Claude Code' },
    { key: 'github', dir: '.github/skills', ar: 'VS Code Copilot', en: 'VS Code Copilot' },
    { key: 'cursor', dir: '.cursor/skills', ar: 'Cursor', en: 'Cursor IDE' },
  ];

  const RULES = [
    { key: 'AGENTS.md', ar: 'ملف قواعد الوكلاء', en: 'Agent rules file' },
    { key: 'CLAUDE.md', ar: 'ملف قواعد Claude Code', en: 'Claude Code rules' },
  ];

  const SIDEBAR_TRACKS = [
    { id: 'marketing-brand', ar: 'الأعمال والتصميم', en: 'Business & Design', groups: ['business', 'design', 'marketing', 'brand-identity'] },
    { id: 'engineering', ar: 'البناء والصيانة', en: 'Build & Maintain', groups: ['engineering', 'data', 'infrastructure', 'quality', 'security', 'frontend', 'backend', 'database', 'architecture', 'devops', 'superpowers'] },
    { id: 'design-quality', ar: 'الوكلاء والإنتاجية', en: 'Agents & Productivity', groups: ['agent-workflow', 'productivity', 'ui-design', 'testing', 'workflow', 'reverse-engineering'] },
    { id: 'other', ar: 'مخصصة وأخرى', en: 'Custom & Other', groups: ['custom', 'imported'] },
  ];

  const MARKETING_SUBTOPICS = [
    { id: 'strategy', ar: 'الاستراتيجية والأبحاث', en: 'Strategy & Research', slugs: ['product-marketing', 'customer-research', 'competitor-profiling', 'competitors', 'reverse-engineer-marketing', 'marketing-plan', 'marketing-council', 'marketing-ideas', 'marketing-psychology', 'marketing-loops', 'offers', 'pricing', 'launch'] },
    { id: 'content', ar: 'المحتوى والكتابة', en: 'Content & Copy', slugs: ['copywriting', 'copy-editing', 'content-strategy', 'emails', 'cold-email', 'sms', 'lead-magnets', 'image', 'video'] },
    { id: 'acquisition', ar: 'الإعلانات والسوشيال', en: 'Ads & Social', slugs: ['ads', 'ad-creative', 'social', 'influencer-marketing', 'community-marketing', 'co-marketing', 'public-relations', 'events', 'directory-submissions', 'aso'] },
    { id: 'seo-cro', ar: 'SEO والتحويل', en: 'SEO & CRO', slugs: ['seo-audit', 'ai-seo', 'programmatic-seo', 'site-architecture', 'link-building', 'schema', 'cro', 'signup', 'onboarding', 'popups', 'paywalls'] },
    { id: 'growth-sales', ar: 'التحليل والنمو والمبيعات', en: 'Analytics & Sales', slugs: ['analytics', 'conversion-tracking', 'attribution', 'ab-testing', 'churn-prevention', 'referrals', 'free-tools', 'prospecting', 'revops', 'sales-enablement'] },
  ];

  const PRESET_META = {
    'brand-identity-studio': { track: 'marketing', ar: 'تأسيس الاسم والهوية البصرية والصوت ودليل البراند', en: 'Naming, visual direction, brand voice & style guide' },
    'marketing-research-strategy': { track: 'marketing', ar: 'دراسة السوق والعملاء والمنافسين وخطة التسويق والعروض', en: 'Customer research, competitors, positioning & plan' },
    'marketing-content-ads': { track: 'marketing', ar: 'كتابة الصفحات والمحتوى والسوشيال والإعلانات والإيميلات', en: 'Landing copy, content, social, paid ads & email flows' },
    'marketing-seo-cro': { track: 'marketing', ar: 'فحص SEO والبحث بالذكاء الاصطناعي ورفع التحويل والتسعير', en: 'SEO, AI search, CRO, analytics, A/B tests & pricing' },
    'web-full': { track: 'dev', ar: 'من التخطيط وتصميم الواجهات حتى الاختبار والتحقق', en: 'Planning, frontend design, Playwright testing & verification' },
    'ui-polish': { track: 'dev', ar: 'إزالة القوالب النمطية وصقل التصميم والهوية البصرية', en: 'Strip AI slop and craft a sharper custom interface' },
    'debug-pack': { track: 'dev', ar: 'تشخيص جذري للأعطال مع اختبارات وتحقق قبل الإغلاق', en: 'Root-cause debugging, TDD & completion verification' },
    'superpowers-core': { track: 'dev', ar: 'سير عمل هندسي متكامل: تخطيط وTDD ومراجعة كود', en: 'Full engineering workflow: planning, TDD & code review' },
    'pre-launch-audit': { track: 'dev', ar: 'مراجعة أمان شاملة (15 بند Read-Only) قبل الإطلاق', en: '15-point read-only security review before going live' },
    'clean-fast': { track: 'dev', ar: 'جلسة خفيفة بدون حقن مهارات أو قواعد إضافية', en: 'Lightweight session with zero injected skills' },
  };

  const hasArabicText = (text) => /[\\u0600-\\u06FF]/.test(String(text || ''));

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICON_DEFS = {
    layers: [['rect', { x: 3, y: 4, width: 18, height: 6, rx: 1.5 }], ['rect', { x: 3, y: 14, width: 8, height: 6, rx: 1.5 }], ['rect', { x: 14, y: 14, width: 7, height: 6, rx: 1.5 }]],
    folder: [['path', { d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' }]],
    plus: [['path', { d: 'M12 5v14M5 12h14' }]],
    fileText: [['path', { d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z' }], ['path', { d: 'M14 3v5h5M9 13h6M9 17h4' }]],
    book: [['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z' }], ['path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }]],
    portable: [['rect', { x: 3, y: 4, width: 18, height: 6, rx: 1.5 }], ['rect', { x: 3, y: 14, width: 18, height: 6, rx: 1.5 }]],
    search: [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'm20 20-3.5-3.5' }]],
    check: [['path', { d: 'm5 12.5 4.2 4.2L19 7' }]],
    x: [['path', { d: 'M18 6 6 18M6 6l12 12' }]],
    edit: [['path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z' }]],
    sliders: [['path', { d: 'M4 6h16M4 12h16M4 18h16' }], ['circle', { cx: 8, cy: 6, r: 2 }], ['circle', { cx: 15, cy: 12, r: 2 }], ['circle', { cx: 10, cy: 18, r: 2 }]],
    star: [['path', { d: 'M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z' }]],
    chevron: [['path', { d: 'm9 6 6 6-6 6' }]],
  };

  function el(tag, attrs, ...children) {
    const svgTags = new Set(['svg', 'path', 'rect', 'circle']);
    const isSvg = svgTags.has(tag);
    const node = isSvg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'className') node.setAttribute('class', String(v));
        else if (k === 'value' && (tag === 'input' || tag === 'select' || tag === 'textarea')) node.value = String(v);
        else if (k === 'onClick') node.addEventListener('click', v);
        else if (k === 'onKeydown') node.addEventListener('keydown', v);
        else if (k === 'onInput') node.addEventListener('input', v);
        else if (k === 'onChange') node.addEventListener('change', v);
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  }

  function svgIcon(name, size, extraClass) {
    const shapes = ICON_DEFS[name] || ICON_DEFS.layers;
    return el(
      'svg',
      {
        viewBox: '0 0 24 24',
        width: size || 15,
        height: size || 15,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 1.65,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
        className: extraClass || null,
      },
      ...shapes.map(([t, a]) => el(t, a)),
    );
  }

  const vscodeApi = BOOT.mode === 'vscode' && typeof acquireVsCodeApi === 'function'
    ? acquireVsCodeApi()
    : null;
  const pendingRpc = new Map();
  let rpcSeq = 0;

  if (vscodeApi) {
    window.addEventListener('message', (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg.id !== 'number') return;
      const entry = pendingRpc.get(msg.id);
      if (!entry) return;
      pendingRpc.delete(msg.id);
      if (msg.ok) entry.resolve(msg.data);
      else entry.reject(new Error(msg.error || 'Operation failed'));
    });
  }

  async function apiGet(path) {
    const r = await fetch(path, { cache: 'no-store' });
    const d = await r.json();
    if (!r.ok || d?.ok === false) throw new Error(d?.error || ('HTTP ' + r.status));
    return d;
  }

  async function apiPost(path, body) {
    const r = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const d = await r.json();
    if (!r.ok || d?.ok === false) throw new Error(d?.error || ('HTTP ' + r.status));
    return d;
  }

  let demo = BOOT.demoData ? structuredClone(BOOT.demoData) : null;
  const demoProjects = new Map();
  function demoOp(op,p) {
    if(op==='state') { if(p.cwd && p.cwd!==demo.projectRoot) { demo.projectRoot=p.cwd;demo.project={...demo.project,projectRoot:p.cwd,enabledSkills:[],customPrompt:'',configured:false}; } return structuredClone(demo); }
    if(op==='setFavorite') {const set=new Set(demo.favoriteSkills);p.favorite?set.add(p.slug):set.delete(p.slug);demo.favoriteSkills=[...set];demo.librarySkills=demo.librarySkills.map(s=>({...s,favorite:set.has(s.slug)}));return {favoriteSkills:demo.favoriteSkills};}
    if(op==='apply') {demo.project={...demo.project,...p,configured:true}; demo.diskState.targets=Object.fromEntries(demo.availableTargets.map(key=>[key,{managedSkills:p.syncTargets.includes(key)?p.enabledSkills:[],unmanagedSkills:[],dirSkills:p.syncTargets.includes(key)?p.enabledSkills:[]}]));
      demoProjects.set(p.projectRoot,{projectRoot:p.projectRoot,title:p.projectRoot.split('/').pop(),skillCount:p.enabledSkills.length,syncTargets:p.syncTargets});demo.savedProjects=[...demoProjects.values()];
      return {projectRoot:p.projectRoot,syncResult:{synced:p.enabledSkills,syncedTargets:p.syncTargets}};}
    if(op==='readSkill') {const s=demo.librarySkills.find(s=>s.slug===p.slug);if(!s) throw Error('Unknown skill');return {skill:{...s,rawMarkdown:['---','name: '+s.slug,'description: '+s.description,'---','','Metadata-only browser preview; full SKILL.md available in the installed library.'].join(String.fromCharCode(10)),meta:{group:s.group,note:s.note||''}}};}
    if(op==='savePrompt') {const prompt={id:p.id||'demo-'+Date.now(),title:p.title,text:p.text};demo.prompts=demo.prompts.filter(x=>x.id!==prompt.id).concat(prompt);return {prompt};}
    if(op==='deletePrompt') {demo.prompts=demo.prompts.filter(x=>x.id!==p.id);return {};}
    if(op==='savePreset') {const preset={id:p.id||'demo-'+Date.now(),title:p.title,skills:p.skills,promptId:p.promptId};demo.presets=demo.presets.filter(x=>x.id!==preset.id).concat(preset);return {preset};}
    throw Error('Browser demo: this operation requires the installed local Skills Hub. No real files are changed.');
  }
  function callOp(op, payload) {
    if(demo) return Promise.resolve().then(()=>demoOp(op,payload||{}));
    if (vscodeApi) {
      return new Promise((resolve, reject) => {
        const id = ++rpcSeq;
        pendingRpc.set(id, { resolve, reject });
        vscodeApi.postMessage({ id, op, payload: payload || {} });
      });
    }
    switch (op) {
      case 'state': {
        const qs = new URLSearchParams();
        if (payload?.cwd) qs.set('cwd', payload.cwd);
        return apiGet('/plugins/skills-hub/state?' + qs.toString());
      }
      case 'readSkill':
        return apiGet('/plugins/skills-hub/skills/read?slug=' + encodeURIComponent(payload.slug));
      case 'apply':
        return apiPost('/plugins/skills-hub/project/apply', payload);
      case 'createSkill':
        return apiPost('/plugins/skills-hub/skills/create', payload);
      case 'importGit':
        return apiPost('/plugins/skills-hub/skills/import-git', payload);
      case 'importLocal':
        return apiPost('/plugins/skills-hub/skills/import-local', payload);
      case 'setFavorite':
        return apiPost('/plugins/skills-hub/skills/favorite', payload);
      case 'deleteSkill':
        return apiPost('/plugins/skills-hub/skills/delete', payload);
      case 'savePrompt':
        return apiPost('/plugins/skills-hub/prompts/save', payload);
      case 'deletePrompt':
        return apiPost('/plugins/skills-hub/prompts/delete', payload);
      case 'savePreset':
        return apiPost('/plugins/skills-hub/presets/save', payload);
      case 'exportBundle':
        return apiGet('/plugins/skills-hub/bundle/export');
      case 'importBundle':
        return apiPost('/plugins/skills-hub/bundle/import', payload);
      default:
        return Promise.reject(new Error('Unsupported operation: ' + op));
    }
  }

  const state = {
    lang: BOOT.initialLang,
    tab: 'home',
    discoveryStatus: 'all',
    theme: 'dark',
    data: null,
    activeCwd: BOOT.initialCwd || '',
    selectedSkills: [],
    promptId: 'new-project',
    customPrompt: '',
    autoInject: true,
    gitExclude: true,
    syncTargets: ['agents'],
    rulesFiles: [],
    activeView: 'presets',
    mktSubtopic: 'all',
    skillPageLimit: 40,
    libGroup: 'all',
    libSource: 'all',
    libLicense: 'all',
    reviewOpen: false,
    savingProject: false,
    libFavOnly: false,
    libPageLimit: 40,
    configOpen: false,
    showPresetForm: false,
    presetTitle: '',
    showPreview: false,
    customMode: 'structured',
    gitOverwrite: false,
    customOverwrite: false,
    portableOverwrite: false,
    editPromptId: '',
    confirmDeletePromptId: '',
    viewingSlug: '',
    confirmDeleteSkill: '',
  };

  const t = (key, params) => {
    let out = (DICT[state.lang] && DICT[state.lang][key]) || DICT.en[key] || key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        out = out.replaceAll('{' + k + '}', String(v));
      }
    }
    return out;
  };
  const labelOf = (item) => (state.lang === 'en' && item.titleEn ? item.titleEn : item.title);
  const groupLabel = (g) => state.data?.catalog?.categories?.[g]?.[state.lang === 'ar' ? 1 : 0] || (GROUPS[state.lang] && GROUPS[state.lang][g]) || g;
  const subcategoryLabel = (g) => state.lang === 'ar' ? state.data?.catalog?.subtitles?.[g] || g : g;
  function matchesCatalogSkill(skill, query, categoryLabel, subcategoryLabel) {
    const fields = [skill.slug, skill.name, skill.description, skill.group, skill.originalGroup, categoryLabel, skill.catalogSubcategory, subcategoryLabel, skill.sourceLabel, skill.sourceCommit, skill.sourcePath, skill.license, skill.note]
      .filter(Boolean).join(' ').normalize('NFKD').toLowerCase().replace(/[\\u064B-\\u065F]/g, '');
    return query.normalize('NFKD').toLowerCase().replace(/[\\u064B-\\u065F]/g, '').split(/\\s+/).filter(Boolean).every((term) => fields.includes(term));
  }

  const matchesSkill = (s, q) => matchesCatalogSkill(s,q,groupLabel(s.group),subcategoryLabel(s.catalogSubcategory));

  const $ = (id) => document.getElementById(id);

  function showBanner(kind, text) {
    const b = $('sk-banner');
    b.className = 'skhub-banner ' + (kind === 'ok' ? 'is-ok' : 'is-err');
    b.replaceChildren(el('bdi', { dir: 'auto' }, String(text ?? '')));
    b.hidden = false;
  }

  function clearBanner() {
    $('sk-banner').hidden = true;
  }

  function makeSwitch(checked, label, onChange) {
    const btn = el(
      'button',
      {
        type: 'button',
        role: 'switch',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        className: 'skhub-switch',
      },
      el('span', { className: 'skhub-switch-thumb' }),
    );
    const row = el(
      'div',
      {
        className: 'skhub-switch-row',
        onClick: () => {
          const next = !checked;
          onChange(next);
        },
      },
      btn,
      el('span', { style: { fontSize: '12.5px', color: 'var(--dsw-alias-label-secondary)' } }, label),
    );
    return row;
  }

  function buildLiveContextText() {
    const data = state.data;
    const prompts = data?.prompts || [];
    const bySlug = new Map((data?.librarySkills || []).map((s) => [s.slug, s]));
    const chosenPrompt = state.customPrompt.trim() || (prompts.find((p) => p.id === state.promptId)?.text || '');
    const primaryDir = (TARGETS.find((d) => d.key === state.syncTargets[0]) || TARGETS[0]).dir;
    const lines = ['<project_skills_and_rules>'];
    if (state.activeCwd) lines.push('Project root: ' + state.activeCwd);
    if (state.selectedSkills.length > 0) {
      lines.push('Active project skills synced in \`' + primaryDir + '/\`:');
      for (const slug of state.selectedSkills) {
        const info = bySlug.get(slug);
        lines.push('- \`' + slug + '\`' + (info?.description ? ': ' + info.description : ''));
      }
      lines.push('Follow applicable active skills by loading them with the \`skill\` tool or reading \`' + primaryDir + '/<name>/SKILL.md\` before acting.');
    }
    if (chosenPrompt) lines.push('', 'Project starter instructions:', chosenPrompt);
    lines.push('</project_skills_and_rules>');
    return lines.join('\\n');
  }

  async function doCopy(text, okMsg) {
    if (vscodeApi) {
      await callOp('copyText', { text });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
    showBanner('ok', okMsg);
  }

  function applyLocaleStatic() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $('sk-lang-btn').textContent = state.lang === 'ar' ? 'EN' : 'AR';
    if ($('sk-theme-btn')) {
      $('sk-theme-btn').textContent = state.theme === 'dark' ? 'Light' : 'Dark';
    }
    $('sk-hdr-title').textContent = t('title');
    $('sk-hdr-sub').textContent = t('subtitle');
    $('inp-path').placeholder = t('pathPh');
    if ($('btn-browse')) $('btn-browse').textContent = t('browse');
    $('btn-load-path').textContent = t('load');
    $('inp-search').placeholder = t('searchPh');
    $('lbl-config-toggle').textContent = t('configToggle');
    $('lbl-prompt-section').textContent = t('promptSection');
    $('btn-toggle-preview').textContent = state.showPreview ? t('hidePreview') : t('previewCtx');
    $('inp-custom-prompt').placeholder = t('customPromptPh');
    $('lbl-targets').textContent = t('targetsTitle');
    $('lbl-rules').textContent = t('rulesTitle');
    $('lbl-rules-hint').textContent = t('rulesHint');
    $('btn-copy-context').textContent = t('copyCtx');
    $('btn-apply-project').textContent = state.reviewOpen ? t('apply') : t('review');
    $('btn-cancel-review').textContent = t('cancel');
    $('lbl-git-title').textContent = t('gitTitle');
    $('lbl-git-hint').textContent = t('gitHint');
    $('lbl-source-directory').textContent = t('sourcesTitle');
    $('lbl-source-hint').textContent = t('sourcesHint');
    $('inp-git-url').placeholder = t('gitUrlPh');
    $('inp-git-filter').placeholder = t('filterPh');
    $('inp-git-group').placeholder = t('groupPh');
    $('btn-import-git').textContent = t('importGit');
    $('lbl-custom-title').textContent = t('customTitle');
    $('btn-mode-structured').textContent = t('modeStructured');
    $('btn-mode-raw').textContent = t('modeRaw');
    $('inp-custom-slug').placeholder = t('slugPh');
    $('inp-custom-desc').placeholder = t('descPh');
    $('inp-custom-body').placeholder = t('bodyPh');
    $('inp-custom-group').placeholder = t('groupPh');
    $('inp-custom-note').placeholder = t('notePh');
    $('btn-save-custom').textContent = t('saveSkill');
    $('lbl-local-title').textContent = t('localTitle');
    $('inp-local-path').placeholder = t('localPh');
    $('btn-import-local').textContent = t('importLocal');
    $('lbl-prompts-title').textContent = t('promptsTitle');
    $('btn-new-prompt').textContent = t('newPrompt');
    $('inp-prompt-title').placeholder = t('promptTitlePh');
    $('inp-prompt-text').placeholder = t('promptTextPh');
    $('btn-save-prompt').textContent = t('savePrompt');
    $('btn-rescan-lib').textContent = t('rescan');
    $('inp-lib-search').placeholder = t('searchPh');
    $('btn-lib-back').textContent = t('back');
    $('btn-save-viewed').textContent = t('saveRaw');
    $('lbl-export-title').textContent = t('exportTitle');
    $('lbl-export-hint').textContent = t('exportHint');
    $('btn-export-bundle').textContent = t('exportBtn');
    $('lbl-import-title').textContent = t('importTitle');
    $('lbl-import-hint').textContent = t('importHint');
    $('btn-import-bundle').textContent = t('importBtn');
    $('lbl-setup-title').textContent = t('setupTitle');
    $('lbl-setup-hint').textContent = t('setupHint');
  }

  const lx = (en, ar) => state.lang === 'ar' ? ar : en;
  const pageIds = ['home','project','add','library','sync','prompts','portable'];
  function navigate(id) {
    clearBanner();
    state.tab = id;
    if (id === 'sync') { state.configOpen = true; state.reviewOpen = false; }
    renderNav(); renderDynamicSections(); window.scrollTo(0,0);
  }
  function renderNav() {
    const tabs = [
      ['home','layers',lx('Overview','نظرة عامة'),null],
      ['add','plus',lx('Discover','اكتشف'),null],
      ['library','book',lx('My library','مكتبتي'),state.data?.librarySkills?.length || 0],
      ['project','folder',lx('Projects','المشاريع'),null],
      ['sync','portable',lx('Sync','المزامنة'),null],
      ['prompts','fileText',lx('Prompts','القوالب'),null],
      ['portable','portable',lx('Settings','الإعدادات'),null],
    ];
    $('sk-nav').replaceChildren(...tabs.map(([id,ic,label,cnt])=>el('button',{type:'button',role:'tab','aria-selected':String(state.tab===id),className:'skhub-tab'+(state.tab===id?' is-active':''),onClick:()=>navigate(id)},svgIcon(ic,15),label,cnt===null?null:el('span',{className:'skhub-muted skhub-num'},String(cnt)))));
    for(const id of pageIds) $('panel-'+id).hidden=state.tab!==id;
    $('sk-dock').hidden=!['project','sync'].includes(state.tab);
    $(state.tab==='sync'?'sk-sync-config-slot':'sk-project-config-slot').append($('sk-config-card'));
  }

  function renderProductShell(data, skills) {
    const action = (label, id, primary=false) => el('button',{type:'button',className:'skhub-btn'+(primary?' skhub-btn-primary':''),onClick:()=>navigate(id)},label);
    const stats = [[skills.length,lx('Library skills','مهارات المكتبة')],[(data.favoriteSkills||[]).length,lx('Favorites','المفضلة')],[(data.savedProjects||[]).length,lx('Saved projects','المشاريع المحفوظة')],[(data.catalog?.curated?.sources||[]).length,lx('Reviewed candidates & references','مصادر مرشحة ومراجع')]];
    $('sk-home-hero').replaceChildren(el('section',{className:'skhub-product-hero'},el('div',null,el('div',{className:'skhub-step'},lx('YOUR AI TOOLKIT','أدوات الذكاء الاصطناعي الخاصة بك')),el('h1',null,lx('One skill library. Every project.','مكتبة مهارات واحدة لكل مشروع')),el('p',null,lx('Discover the right skills, build focused project presets, and review what changes before syncing to your editors.','اكتشف المهارات المناسبة، جهّز مشروعك، وراجع التغييرات قبل مزامنة المحررات.')),action(lx('Open project workspace','افتح مساحة المشروع'),'project',true)),el('div',{className:'skhub-hero-stat'},...stats.map(([n,label])=>el('div',null,el('strong',null,String(n)),el('span',null,label))))));
    const items = [
      ['01',lx('Discover sources','اكتشف المصادر'),lx('Explore curated candidates and import only a specific skill you trust.','استكشف المصادر المرشحة واستورد المهارة المحددة بعد مراجعتها.'),'add'],
      ['02',lx('Build your toolkit','جهّز مكتبتك'),lx('Search, filter, favorite and manage your local skills.','ابحث وصفّ المهارات وأضفها للمفضلة.'),'library'],
      ['03',lx('Set up a project','جهّز مشروعاً'),lx('Choose a folder, select skills and keep your custom starter instructions.','اختر المجلد والمهارات وحافظ على تعليماتك.'),'project'],
      ['04',lx('Review & sync','راجع وزامن'),lx('Choose editors, review additions and removals, then confirm.','اختر المحررات وراجع الإضافات والحذف ثم أكد.'),'sync'],
    ];
    $('sk-home-actions').replaceChildren(...items.map(([n,title,desc,id])=>el('article',{className:'skhub-feature-card'},el('span',{className:'skhub-step'},n+' / DSH'),el('h3',null,title),el('p',null,desc),action(lx('Open','افتح'),id))));
    const projects=data.savedProjects||[];
    $('sk-home-projects').replaceChildren(el('div',{className:'skhub-page-intro'},el('h2',null,lx('Saved projects','المشاريع المحفوظة')),action(lx('New or existing folder','مجلد جديد أو موجود'),'project')),
      ...(projects.length?projects.map(p=>el('div',{className:'skhub-list-row'},el('div',null,el('strong',null,p.title),el('div',{className:'skhub-muted'},el('bdi',{dir:'ltr'},p.projectRoot)),el('div',{className:'skhub-muted'},p.skillCount+' '+lx('skills','مهارة')+' · '+p.syncTargets.join(', '))),el('button',{type:'button',className:'skhub-btn',onClick:async()=>{if(projectDraftDirty() && !window.confirm(lx('Discard unsaved project changes?','تجاهل تغييرات المشروع غير المحفوظة؟')))return; await refreshState(p.projectRoot);navigate('project')}},lx('Open','افتح')))): [el('p',{className:'skhub-muted'},lx('Your projects appear here after the first reviewed sync.','تظهر مشاريعك هنا بعد أول مزامنة تمت مراجعتها.'))]));
    $('sk-project-next').replaceChildren(el('div',{className:'skhub-page-intro'},el('div',null,el('strong',null,lx('Ready to configure your editors?','جاهز لإعداد المحررات؟')),el('div',{className:'skhub-muted'},lx('Your selection stays intact as you switch pages.','تظل اختياراتك محفوظة أثناء التنقل.'))),action(lx('Continue to sync','متابعة إلى المزامنة'),'sync',true)));
    $('sk-sync-header').replaceChildren(el('div',{className:'skhub-page-intro'},el('div',null,el('h2',null,lx('Sync workspace','مزامنة مساحة العمل')),el('div',{className:'skhub-muted'},lx('Configure editor targets and review zero-surprise changes.','حدد المحررات وراجع التغييرات قبل تطبيقها.'))),action(lx('Back to project','عودة للمشروع'),'project')));
    $('sk-sync-summary').replaceChildren(el('strong',null, state.activeCwd||lx('No project loaded','لم يتم تحميل مشروع')),el('span',{className:'skhub-badge'},state.selectedSkills.length+' '+lx('selected skills','مهارة مختارة')),el('span',{className:'skhub-badge'},state.syncTargets.length+' '+lx('target editors','محررات')));
    $('sk-discover-header').replaceChildren(el('div',{className:'skhub-page-intro'},el('div',null,el('h2',null,lx('Discover skills','اكتشف المهارات')),el('div',{className:'skhub-muted'},lx('Curated sources are not approved installations. Search and review before importing.','المصادر المنتقاة ليست تثبيتات معتمدة؛ ابحث وراجع قبل الاستيراد.')))));
    if($('demo-notice')) $('demo-notice').textContent=lx('Interactive browser demo · changes stay in this tab; no real IDE or filesystem writes.','معاينة تفاعلية · التغييرات داخل هذه الصفحة فقط ولا تُكتب إلى الجهاز أو المحررات.');
  }
  function projectDraftDirty() {
    const p=state.data?.project;
    return Boolean(p && (JSON.stringify([...state.selectedSkills].sort())!==JSON.stringify([...(p.enabledSkills||[])].sort()) || (p.customPrompt||'')!==state.customPrompt || (p.promptId||'')!==state.promptId || JSON.stringify(p.syncTargets)!==JSON.stringify(state.syncTargets) || JSON.stringify(p.rulesFiles)!==JSON.stringify(state.rulesFiles) || (p.autoInject!==false)!==state.autoInject || (p.gitExclude!==false)!==state.gitExclude));
  }

  function renderDynamicSections() {
    const data = state.data || {};
    const skills = (data.librarySkills || []).map((s) => ({ ...s, originalGroup: s.group, group: s.catalogGroup || s.group }));
    renderProductShell(data,skills);
    const prompts = data.prompts || [];
    const presets = data.presets || [];
    const globalSkills = data.globalSkills || [];

    const nameParts = String(state.activeCwd || '').replace(/[\\\\/]+$/, '').split(/[\\\\/]/);
    const shortName = nameParts[nameParts.length - 1] || '';
    const chip = $('sk-project-chip');
    if (shortName) {
      chip.replaceChildren(svgIcon('folder', 13), el('bdi', { dir: 'ltr', className: 'skhub-mono' }, shortName));
      chip.hidden = false;
    } else {
      chip.hidden = true;
    }

    const badge = $('sk-configured-badge');
    badge.textContent = t('synced');
    badge.hidden = !data.project?.configured;

    const unm = $('sk-unmanaged');
    if (data.diskState?.unmanagedSkills?.length > 0) {
      unm.replaceChildren(
        t('unmanaged') + ' ',
        el('bdi', { dir: 'ltr', className: 'skhub-mono' }, data.diskState.unmanagedSkills.join(', ')),
      );
      unm.hidden = false;
    } else {
      unm.hidden = true;
    }

    const favoriteSkills = data.favoriteSkills || [];
    const favoriteSet = new Set(favoriteSkills);
    const skillsBySlug = new Map(skills.map((s) => [s.slug, s]));
    const selectedSet = new Set(state.selectedSkills);
    const counts = new Map();
    for (const s of skills) counts.set(s.group, (counts.get(s.group) || 0) + 1);

    const knownGroups = new Set(SIDEBAR_TRACKS.flatMap((tr) => tr.groups));
    const extraGroups = Array.from(counts.keys()).filter((g) => !knownGroups.has(g)).sort();
    const orderedTracks = SIDEBAR_TRACKS.map((tr) => {
      const list = tr.id === 'other' ? [...tr.groups, ...extraGroups] : tr.groups;
      const activeGroups = list.filter((g) => (counts.get(g) || 0) > 0);
      return { ...tr, activeGroups };
    }).filter((tr) => tr.activeGroups.length > 0);
    const orderedGroupKeys = orderedTracks.flatMap((tr) => tr.activeGroups);

    const selectedByGroup = new Map();
    for (const slug of state.selectedSkills) {
      const sk = skillsBySlug.get(slug);
      if (!sk) continue;
      selectedByGroup.set(sk.group, (selectedByGroup.get(sk.group) || 0) + 1);
    }

    const recommendations = data.recommendations || null;
    const detectedStack = recommendations?.detectedStack || [];
    const recSkills = recommendations?.recommendedSkills || [];
    const recPresets = recommendations?.recommendedPresets || [];
    $('sk-overview').replaceChildren(el('div', null, el('div', { className:'skhub-overview-kicker' }, 'DSH SKILLS HUB'), el('h2',{ className:'skhub-overview-title' },t('workspace')),el('div',{className:'skhub-overview-sub'},t('workspaceHint'))),
      el('div',{className:'skhub-overview-metrics'},...[['metricLibrary',skills.length],['metricActive',state.selectedSkills.length],['metricRecommended',recSkills.length]].map(([k,n])=>el('div',{className:'skhub-metric'},el('strong',null,String(n)),el('span',null,t(k))))));

    const isPresetActive = (p) => {
      const a = [...(p.skills || [])].sort().join(',');
      const b = [...state.selectedSkills].sort().join(',');
      return a === b && (state.customPrompt.trim() !== '' || (p.promptId || '') === (state.promptId || ''));
    };

    const switchView = (nextView) => {
      state.activeView = nextView;
      state.mktSubtopic = 'all';
      state.skillPageLimit = 40;
      renderDynamicSections();
    };

    const toggleSkill = (slug) => {
      state.selectedSkills = selectedSet.has(slug)
        ? state.selectedSkills.filter((s) => s !== slug)
        : [...state.selectedSkills, slug];
      renderDynamicSections();
    };

    const toggleFavorite = async (slug, currentFav) => {
      try {
        const res = await callOp('setFavorite', { slug, favorite: !currentFav });
        const nextFavs = Array.isArray(res.favoriteSkills) ? res.favoriteSkills : [];
        const nextSet = new Set(nextFavs);
        if (state.data) {
          state.data.favoriteSkills = nextFavs;
          state.data.librarySkills = (state.data.librarySkills || []).map((s) => ({ ...s, favorite: nextSet.has(s.slug) }));
        }
        renderDynamicSections();
      } catch (e) { showBanner('err', e.message); }
    };

    const applyPreset = (p) => {
      const avail = new Set(skills.map((s) => s.slug));
      state.selectedSkills = (p.skills || []).filter((s) => avail.has(s));
      if (!state.customPrompt.trim()) state.promptId = p.promptId || '';
      $('sel-prompt').value = state.promptId;
      renderDynamicSections();
    };

    const renderSkillCard = (sk, extraBadgeText) => {
      const checked = selectedSet.has(sk.slug);
      const descIsArabic = hasArabicText(sk.description);
      return el(
        'div',
        {
          role: 'checkbox',
          tabindex: '0',
          'aria-checked': checked ? 'true' : 'false',
          className: 'skhub-skill-item' + (checked ? ' is-checked' : ''),
          onClick: () => toggleSkill(sk.slug),
          onKeydown: (e) => {
            if (e.target !== e.currentTarget) return;
              if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              toggleSkill(sk.slug);
            }
          },
        },
        el(
          'div',
          { className: 'skhub-between', style: { flexWrap: 'nowrap', alignItems: 'flex-start', gap: '8px' } },
          el(
            'div',
            { className: 'skhub-row', style: { flex: 1, flexWrap: 'nowrap', alignItems: 'flex-start', minWidth: 0, gap: '8px' } },
            el('div', { style: { marginTop: '2px' } }, el('span', { className: 'skhub-check-box' }, checked ? svgIcon('check', 11) : null)),
            el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600, fontSize: '12.5px', lineHeight: '1.4', wordBreak: 'break-word' } }, sk.slug),
          ),
          el(
            'div',
            { className: 'skhub-row', style: { flexShrink: 0, gap: '4px', flexWrap: 'nowrap' } },
            extraBadgeText ? el('span', { className: 'skhub-badge' }, extraBadgeText) : null,
            el('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-ghost skhub-star-btn' + ((favoriteSet.has(sk.slug) || sk.favorite) ? ' is-fav' : ''),
              style: { padding: '2px 6px' },
              title: (favoriteSet.has(sk.slug) || sk.favorite) ? t('favRemove') : t('favAdd'),
              'aria-label': (favoriteSet.has(sk.slug) || sk.favorite) ? t('favRemove') : t('favAdd'),
              'aria-pressed': (favoriteSet.has(sk.slug) || sk.favorite) ? 'true' : 'false',
              onClick: (ev) => {
                ev.stopPropagation();
                void toggleFavorite(sk.slug, favoriteSet.has(sk.slug) || Boolean(sk.favorite));
              },
            }, svgIcon('star', 13)),
            el('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-ghost skhub-skill-edit-btn',
              style: { padding: '2px 6px' },
              title: t('edit'),
              'aria-label': t('edit'),
              onClick: async (ev) => {
                ev.stopPropagation();
                const res = await callOp('readSkill', { slug: sk.slug });
                state.viewingSlug = res.skill.slug;
                $('lbl-viewing-slug').textContent = res.skill.slug;
                $('inp-view-group').value = res.skill.meta?.group || 'custom';
                $('inp-view-note').value = res.skill.meta?.note || '';
                $('inp-view-raw').value = res.skill.rawMarkdown || '';
                state.tab = 'library';
                renderNav();
                renderDynamicSections();
              },
            }, svgIcon('edit', 13)),
          ),
        ),
        el('div', { className: 'skhub-skill-desc', dir: descIsArabic ? 'rtl' : 'ltr' }, sk.description),
        el('div', { className: 'skhub-skill-meta' },
          sk.catalogSubcategory ? el('span', { className: 'skhub-badge' }, subcategoryLabel(sk.catalogSubcategory)) : null,
          el('span', { className: 'skhub-muted', dir: 'auto' }, sk.sourceLabel || t('sourceUnknown')),
          sk.sourceCommit ? el('bdi', { dir:'ltr', className:'skhub-badge', title:sk.sourceCommit }, sk.sourceCommit.slice(0,7)) : null,
          el('span', { className: 'skhub-badge' + (sk.license ? '' : ' skhub-badge-warn') }, sk.license || t('licenseUnknown'))),
        sk.note ? el('span', { className: 'skhub-badge skhub-badge-warn', style: { alignSelf: 'flex-start' } }, sk.note) : null,
      );
    };

    const renderPresetCard = (p, reasonText) => {
      const meta = PRESET_META[p.id];
      const subtitle = reasonText || (meta ? (state.lang === 'ar' ? meta.ar : meta.en) : '');
      const skillList = p.skills || [];
      const visibleChips = skillList.slice(0, 5);
      const extraChips = Math.max(0, skillList.length - visibleChips.length);
      const active = isPresetActive(p);
      return el(
        'button',
        {
          type: 'button',
          className: 'skhub-preset-card' + (active ? ' is-active' : ''),
          onClick: () => applyPreset(p),
        },
        el(
          'div',
          { className: 'skhub-preset-top' },
          el('span', { className: 'skhub-preset-title' }, labelOf(p)),
          el(
            'span',
            { className: 'skhub-row', style: { gap: '4px', flexShrink: 0, flexWrap: 'nowrap' } },
            active ? el('span', { style: { color: 'var(--dsw-alias-state-business-primary)', display: 'inline-flex' } }, svgIcon('check', 14)) : null,
            el('span', { className: 'skhub-badge skhub-num' }, String(skillList.length)),
          ),
        ),
        subtitle ? el('div', { className: 'skhub-preset-sub' }, subtitle) : null,
        skillList.length > 0
          ? el(
              'div',
              { className: 'skhub-preset-chips' },
              ...visibleChips.map((slug) => el('span', { className: 'skhub-mini-chip skhub-mono' }, slug)),
              extraChips > 0 ? el('span', { className: 'skhub-mini-chip skhub-num' }, '+' + extraChips) : null,
            )
          : null,
      );
    };

    // Token Budget & Active Strip
    const selCount = state.selectedSkills.length;
    const budgetCls = selCount === 0 ? '' : selCount <= 8 ? ' is-optimal' : selCount <= 15 ? ' is-moderate' : ' is-heavy';
    const budgetLbl = selCount === 0
      ? t('budgetEmpty')
      : selCount <= 8
        ? t('budgetOptimal', { n: selCount })
        : selCount <= 15
          ? t('budgetModerate', { n: selCount })
          : t('budgetHeavy', { n: selCount });
    const visibleChips = state.selectedSkills.slice(0, 6);
    const hiddenChips = Math.max(0, selCount - visibleChips.length);

    $('sk-budget-bar').replaceChildren(
      el(
        'div',
        { className: 'skhub-row', style: { gap: '6px' } },
        el('span', { className: 'skhub-budget-pill skhub-num' + budgetCls }, budgetLbl),
        ...visibleChips.map((slug) =>
          el(
            'span',
            { className: 'skhub-active-chip' },
            el('bdi', { dir: 'ltr', className: 'skhub-mono' }, slug),
            el('button', {
              type: 'button',
              className: 'skhub-chip-x',
              'aria-label': slug,
              onClick: () => toggleSkill(slug),
            }, svgIcon('x', 11)),
          ),
        ),
        hiddenChips > 0
          ? el('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-ghost skhub-num',
              onClick: () => switchView('active'),
            }, '+' + hiddenChips)
          : null,
        selCount > 0
          ? el('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-ghost',
              onClick: () => { state.selectedSkills = []; renderDynamicSections(); },
            }, t('clearAll'))
          : null,
      ),
      detectedStack.length > 0
        ? el(
            'button',
            {
              type: 'button',
              className: 'skhub-filter-pill',
              onClick: () => {
                $('inp-search').value = '';
                switchView('recommended');
              },
            },
            el('span', { className: 'skhub-muted' }, t('detectedStack')),
            el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontSize: '11.5px' } }, detectedStack.slice(0, 3).map((d) => d.label).join(' · ')),
          )
        : null,
    );

    const q = $('inp-search').value.trim().toLowerCase();
    $('btn-clear-search').hidden = q === '';

    // Sidebar
    $('sk-sidebar').replaceChildren(
      el(
        'div',
        { className: 'skhub-nav-group' },
        el(
          'button',
          {
            type: 'button',
            className: 'skhub-nav-item' + (q === '' && state.activeView === 'favorites' ? ' is-active' : ''),
            onClick: () => { $('inp-search').value = ''; switchView('favorites'); },
          },
          el('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, svgIcon('star', 13, favoriteSkills.length > 0 ? 'skhub-star-icon is-fav' : 'skhub-star-icon'), el('span', null, t('viewFavorites'))),
          favoriteSkills.length > 0
            ? el('span', { className: 'skhub-nav-badge skhub-num' }, String(favoriteSkills.length))
            : el('span', { className: 'skhub-tab-count skhub-num' }, '0'),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'skhub-nav-item' + (q === '' && state.activeView === 'presets' ? ' is-active' : ''),
            onClick: () => { $('inp-search').value = ''; switchView('presets'); },
          },
          el('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, svgIcon('layers', 13), el('span', null, t('viewPresets'))),
          el('span', { className: 'skhub-tab-count skhub-num' }, String(presets.length)),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'skhub-nav-item' + (q === '' && state.activeView === 'active' ? ' is-active' : ''),
            onClick: () => { $('inp-search').value = ''; switchView('active'); },
          },
          el('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, svgIcon('check', 13), el('span', null, t('viewActive'))),
          selCount > 0
            ? el('span', { className: 'skhub-nav-badge skhub-num' }, String(selCount))
            : el('span', { className: 'skhub-tab-count skhub-num' }, '0'),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'skhub-nav-item' + (q === '' && state.activeView === 'recommended' ? ' is-active' : ''),
            onClick: () => { $('inp-search').value = ''; switchView('recommended'); },
          },
          el('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, svgIcon('sliders', 13), el('span', null, t('viewRecommended'))),
          el('span', { className: 'skhub-tab-count skhub-num' }, String(recSkills.length)),
        ),
      ),
      ...orderedTracks.map((tr) =>
        el(
          'div',
          { className: 'skhub-nav-group' },
          el('div', { className: 'skhub-nav-group-title' }, state.lang === 'ar' ? tr.ar : tr.en),
          ...tr.activeGroups.map((grp) => {
            const total = counts.get(grp) || 0;
            const grpSel = selectedByGroup.get(grp) || 0;
            return el(
              'button',
              {
                type: 'button',
                className: 'skhub-nav-item' + (q === '' && state.activeView === grp ? ' is-active' : ''),
                onClick: () => { $('inp-search').value = ''; switchView(grp); },
              },
              el('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, groupLabel(grp)),
              el(
                'span',
                { className: 'skhub-row', style: { gap: '4px', flexShrink: 0, flexWrap: 'nowrap' } },
                grpSel > 0 ? el('span', { className: 'skhub-nav-badge skhub-num' }, String(grpSel)) : null,
                el('span', { className: 'skhub-tab-count skhub-num' }, String(total)),
              ),
            );
          }),
        ),
      ),
    );

    // Main Pane Body
    const paneBody = $('sk-pane-body');
    if (q !== '') {
      const searchMatches = skills.filter((s) => matchesSkill(s,q)).sort((a,b) => Number(b.slug === q) - Number(a.slug === q) || Number(b.slug.startsWith(q)) - Number(a.slug.startsWith(q)));
      const shown = searchMatches.slice(0, state.skillPageLimit);
      const remaining = Math.max(0, searchMatches.length - shown.length);
      paneBody.replaceChildren(
        el(
          'div',
          { className: 'skhub-between' },
          el('span', { className: 'skhub-section-title' }, t('searchResults', { count: searchMatches.length })),
          el('button', {
            type: 'button',
            className: 'skhub-btn skhub-btn-ghost',
            onClick: () => { $('inp-search').value = ''; renderDynamicSections(); },
          }, t('clear')),
        ),
        searchMatches.length === 0
          ? el('div', { className: 'skhub-muted' }, t('noSkills'))
          : el('div', { className: 'skhub-skill-grid' }, ...shown.map((sk) => renderSkillCard(sk, groupLabel(sk.group)))),
        remaining > 0
          ? el('button', {
              type: 'button',
              className: 'skhub-btn',
              style: { alignSelf: 'center' },
              onClick: () => { state.skillPageLimit += 40; renderDynamicSections(); },
            }, t('showMore', { count: remaining }))
          : null,
      );
    } else if (state.activeView === 'favorites') {
      const favItems = skills.filter((s) => favoriteSet.has(s.slug) || s.favorite);
      const allFavsSelected = favItems.length > 0 && favItems.every((s) => selectedSet.has(s.slug));
      const anyFavSelected = favItems.some((s) => selectedSet.has(s.slug));
      paneBody.replaceChildren(
        el(
          'div',
          { className: 'skhub-between' },
          el('span', { className: 'skhub-section-title' }, svgIcon('star', 15, 'skhub-star-icon is-fav'), t('viewFavorites'), ' ', el('span', { className: 'skhub-muted skhub-num' }, '(' + favItems.length + ')')),
          favItems.length > 0
            ? el(
                'div',
                { className: 'skhub-row', style: { gap: '4px' } },
                !allFavsSelected
                  ? el('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-sm',
                      onClick: () => {
                        const add = favItems.map((x) => x.slug);
                        state.selectedSkills = Array.from(new Set([...state.selectedSkills, ...add]));
                        renderDynamicSections();
                      },
                    }, svgIcon('check', 13), t('enableFavorites'))
                  : null,
                anyFavSelected
                  ? el('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-ghost',
                      onClick: () => {
                        const rem = new Set(favItems.map((x) => x.slug));
                        state.selectedSkills = state.selectedSkills.filter((s) => !rem.has(s));
                        renderDynamicSections();
                      },
                    }, t('clear'))
                  : null,
              )
            : null,
        ),
        favItems.length === 0
          ? el(
              'div',
              { className: 'skhub-empty-box' },
              el('div', { style: { fontWeight: 600, fontSize: '13px' } }, t('favoritesEmptyTitle')),
              el('div', { className: 'skhub-muted', style: { maxWidth: '420px' } }, t('favoritesEmptyHint')),
              el('button', { type: 'button', className: 'skhub-btn skhub-btn-primary skhub-btn-sm', onClick: () => switchView('presets') }, t('browsePresets')),
            )
          : el('div', { className: 'skhub-skill-grid' }, ...favItems.map((sk) => renderSkillCard(sk, groupLabel(sk.group)))),
      );
    } else if (state.activeView === 'presets') {
      const mktPresets = presets.filter((p) => PRESET_META[p.id]?.track === 'marketing');
      const devPresets = presets.filter((p) => PRESET_META[p.id]?.track !== 'marketing');
      paneBody.replaceChildren(
        el(
          'div',
          { className: 'skhub-between' },
          el('span', { className: 'skhub-section-title' }, svgIcon('layers', 15), t('presets')),
          el('button', {
            type: 'button',
            className: 'skhub-btn skhub-btn-ghost',
            onClick: () => { state.showPresetForm = !state.showPresetForm; renderDynamicSections(); },
          }, svgIcon('plus', 13), t('savePreset')),
        ),
        state.showPresetForm
          ? el(
              'div',
              { className: 'skhub-row', style: { flexWrap: 'nowrap' } },
              el('input', {
                className: 'skhub-input',
                value: state.presetTitle,
                placeholder: t('presetNamePh'),
                onInput: (e) => { state.presetTitle = e.target.value; },
              }),
              el('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-primary skhub-btn-sm',
                onClick: async () => {
                  const title = state.presetTitle.trim();
                  if (!title) return;
                  try {
                    await callOp('savePreset', { title, skills: state.selectedSkills, promptId: state.promptId || null });
                    state.presetTitle = '';
                    state.showPresetForm = false;
                    await refreshState();
                  } catch (e) { showBanner('err', e.message); }
                },
              }, t('save')),
              el('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-sm',
                onClick: () => { state.showPresetForm = false; renderDynamicSections(); },
              }, t('cancel')),
            )
          : null,
        mktPresets.length > 0
          ? el(
              'div',
              { className: 'skhub-stack', style: { gap: '8px' } },
              el('div', { className: 'skhub-group-label' }, t('presetsMarketingTitle')),
              el('div', { className: 'skhub-presets-grid' }, ...mktPresets.map((p) => renderPresetCard(p))),
            )
          : null,
        devPresets.length > 0
          ? el(
              'div',
              { className: 'skhub-stack', style: { gap: '8px' } },
              el('div', { className: 'skhub-group-label' }, t('presetsDevTitle')),
              el('div', { className: 'skhub-presets-grid' }, ...devPresets.map((p) => renderPresetCard(p))),
            )
          : null,
      );
    } else if (state.activeView === 'active') {
      const activeItems = state.selectedSkills.map((slug) => skillsBySlug.get(slug)).filter(Boolean);
      paneBody.replaceChildren(
        el(
          'div',
          { className: 'skhub-between' },
          el('span', { className: 'skhub-section-title' }, svgIcon('check', 15), t('viewActive'), ' ', el('span', { className: 'skhub-muted skhub-num' }, '(' + activeItems.length + ')')),
          activeItems.length > 0
            ? el('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-ghost',
                onClick: () => { state.selectedSkills = []; renderDynamicSections(); },
              }, t('clearAll'))
            : null,
        ),
        activeItems.length === 0
          ? el(
              'div',
              { className: 'skhub-empty-box' },
              el('div', { style: { fontWeight: 600, fontSize: '13px' } }, t('activeEmptyTitle')),
              el('div', { className: 'skhub-muted', style: { maxWidth: '420px' } }, t('activeEmptyHint')),
              el(
                'div',
                { className: 'skhub-row', style: { marginTop: '4px' } },
                el('button', { type: 'button', className: 'skhub-btn skhub-btn-primary skhub-btn-sm', onClick: () => switchView('presets') }, t('browsePresets')),
                counts.has('marketing')
                  ? el('button', { type: 'button', className: 'skhub-btn skhub-btn-sm', onClick: () => switchView('marketing') }, t('browseMarketing'))
                  : null,
              ),
            )
          : el('div', { className: 'skhub-skill-grid' }, ...activeItems.map((sk) => renderSkillCard(sk, groupLabel(sk.group)))),
      );
    } else if (state.activeView === 'recommended') {
      const recSkillObjects = recSkills.map((r) => ({ rec: r, skill: skillsBySlug.get(r.slug) })).filter((x) => Boolean(x.skill));
      const recPresetObjects = recPresets.map((rp) => ({ rp, preset: presets.find((p) => p.id === rp.id) })).filter((x) => Boolean(x.preset));
      paneBody.replaceChildren(
        detectedStack.length > 0
          ? el(
              'div',
              { className: 'skhub-row' },
              el('span', { className: 'skhub-muted' }, t('detectedStack')),
              ...detectedStack.map((st) => el('span', { className: 'skhub-badge' }, st.label)),
            )
          : el(
              'div',
              { className: 'skhub-stack', style: { gap: '2px' } },
              el('div', { style: { fontWeight: 600, fontSize: '12.5px' } }, t('recEmptyTitle')),
              el('div', { className: 'skhub-muted' }, t('recEmptyHint')),
            ),
        recPresetObjects.length > 0
          ? el(
              'div',
              { className: 'skhub-stack', style: { gap: '8px' } },
              el('div', { className: 'skhub-group-label' }, t('recPacksTitle')),
              el('div', { className: 'skhub-presets-grid' }, ...recPresetObjects.map(({ rp, preset }) => renderPresetCard(preset, state.lang === 'ar' ? rp.reasonAr : rp.reasonEn))),
            )
          : null,
        recSkillObjects.length > 0
          ? el(
              'div',
              { className: 'skhub-stack', style: { gap: '8px' } },
              el(
                'div',
                { className: 'skhub-between' },
                el('div', { className: 'skhub-group-label' }, t('recSkillsTitle')),
                el('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-sm',
                  onClick: () => {
                    const add = recSkillObjects.map((x) => x.skill.slug);
                    state.selectedSkills = Array.from(new Set([...state.selectedSkills, ...add]));
                    renderDynamicSections();
                  },
                }, svgIcon('check', 13), t('enableRecommended')),
              ),
              el('div', { className: 'skhub-skill-grid' }, ...recSkillObjects.map(({ rec, skill }) => renderSkillCard(skill, rec.reason))),
            )
          : null,
      );
    } else {
      const groupSkills = skills.filter((s) => s.group === state.activeView);
      const subtopics = [...new Set(groupSkills.map((s) => s.catalogSubcategory).filter(Boolean))].sort();
      const viewItems = state.mktSubtopic === 'all' ? groupSkills : groupSkills.filter((s) => s.catalogSubcategory === state.mktSubtopic);
      const shown = viewItems.slice(0, state.skillPageLimit);
      const remaining = Math.max(0, viewItems.length - shown.length);
      const anySelected = viewItems.some((s) => selectedSet.has(s.slug));

      paneBody.replaceChildren(
        el(
          'div',
          { className: 'skhub-between' },
          el('span', { className: 'skhub-section-title' }, groupLabel(state.activeView), ' ', el('span', { className: 'skhub-muted skhub-num' }, '(' + viewItems.length + ')')),
          el(
            'div',
            { className: 'skhub-row', style: { gap: '4px' } },
            viewItems.length > 0 && viewItems.length <= 8
              ? el('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-ghost',
                  onClick: () => {
                    state.selectedSkills = Array.from(new Set([...state.selectedSkills, ...viewItems.map((x) => x.slug)]));
                    renderDynamicSections();
                  },
                }, t('selectAll'))
              : null,
            anySelected
              ? el('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-ghost',
                  onClick: () => {
                    const rem = new Set(viewItems.map((x) => x.slug));
                    state.selectedSkills = state.selectedSkills.filter((s) => !rem.has(s));
                    renderDynamicSections();
                  },
                }, t('clear'))
              : null,
          ),
        ),
        subtopics.length > 1
          ? el(
              'div',
              { className: 'skhub-filter-rail' },
              el(
                'button',
                {
                  type: 'button',
                  className: 'skhub-filter-pill' + (state.mktSubtopic === 'all' ? ' is-active' : ''),
                  onClick: () => { state.mktSubtopic = 'all'; state.skillPageLimit = 40; renderDynamicSections(); },
                },
                t('all'),
                ' ',
                el('span', { className: 'skhub-muted skhub-num' }, String(groupSkills.length)),
              ),
              ...subtopics.map((sub) => {
                const subCount = groupSkills.filter((s) => s.catalogSubcategory === sub).length;
                return el(
                  'button',
                  {
                    type: 'button',
                    className: 'skhub-filter-pill' + (state.mktSubtopic === sub ? ' is-active' : ''),
                    onClick: () => { state.mktSubtopic = sub; state.skillPageLimit = 40; renderDynamicSections(); },
                  },
                  subcategoryLabel(sub),
                  ' ',
                  el('span', { className: 'skhub-muted skhub-num' }, String(subCount)),
                );
              }),
            )
          : null,
        viewItems.length === 0
          ? el('div', { className: 'skhub-muted' }, t('noSkills'))
          : el('div', { className: 'skhub-skill-grid' }, ...shown.map((sk) => renderSkillCard(sk))),
        remaining > 0
          ? el('button', {
              type: 'button',
              className: 'skhub-btn',
              style: { alignSelf: 'center' },
              onClick: () => { state.skillPageLimit += 40; renderDynamicSections(); },
            }, t('showMore', { count: remaining }))
          : null,
      );
    }

    // Collapsible Config Accordion Summary & State
    const activePromptObj = prompts.find((p) => p.id === state.promptId);
    const activePromptLbl = activePromptObj ? labelOf(activePromptObj) : t('promptNone');
    $('sk-accordion-badges').replaceChildren(
      el('span', { className: 'skhub-badge' }, activePromptLbl),
      ...state.syncTargets.map((k) => {
        const def = TARGETS.find((d) => d.key === k);
        return el('span', { className: 'skhub-badge skhub-mono' }, def ? def.dir : k);
      }),
      ...state.rulesFiles.map((rf) => el('span', { className: 'skhub-badge skhub-mono' }, rf)),
    );
    $('btn-toggle-config').setAttribute('aria-expanded', state.configOpen ? 'true' : 'false');
    $('sk-accordion-body').hidden = !state.configOpen;
    $('sk-accordion-chevron').style.transform = state.configOpen ? 'rotate(90deg)' : 'none';

    // Prompt select
    const sel = $('sel-prompt');
    sel.replaceChildren(
      el('option', { value: '' }, t('promptNone')),
      ...prompts.map((p) => el('option', { value: p.id }, labelOf(p))),
    );
    sel.value = state.promptId;

    // Context preview
    const previewEl = $('sk-context-preview');
    previewEl.hidden = !state.showPreview;
    if (state.showPreview) previewEl.textContent = buildLiveContextText();

    // Targets & Rules
    $('sk-targets-grid').replaceChildren(...TARGETS.map((td) => {
      const active = state.syncTargets.includes(td.key);
      return el(
        'button',
        {
          type: 'button',
          className: 'skhub-target-pill' + (active ? ' is-active' : ''),
          onClick: () => {
            if (active && state.syncTargets.length === 1) return;
            state.syncTargets = active
              ? state.syncTargets.filter((k) => k !== td.key)
              : [...state.syncTargets, td.key];
            renderDynamicSections();
          },
        },
        el('span', { className: 'skhub-check-box', style: { marginTop: '2px' } }, active ? svgIcon('check', 11) : null),
        el(
          'div',
          null,
          el('div', null, el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, td.dir)),
          el('div', { className: 'skhub-muted', style: { fontSize: '11px' } }, state.lang === 'ar' ? td.ar : td.en),
        ),
      );
    }));

    $('sk-rules-grid').replaceChildren(...RULES.map((rf) => {
      const active = state.rulesFiles.includes(rf.key);
      return el(
        'button',
        {
          type: 'button',
          className: 'skhub-target-pill' + (active ? ' is-active' : ''),
          style: { minWidth: '175px' },
          onClick: () => {
            state.rulesFiles = active
              ? state.rulesFiles.filter((k) => k !== rf.key)
              : [...state.rulesFiles, rf.key];
            renderDynamicSections();
          },
        },
        el('span', { className: 'skhub-check-box', style: { marginTop: '2px' } }, active ? svgIcon('check', 11) : null),
        el(
          'div',
          null,
          el('div', null, el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, rf.key)),
          el('div', { className: 'skhub-muted', style: { fontSize: '11px' } }, state.lang === 'ar' ? rf.ar : rf.en),
        ),
      );
    }));

    $('sk-project-switches').replaceChildren(
      makeSwitch(state.autoInject, t('autoInject'), (v) => { state.autoInject = v; renderDynamicSections(); }),
      makeSwitch(state.gitExclude, t('gitExclude'), (v) => { state.gitExclude = v; renderDynamicSections(); }),
    );
    $('sw-git-overwrite').replaceChildren(
      makeSwitch(state.gitOverwrite, t('overwrite'), (v) => { state.gitOverwrite = v; renderDynamicSections(); }),
    );
    $('sw-custom-overwrite').replaceChildren(
      makeSwitch(state.customOverwrite, t('overwrite'), (v) => { state.customOverwrite = v; renderDynamicSections(); }),
    );
    $('sw-portable-overwrite').replaceChildren(
      makeSwitch(state.portableOverwrite, t('overwrite'), (v) => { state.portableOverwrite = v; renderDynamicSections(); }),
    );

    // Dock summary & dirty dot
    const saved = data.project;
    const isDirty = saved && (
      [...(saved.enabledSkills || [])].sort().join(',') !== [...state.selectedSkills].sort().join(',') ||
      (saved.promptId || '') !== (state.promptId || '') ||
      (saved.customPrompt || '') !== state.customPrompt ||
      (saved.autoInject !== false) !== state.autoInject ||
      (saved.gitExclude !== false) !== state.gitExclude ||
      [...(saved.syncTargets || ['agents'])].sort().join(',') !== [...state.syncTargets].sort().join(',') ||
      [...(saved.rulesFiles || [])].sort().join(',') !== [...state.rulesFiles].sort().join(',')
    );
    const sumEl = $('sk-dock-summary');
    sumEl.replaceChildren(
      ...(isDirty ? [el('span', { className: 'skhub-unsaved-dot' })] : []),
      t('dockSummary', { skills: state.selectedSkills.length, targets: state.syncTargets.length }) +
        (isDirty ? ' · ' + t('unsaved') : ''),
    );

    $('sk-source-directory').replaceChildren(...(data.catalog?.sources || []).map((s) => el('div', { className:'skhub-list-row' },
      el('div', null, el('bdi', { dir:'ltr', className:'skhub-mono' }, s.repo), el('div', { className:'skhub-muted' }, state.lang === 'ar' ? s.ar : s.en)),
      s.kind === 'index' ? el('a', { href:s.url, target:'_blank', rel:'noopener noreferrer', className:'skhub-badge' }, t('sourceIndex')) : el('button', { type:'button', className:'skhub-btn skhub-btn-sm', onClick: () => { $('inp-git-url').value = s.url; $('inp-git-url').focus(); } }, t('load')))));

    const curated = data.catalog?.curated || {};
    const curatedSources = curated.sources || [];
    const curatedPlans = curated.presets || [];
    $('lbl-curated-directory').textContent = t('curated') + ' (' + curatedSources.length + ')';
    $('lbl-curated-hint').textContent = t('curatedHint');
    $('sk-curated-query').placeholder=lx('Search curated sources…','ابحث في المصادر المنتقاة…');
    const statusEl=$('sk-curated-status');statusEl.replaceChildren(...[['all',lx('All statuses','كل الحالات')],['candidate',lx('Candidates','مرشحة')],['reference',lx('References','مراجع')]].map(([value,label])=>el('option',{value},label)));statusEl.value=state.discoveryStatus;
    const discoveryQ=$('sk-curated-query').value.trim().toLowerCase();
    const filteredCurated=curatedSources.filter(s=>(state.discoveryStatus==='all'||s.status===state.discoveryStatus)&&[s.name,s.repo,s.en,s.ar,s.domain,...s.tags].join(' ').toLowerCase().includes(discoveryQ));
    $('sk-curated-directory').replaceChildren(
      el('span',{className:'skhub-muted'},String(filteredCurated.length)+' / '+curatedSources.length),
      ...filteredCurated.map(s => el('div',{className:'skhub-list-row'},
        el('div',null,el('bdi',{dir:'ltr',className:'skhub-mono'},s.name),
          el('div',{className:'skhub-muted'},state.lang==='ar'?s.ar:s.en),
          el('div',{className:'skhub-muted',dir:'auto'},t(s.status)+' · '+s.declaredLicense+' · 0/'+s.reviewGates.length)),
        el('a',{href:s.url,target:'_blank',rel:'noopener noreferrer',className:'skhub-badge'},t('readSource')))),
      el('strong',null,t('discoveryPlans')),
      ...curatedPlans.map(p=>el('div',{className:'skhub-list-row'},el('div',null,el('strong',null,state.lang==='ar'?p.ar:p.name),
        el('div',{className:'skhub-muted',dir:'auto'},p.sourceIds.join(' · '))))));
    const reviewReady = Boolean(state.activeCwd) && $('inp-path').value.trim() === state.activeCwd;
    const reviewTargets = TARGETS.map((def) => {
      const disk = data.diskState?.targets?.[def.key] || {};
      const wanted = state.syncTargets.includes(def.key) ? state.selectedSkills : [];
      const managed = disk.managedSkills || []; const unmanaged = disk.unmanagedSkills || [];
      return { ...def, add: wanted.filter((s) => !managed.includes(s) && !unmanaged.includes(s)), remove: managed.filter((s) => !wanted.includes(s)), keep: wanted.filter((s) => managed.includes(s)), conflicts: wanted.filter((s) => unmanaged.includes(s)) };
    }).filter((r) => state.syncTargets.includes(r.key) || r.remove.length);
    const hasConflicts = reviewTargets.some((r) => r.conflicts.length);
    const review = $('sk-review'); review.hidden = !state.reviewOpen; review.setAttribute('aria-label',t('review'));
    $('btn-cancel-review').hidden = !state.reviewOpen;
    $('btn-apply-project').textContent = state.savingProject ? t('applying') : state.reviewOpen ? t('apply') : t('review');
    $('btn-apply-project').disabled = state.savingProject || (state.reviewOpen && (!reviewReady || hasConflicts));
    if (state.reviewOpen) review.replaceChildren(el('strong',null,t('review')),
      el('div',{className:'skhub-muted'},reviewReady ? t('reviewHint') : t('loadBeforeApply')),
      reviewReady ? el('bdi',{dir:'ltr',className:'skhub-mono'},state.activeCwd) : null,
      ...(reviewReady ? reviewTargets.map((r) => el('div',{className:'skhub-review-row'},el('bdi',{dir:'ltr',className:'skhub-mono'},r.dir),
        ...[['reviewAdd',r.add],['reviewRemove',r.remove],['reviewKeep',r.keep],['reviewConflict',r.conflicts]].filter(([,v])=>v.length).map(([k,v])=>el('div',{className:k==='reviewConflict'?'skhub-badge skhub-badge-warn':'skhub-muted'},t(k),': ',el('bdi',{dir:'ltr'},v.join(', ')))),
        !r.add.length&&!r.remove.length&&!r.keep.length&&!r.conflicts.length ? el('span',{className:'skhub-muted'},t('reviewNoChange')) : null)) : []),
      el('div',{className:'skhub-muted'},t('rulesTitle'),': ',state.rulesFiles.join(', ')||'—'));

    // Global skills & library note
    $('sk-global-list').replaceChildren(
      ...(globalSkills.length > 0 ? [el('div', { className: 'skhub-muted' }, t('globalFound'))] : []),
      ...globalSkills.map((g) =>
        el(
          'div',
          { className: 'skhub-list-row' },
          el(
            'div',
            { className: 'skhub-row' },
            el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, g.slug),
            el('span', { className: 'skhub-badge' }, el('bdi', { dir: 'ltr' }, g.sourceRoot)),
          ),
          g.alreadyInLibrary
            ? el('span', { className: 'skhub-badge' }, t('inLibrary'))
            : el('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-sm',
                onClick: async () => {
                  try {
                    const res = await callOp('importLocal', { sourcePath: g.dir, overwrite: true });
                    showBanner('ok', 'Imported: ' + (res.imported || []).join(', '));
                    await refreshState();
                  } catch (e) { showBanner('err', e.message); }
                },
              }, t('importOne')),
        ),
      ),
    );
    $('sk-library-dir-note').textContent = data.libraryDir ? (t('libraryDir') + ': ' + data.libraryDir) : '';

    // Prompts list
    $('sk-prompts-list').replaceChildren(...prompts.map((p) =>
      el(
        'div',
        { className: 'skhub-list-row' + (state.editPromptId === p.id ? ' is-active' : '') },
        el(
          'div',
          {
            style: { flex: 1, cursor: 'pointer', minWidth: 0 },
            onClick: () => {
              state.editPromptId = p.id;
              $('inp-prompt-title').value = p.title;
              $('inp-prompt-text').value = p.text;
              renderDynamicSections();
            },
          },
          el('div', { style: { fontWeight: 600 } }, labelOf(p)),
          el('div', { className: 'skhub-skill-desc', dir: 'auto' }, p.text),
        ),
        el(
          'div',
          { className: 'skhub-row' },
          el('button', {
            type: 'button',
            className: 'skhub-btn skhub-btn-sm',
            onClick: () => {
              state.editPromptId = p.id;
              $('inp-prompt-title').value = p.title;
              $('inp-prompt-text').value = p.text;
              renderDynamicSections();
            },
          }, t('edit')),
          el('button', {
            type: 'button',
            className: 'skhub-btn skhub-btn-danger skhub-btn-sm',
            onClick: async () => {
              if (state.confirmDeletePromptId !== p.id) {
                state.confirmDeletePromptId = p.id;
                renderDynamicSections();
                return;
              }
              try {
                await callOp('deletePrompt', { id: p.id });
                state.confirmDeletePromptId = '';
                if (state.editPromptId === p.id) {
                  state.editPromptId = '';
                  $('inp-prompt-title').value = '';
                  $('inp-prompt-text').value = '';
                }
                await refreshState();
              } catch (e) { showBanner('err', e.message); }
            },
          }, state.confirmDeletePromptId === p.id ? t('confirmDel') : t('del')),
        ),
      ),
    ));

    // Library tab
    $('lib-list-view').hidden = Boolean(state.viewingSlug);
    $('lib-edit-view').hidden = !state.viewingSlug;
    $('lbl-lib-title').textContent = t('libTitle', { count: skills.length });
    $('btn-delete-viewed').textContent = state.confirmDeleteSkill === state.viewingSlug ? t('confirmDel') : t('del');

    const lq = $('inp-lib-search').value.trim().toLowerCase();
    $('btn-clear-lib-search').hidden = lq === '';
    const libSel = $('sel-lib-group');
    libSel.replaceChildren(
      el('option', { value: 'all' }, t('all') + ' (' + skills.length + ')'),
      ...orderedGroupKeys.map((g) => el('option', { value: g }, groupLabel(g) + ' (' + (counts.get(g) || 0) + ')')),
    );
    state.libGroup = counts.has(state.libGroup) ? state.libGroup : 'all';
    libSel.value = state.libGroup;
    for (const [id, field, prop, allKey, unknownKey] of [['sel-lib-source','libSource','sourceLabel','sourceAll','sourceUnknown'],['sel-lib-license','libLicense','license','licenseAll','licenseUnknown']]) {
      const sel = $(id); const values = [...new Set(skills.map((s) => s[prop] || 'unknown'))].sort();
      sel.replaceChildren(el('option', { value: 'all' }, t(allKey)), ...values.map((v) => el('option', { value:v }, v === 'unknown' ? t(unknownKey) : v)));
      state[field] = values.includes(state[field]) ? state[field] : 'all'; sel.value = state[field]; sel.setAttribute('aria-label', t(allKey));
    }

    const favFilterBtn = $('btn-lib-fav-only');
    if (favFilterBtn) {
      favFilterBtn.className = 'skhub-filter-pill' + (state.libFavOnly ? ' is-active' : '');
      favFilterBtn.replaceChildren(svgIcon('star', 12, 'skhub-star-icon is-fav'), ' ', t('favoritesOnly'), ' ', el('span', { className: 'skhub-muted skhub-num' }, String(favoriteSkills.length)));
    }
    const libItems = skills.filter((s) => {
      if (state.libFavOnly && !favoriteSet.has(s.slug) && !s.favorite) return false;
      if (state.libGroup !== 'all' && s.group !== state.libGroup) return false;
      if (state.libSource !== 'all' && (s.sourceLabel || 'unknown') !== state.libSource) return false;
      if (state.libLicense !== 'all' && (s.license || 'unknown') !== state.libLicense) return false;
      return matchesSkill(s,lq);
    });
    const shownLibItems = libItems.slice(0, state.libPageLimit);
    const remainingLib = Math.max(0, libItems.length - shownLibItems.length);
    $('sk-lib-list').replaceChildren(
      ...(libItems.length === 0
        ? [el('div', { className: 'skhub-muted' }, t('noSkills'))]
        : [
            ...shownLibItems.map((s) => {
              const descIsArabic = hasArabicText(s.description);
              return el(
                'div',
                { className: 'skhub-list-row' },
                el(
                  'div',
                  { style: { flex: 1, minWidth: 0 } },
                  el(
                    'div',
                    { className: 'skhub-row', style: { gap: '6px' } },
                    el('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, s.slug),
                    el('span', { className: 'skhub-badge' }, groupLabel(s.group)),
                    s.catalogSubcategory ? el('span', { className: 'skhub-badge' }, subcategoryLabel(s.catalogSubcategory)) : null,
                    el('span', { className: 'skhub-muted', dir: 'auto' }, s.sourceLabel || t('sourceUnknown')),
                    s.sourceCommit ? el('bdi', { dir:'ltr', className:'skhub-badge', title:s.sourceCommit }, s.sourceCommit.slice(0,7)) : null,
                    el('span', { className: 'skhub-badge' + (s.license ? '' : ' skhub-badge-warn') }, s.license || t('licenseUnknown')),
                    s.note ? el('span', { className: 'skhub-badge skhub-badge-warn' }, s.note) : null,
                  ),
                  el('div', { className: 'skhub-skill-desc', dir: descIsArabic ? 'rtl' : 'ltr' }, s.description),
                ),
                el(
                  'div',
                  { className: 'skhub-row' },
                  el('button', {
                    type: 'button',
                    className: 'skhub-btn skhub-btn-ghost skhub-star-btn' + ((favoriteSet.has(s.slug) || s.favorite) ? ' is-fav' : ''),
                    style: { padding: '4px 6px' },
                    title: (favoriteSet.has(s.slug) || s.favorite) ? t('favRemove') : t('favAdd'),
                    'aria-label': (favoriteSet.has(s.slug) || s.favorite) ? t('favRemove') : t('favAdd'),
                    'aria-pressed': (favoriteSet.has(s.slug) || s.favorite) ? 'true' : 'false',
                    onClick: () => void toggleFavorite(s.slug, favoriteSet.has(s.slug) || Boolean(s.favorite)),
                  }, svgIcon('star', 13)),
                  el('button', {
                    type: 'button',
                    className: 'skhub-btn skhub-btn-sm',
                    onClick: async () => {
                      const res = await callOp('readSkill', { slug: s.slug });
                      state.viewingSlug = res.skill.slug;
                      $('lbl-viewing-slug').textContent = res.skill.slug;
                      $('inp-view-group').value = res.skill.meta?.group || 'custom';
                      $('inp-view-note').value = res.skill.meta?.note || '';
                      $('inp-view-raw').value = res.skill.rawMarkdown || '';
                      renderDynamicSections();
                    },
                  }, t('edit')),
                  el('button', {
                    type: 'button',
                    className: 'skhub-btn skhub-btn-danger skhub-btn-sm',
                    onClick: async () => {
                      if (state.confirmDeleteSkill !== s.slug) {
                        state.confirmDeleteSkill = s.slug;
                        renderDynamicSections();
                        return;
                      }
                      try {
                        await callOp('deleteSkill', { slug: s.slug });
                        state.confirmDeleteSkill = '';
                        state.selectedSkills = state.selectedSkills.filter((x) => x !== s.slug);
                        await refreshState();
                      } catch (e) { showBanner('err', e.message); }
                    },
                  }, state.confirmDeleteSkill === s.slug ? t('confirmDel') : t('del')),
                ),
              );
            }),
            remainingLib > 0
              ? el('button', {
                  type: 'button',
                  className: 'skhub-btn',
                  style: { alignSelf: 'center' },
                  onClick: () => { state.libPageLimit += 40; renderDynamicSections(); },
                }, t('showMore', { count: remainingLib }))
              : null,
          ].filter(Boolean)),
    );

    // Setup commands
    const cmds = [
      ['Windows Installer (ZadLoop + VS Code + Antigravity IDE)', '.\\\\install.ps1'],
      ['VS Code / Antigravity IDE (.vsix)', 'code --install-extension dist/skills-hub-latest.vsix --force'],
      ['Build Shareable Kit (.zip for others)', 'npm run build:kit'],
      ['Standalone Local Web UI', 'node bin/skills-hub.mjs ui'],
    ];
    $('sk-setup-commands').replaceChildren(...cmds.map(([lbl, cmd]) =>
      el(
        'div',
        { className: 'skhub-list-row' },
        el('div', null, el('div', { className: 'skhub-muted' }, lbl), el('bdi', { dir: 'ltr', className: 'skhub-mono' }, cmd)),
        el('button', {
          type: 'button',
          className: 'skhub-btn skhub-btn-sm',
          onClick: () => void doCopy(cmd, t('copiedCmd')),
        }, t('copyCtx')),
      ),
    ));
  }

  async function refreshState(cwdOverride, opts) {
    try {
      const targetCwd = cwdOverride !== undefined ? cwdOverride : state.activeCwd;
      const res = await callOp('state', { cwd: targetCwd });
      const preserveDraft = cwdOverride === undefined && state.initialized && projectDraftDirty();
      state.data = res;
      if (cwdOverride !== undefined) state.reviewOpen = false;
      state.activeCwd = res.projectRoot || targetCwd || '';
      $('inp-path').value = state.activeCwd;
      if (res.project && !preserveDraft) {
        const enabled = res.project.enabledSkills || [];
        state.selectedSkills = enabled;
        state.promptId = res.project.promptId || '';
        state.customPrompt = res.project.customPrompt || '';
        state.autoInject = res.project.autoInject !== false;
        state.gitExclude = res.project.gitExclude !== false;
        state.syncTargets = Array.isArray(res.project.syncTargets) && res.project.syncTargets.length > 0 ? res.project.syncTargets : ['agents'];
        state.rulesFiles = Array.isArray(res.project.rulesFiles) ? res.project.rulesFiles : [];
        $('inp-custom-prompt').value = state.customPrompt;
        if (!(opts?.preserveView ?? (cwdOverride === undefined))) {
          const favCount = Array.isArray(res.favoriteSkills) ? res.favoriteSkills.length : 0;
          state.activeView = enabled.length > 0 ? 'active' : (res.recommendations?.recommendedSkills?.length || res.recommendations?.recommendedPresets?.length) ? 'recommended' : favCount > 0 ? 'favorites' : 'presets';
          state.mktSubtopic = 'all';
          state.skillPageLimit = 40;
        }
      }
      state.initialized = true;
      renderNav();
      renderDynamicSections();
    } catch (e) {
      showBanner('err', e.message);
    }
  }

  // Bind controls once
  $('sk-brand-icon').replaceChildren(svgIcon('layers', 16));
  $('sk-proj-folder-icon').replaceChildren(svgIcon('folder', 15));
  $('sk-search-icon').replaceChildren(svgIcon('search', 14));
  $('btn-clear-search').replaceChildren(svgIcon('x', 13));
  $('sk-lib-search-icon').replaceChildren(svgIcon('search', 14));
  $('btn-clear-lib-search').replaceChildren(svgIcon('x', 13));
  $('sk-config-icon').replaceChildren(svgIcon('fileText', 15));
  $('sk-accordion-chevron').replaceChildren(svgIcon('chevron', 15, 'skhub-icon-dir'));

  $('btn-toggle-config').addEventListener('click', () => {
    state.configOpen = !state.configOpen;
    renderDynamicSections();
  });

  $('sk-lang-btn').addEventListener('click', () => {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    applyLocaleStatic();
    renderNav();
    renderDynamicSections();
  });
  if ($('sk-theme-btn')) {
    $('sk-theme-btn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      applyLocaleStatic();
    });
  }
  if ($('btn-lib-fav-only')) {
    $('btn-lib-fav-only').addEventListener('click', () => {
      state.libFavOnly = !state.libFavOnly;
      state.libPageLimit = 40;
      renderDynamicSections();
    });
  }
  $('btn-load-path').addEventListener('click', () => { const next=$('inp-path').value; if(next!==state.activeCwd && projectDraftDirty() && !window.confirm(lx('Discard unsaved project changes?','تجاهل تغييرات المشروع غير المحفوظة؟'))) { $('inp-path').value=state.activeCwd; return; } void refreshState(next); });
  $('sk-curated-query').addEventListener('input',()=>renderDynamicSections());
  $('sk-curated-status').addEventListener('change',e=>{state.discoveryStatus=e.target.value;renderDynamicSections();});
  if ($('btn-browse')) {
    $('btn-browse').addEventListener('click', async () => {
      try {
        const res = await callOp('pickFolder', {});
        if (res?.folderPath) {
          $('inp-path').value = res.folderPath;
          await refreshState(res.folderPath);
        }
      } catch (e) { showBanner('err', e.message); }
    });
  }
  $('inp-search').addEventListener('input', () => { state.skillPageLimit = 40; renderDynamicSections(); });
  $('btn-clear-search').addEventListener('click', () => { $('inp-search').value = ''; state.skillPageLimit = 40; renderDynamicSections(); });
  $('sel-prompt').addEventListener('change', (e) => { state.promptId = e.target.value; renderDynamicSections(); });
  $('inp-custom-prompt').addEventListener('input', (e) => { state.customPrompt = e.target.value; renderDynamicSections(); });
  $('btn-toggle-preview').addEventListener('click', () => {
    state.showPreview = !state.showPreview;
    applyLocaleStatic();
    renderDynamicSections();
  });
  $('btn-copy-context').addEventListener('click', () => void doCopy(buildLiveContextText(), t('copied')));
  $('btn-cancel-review').addEventListener('click', () => { state.reviewOpen = false; renderDynamicSections(); });
  $('inp-path').addEventListener('input', () => { if (state.reviewOpen) renderDynamicSections(); });
  $('btn-apply-project').addEventListener('click', async () => {
    if (state.savingProject) return;
    const target = ($('inp-path').value || state.activeCwd || '').trim();
    if (!target) { showBanner('err', t('pathPh')); return; }
    if (!state.reviewOpen) { state.reviewOpen = true; renderDynamicSections(); return; }
    if (target !== state.activeCwd) { showBanner('err', t('loadBeforeApply')); return; }
    state.savingProject = true;
    $('btn-apply-project').disabled = true;
    $('btn-apply-project').textContent = t('applying');
    try {
      const res = await callOp('apply', {
        projectRoot: target,
        enabledSkills: state.selectedSkills,
        promptId: state.promptId || null,
        customPrompt: state.customPrompt,
        autoInject: state.autoInject,
        gitExclude: state.gitExclude,
        syncTargets: state.syncTargets,
        rulesFiles: state.rulesFiles,
      });
      const lbls = (res.syncResult?.syncedTargets || state.syncTargets).map((k) => (TARGETS.find((x) => x.key === k) || {}).dir || k).join(' + ');
      showBanner('ok', (demo ? lx('Demo only · ','معاينة فقط · ') : '') + t('applied', { count: res.syncResult?.synced?.length || 0, targets: lbls }));
      await refreshState(res.projectRoot, { preserveView: true });
    } catch (e) {
      showBanner('err', e.message);
    } finally {
      state.savingProject = false;
      renderDynamicSections();
    }
  });

  $('btn-import-git').addEventListener('click', async () => {
    const url = $('inp-git-url').value.trim();
    if (!url) return;
    $('btn-import-git').disabled = true;
    try {
      const res = await callOp('importGit', {
        url,
        skillFilter: $('inp-git-filter').value.trim(),
        group: $('inp-git-group').value.trim(),
        overwrite: state.gitOverwrite,
      });
      showBanner(res.imported?.length ? 'ok' : 'err', 'Imported: ' + (res.imported || []).join(', '));
      if (res.imported?.length) {
        $('inp-git-url').value = '';
        await refreshState();
      }
    } catch (e) { showBanner('err', e.message); }
    finally { $('btn-import-git').disabled = false; }
  });

  $('btn-mode-structured').addEventListener('click', () => {
    state.customMode = 'structured';
    $('btn-mode-structured').classList.add('is-active');
    $('btn-mode-raw').classList.remove('is-active');
    $('box-custom-structured').hidden = false;
    $('inp-raw-skill').hidden = true;
  });
  $('btn-mode-raw').addEventListener('click', () => {
    state.customMode = 'raw';
    $('btn-mode-raw').classList.add('is-active');
    $('btn-mode-structured').classList.remove('is-active');
    $('box-custom-structured').hidden = true;
    $('inp-raw-skill').hidden = false;
  });
  $('btn-save-custom').addEventListener('click', async () => {
    try {
      const payload = state.customMode === 'raw'
        ? { rawMarkdown: $('inp-raw-skill').value, group: $('inp-custom-group').value.trim(), note: $('inp-custom-note').value.trim(), overwrite: state.customOverwrite }
        : { slug: $('inp-custom-slug').value.trim(), description: $('inp-custom-desc').value.trim(), body: $('inp-custom-body').value, group: $('inp-custom-group').value.trim() || 'custom', note: $('inp-custom-note').value.trim(), overwrite: state.customOverwrite };
      const res = await callOp('createSkill', payload);
      showBanner('ok', 'Saved: ' + res.skill.slug);
      $('inp-custom-slug').value = '';
      $('inp-custom-desc').value = '';
      $('inp-custom-body').value = '';
      $('inp-raw-skill').value = '';
      await refreshState();
    } catch (e) { showBanner('err', e.message); }
  });
  $('btn-import-local').addEventListener('click', async () => {
    const p = $('inp-local-path').value.trim();
    if (!p) return;
    try {
      const res = await callOp('importLocal', { sourcePath: p, overwrite: true });
      showBanner('ok', 'Imported: ' + (res.imported || []).join(', '));
      await refreshState();
    } catch (e) { showBanner('err', e.message); }
  });

  $('btn-new-prompt').addEventListener('click', () => {
    state.editPromptId = '';
    $('inp-prompt-title').value = '';
    $('inp-prompt-text').value = '';
    renderDynamicSections();
  });
  $('btn-save-prompt').addEventListener('click', async () => {
    try {
      await callOp('savePrompt', {
        id: state.editPromptId || undefined,
        title: $('inp-prompt-title').value.trim(),
        text: $('inp-prompt-text').value,
      });
      state.editPromptId = '';
      $('inp-prompt-title').value = '';
      $('inp-prompt-text').value = '';
      showBanner('ok', t('savePrompt'));
      await refreshState();
    } catch (e) { showBanner('err', e.message); }
  });

  $('btn-rescan-lib').addEventListener('click', () => void refreshState());
  $('inp-lib-search').addEventListener('input', () => { state.libPageLimit = 40; renderDynamicSections(); });
  $('btn-clear-lib-search').addEventListener('click', () => { $('inp-lib-search').value = ''; state.libPageLimit = 40; renderDynamicSections(); });
  $('sel-lib-group').addEventListener('change', (e) => { state.libGroup = e.target.value || 'all'; state.libPageLimit = 40; renderDynamicSections(); });
  $('sel-lib-source').addEventListener('change', (e) => { state.libSource = e.target.value || 'all'; state.libPageLimit = 40; renderDynamicSections(); });
  $('sel-lib-license').addEventListener('change', (e) => { state.libLicense = e.target.value || 'all'; state.libPageLimit = 40; renderDynamicSections(); });
  $('btn-lib-back').addEventListener('click', () => { state.viewingSlug = ''; renderDynamicSections(); });
  $('btn-save-viewed').addEventListener('click', async () => {
    try {
      await callOp('createSkill', {
        slug: state.viewingSlug,
        rawMarkdown: $('inp-view-raw').value,
        group: $('inp-view-group').value.trim(),
        note: $('inp-view-note').value.trim(),
        overwrite: true,
      });
      showBanner('ok', 'Updated: ' + state.viewingSlug);
      await refreshState();
    } catch (e) { showBanner('err', e.message); }
  });
  $('btn-delete-viewed').addEventListener('click', async () => {
    if (!state.viewingSlug) return;
    if (state.confirmDeleteSkill !== state.viewingSlug) {
      state.confirmDeleteSkill = state.viewingSlug;
      renderDynamicSections();
      return;
    }
    try {
      await callOp('deleteSkill', { slug: state.viewingSlug });
      state.confirmDeleteSkill = '';
      state.viewingSlug = '';
      await refreshState();
    } catch (e) { showBanner('err', e.message); }
  });

  $('btn-export-bundle').addEventListener('click', async () => {
    try {
      if (vscodeApi) {
        const res = await callOp('exportBundleFile', {});
        if (!res?.canceled) showBanner('ok', 'Saved: ' + (res?.filePath || 'bundle.json'));
      } else {
        const res = await callOp('exportBundle', {});
        const blob = new Blob([JSON.stringify(res.bundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'skills-hub-bundle-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showBanner('ok', 'Exported ' + (res.bundle?.skills?.length || 0) + ' skill(s)');
      }
    } catch (e) { showBanner('err', e.message); }
  });

  $('btn-import-bundle').addEventListener('click', async () => {
    if (vscodeApi) {
      try {
        const res = await callOp('importBundleFile', { overwrite: state.portableOverwrite });
        if (!res?.canceled) {
          showBanner('ok', 'Imported ' + (res.skills?.imported?.length || 0) + ' skill(s)');
          await refreshState();
        }
      } catch (e) { showBanner('err', e.message); }
    } else {
      $('inp-bundle-file').click();
    }
  });
  $('inp-bundle-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await callOp('importBundle', { bundle: parsed, overwrite: state.portableOverwrite });
      showBanner('ok', 'Imported ' + (res.skills?.imported?.length || 0) + ' skill(s)');
      await refreshState();
    } catch (err) { showBanner('err', err.message); }
    finally { e.target.value = ''; }
  });

  applyLocaleStatic();
  renderNav();
  void refreshState(state.activeCwd);
})();
</script>
</body>
</html>`
}
