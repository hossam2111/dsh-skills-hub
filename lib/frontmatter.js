// Minimal, dependency-free YAML frontmatter parser and writer compatible
// with @deepseek-ai/dsh-skill-filesystem and agy CLI SKILL.md discovery.

function unquoteScalar(raw) {
  const s = raw.trim()
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'")
  }
  return s
}

function parseBoolMaybe(raw) {
  const s = String(raw).trim().toLowerCase()
  if (s === 'true' || s === 'yes' || s === 'on' || s === '1') return true
  if (s === 'false' || s === 'no' || s === 'off' || s === '0') return false
  return raw
}

function foldBlockLines(lines, indicator) {
  const nonEmpty = lines.filter((l) => l.trim() !== '')
  const indent = nonEmpty.reduce((min, l) => {
    const m = /^(\s*)/.exec(l)
    return Math.min(min, m ? m[1].length : 0)
  }, Infinity)
  const stripped = lines.map((l) => (Number.isFinite(indent) && l.length >= indent ? l.slice(indent) : l.trimStart()))
  const mode = indicator[0]
  let out
  if (mode === '|') {
    out = stripped.join('\n')
  } else {
    // '>' folded scalar: join single newlines into spaces, keep blank lines as paragraph breaks
    const paragraphs = []
    let cur = []
    for (const line of stripped) {
      if (line.trim() === '') {
        if (cur.length > 0) {
          paragraphs.push(cur.join(' '))
          cur = []
        }
        paragraphs.push('')
      } else {
        cur.push(line.trim())
      }
    }
    if (cur.length > 0) paragraphs.push(cur.join(' '))
    out = paragraphs.join('\n').replace(/\n{3,}/g, '\n\n')
  }
  if (indicator.endsWith('-')) return out.replace(/\n+$/, '')
  return out.trim()
}

export function parseSkillMarkdown(raw) {
  const normalized = String(raw ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')
  if ((lines[0] ?? '').trim() !== '---') {
    return { hasFrontmatter: false, frontmatter: {}, body: normalized.trim() }
  }
  let endIdx = -1
  for (let i = 1; i < lines.length; i++) {
    const t = lines[i].trim()
    if (t === '---' || t === '...') {
      endIdx = i
      break
    }
  }
  if (endIdx === -1) {
    return { hasFrontmatter: false, frontmatter: {}, body: normalized.trim() }
  }

  const fmLines = lines.slice(1, endIdx)
  const body = lines.slice(endIdx + 1).join('\n').replace(/^\n+/, '')
  const frontmatter = {}

  for (let i = 0; i < fmLines.length; i++) {
    const line = fmLines[i]
    if (line.trim() === '' || line.trim().startsWith('#')) continue
    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line)
    if (!m) continue
    const key = m[1]
    const rest = m[2].trim()

    if (rest === '|' || rest === '|-' || rest === '>' || rest === '>-') {
      const block = []
      while (i + 1 < fmLines.length && (/^\s+/.test(fmLines[i + 1]) || fmLines[i + 1].trim() === '')) {
        i++
        block.push(fmLines[i])
      }
      frontmatter[key] = foldBlockLines(block, rest)
    } else if (rest === '') {
      // Check indented continuation lines (plain folded text or nested metadata)
      const cont = []
      let j = i
      let nested = false
      while (j + 1 < fmLines.length && /^\s+\S/.test(fmLines[j + 1])) {
        j++
        if (/^\s+[A-Za-z0-9_-]+\s*:/.test(fmLines[j])) nested = true
        cont.push(fmLines[j].trim())
      }
      if (!nested && cont.length > 0) {
        i = j
        frontmatter[key] = cont.join(' ')
      } else {
        frontmatter[key] = ''
      }
    } else if (
      (rest.startsWith('"') && !rest.endsWith('"')) ||
      (rest.startsWith("'") && !rest.endsWith("'"))
    ) {
      frontmatter[key] = unquoteScalar(rest)
    } else {
      const cont = [unquoteScalar(rest)]
      while (i + 1 < fmLines.length && /^\s+\S/.test(fmLines[i + 1]) && !/^\s+[A-Za-z0-9_-]+\s*:/.test(fmLines[i + 1])) {
        i++
        cont.push(fmLines[i].trim())
      }
      const joined = cont.join(' ')
      frontmatter[key] = key === 'disable-model-invocation' || key === 'user-invocable'
        ? parseBoolMaybe(joined)
        : joined
    }
  }

  return { hasFrontmatter: true, frontmatter, body }
}

function yamlQuote(value) {
  const s = String(value ?? '').replace(/\r\n/g, '\n').trim()
  if (!s.includes('\n')) {
    return JSON.stringify(s)
  }
  const indented = s.split('\n').map((l) => `  ${l}`).join('\n')
  return `|-\n${indented}`
}

export function buildSkillMarkdown({
  name,
  description,
  body,
  whenToUse,
  disableModelInvocation,
  userInvocable,
}) {
  const lines = [
    '---',
    `name: ${yamlQuote(name)}`,
    `description: ${yamlQuote(description)}`,
  ]
  if (typeof whenToUse === 'string' && whenToUse.trim() !== '') {
    lines.push(`whenToUse: ${yamlQuote(whenToUse)}`)
  }
  if (disableModelInvocation === true) {
    lines.push('disable-model-invocation: true')
  }
  if (userInvocable === false) {
    lines.push('user-invocable: false')
  }
  lines.push('---', '', String(body ?? '').replace(/\r\n/g, '\n').trimStart())
  return lines.join('\n').replace(/\s+$/, '') + '\n'
}
