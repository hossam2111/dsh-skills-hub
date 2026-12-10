import {
  chmodSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

const TRANSIENT_CODES = new Set(['EPERM', 'EBUSY', 'EACCES', 'ENOTEMPTY'])
const WAIT_ARRAY = typeof SharedArrayBuffer === 'function'
  ? new Int32Array(new SharedArrayBuffer(4))
  : null

export function sleepSync(ms) {
  const duration = Math.max(0, Number(ms) || 0)
  if (duration === 0) return
  if (WAIT_ARRAY) {
    Atomics.wait(WAIT_ARRAY, 0, 0, duration)
    return
  }
  const end = Date.now() + duration
  while (Date.now() < end) {
    // busy-wait fallback if SharedArrayBuffer is unavailable
  }
}

export function isTransientWinLockError(err) {
  return Boolean(err && typeof err === 'object' && TRANSIENT_CODES.has(err.code))
}

export function withFsRetry(fn, { attempts = 8, baseDelayMs = 40 } = {}) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      return fn()
    } catch (err) {
      lastErr = err
      if (!isTransientWinLockError(err) || i === attempts - 1) {
        throw err
      }
      sleepSync(baseDelayMs * (i + 1))
    }
  }
  throw lastErr
}

function lstatOrNull(targetPath) {
  try {
    return lstatSync(targetPath)
  } catch {
    return null
  }
}

export function removePathSafe(targetPath) {
  if (!lstatOrNull(targetPath)) return
  withFsRetry(() => {
    rmSync(targetPath, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 })
  })
}

export function mirrorDirectorySafe(srcDir, destDir, options = {}) {
  const skipNames = options.skipNames instanceof Set
    ? options.skipNames
    : new Set(options.skipNames ?? ['.git', 'node_modules'])

  const destStat = lstatOrNull(destDir)
  if (destStat && (destStat.isSymbolicLink() || !destStat.isDirectory())) {
    removePathSafe(destDir)
  }
  withFsRetry(() => mkdirSync(destDir, { recursive: true }))

  const expectedDirs = new Set()
  const expectedFiles = new Set()
  const files = []

  const collectSrc = (curSrc, relPrefix) => {
    for (const entry of readdirSync(curSrc, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || skipNames.has(entry.name)) continue
      const relPath = relPrefix ? join(relPrefix, entry.name) : entry.name
      const srcPath = join(curSrc, entry.name)
      if (entry.isDirectory()) {
        expectedDirs.add(relPath)
        collectSrc(srcPath, relPath)
      } else if (entry.isFile()) {
        expectedFiles.add(relPath)
        files.push({ relPath, srcPath })
      }
    }
  }
  collectSrc(srcDir, '')

  for (const relDir of expectedDirs) {
    const targetSub = join(destDir, relDir)
    const subStat = lstatOrNull(targetSub)
    if (subStat && (subStat.isSymbolicLink() || !subStat.isDirectory())) {
      removePathSafe(targetSub)
    }
    withFsRetry(() => mkdirSync(targetSub, { recursive: true }))
  }

  for (const { relPath, srcPath } of files) {
    const destFile = join(destDir, relPath)
    const srcBuf = readFileSync(srcPath)
    const destFileStat = lstatOrNull(destFile)
    if (destFileStat) {
      if (destFileStat.isSymbolicLink() || destFileStat.isDirectory()) {
        removePathSafe(destFile)
      } else if (destFileStat.isFile()) {
        try {
          const existingBuf = readFileSync(destFile)
          if (existingBuf.equals(srcBuf)) continue
        } catch {
          // proceed to overwrite with retry
        }
      }
    }
    withFsRetry(() => {
      try {
        writeFileSync(destFile, srcBuf)
      } catch (err) {
        if ((err?.code === 'EPERM' || err?.code === 'EACCES') && lstatOrNull(destFile)) {
          try {
            chmodSync(destFile, 0o666)
          } catch {
            // ignore chmod failure
          }
        }
        throw err
      }
    })
  }

  const cleanStale = (curDest, relPrefix) => {
    const entries = withFsRetry(() => readdirSync(curDest, { withFileTypes: true }))
    for (const entry of entries) {
      const relPath = relPrefix ? join(relPrefix, entry.name) : entry.name
      const fullPath = join(curDest, entry.name)
      if (entry.isDirectory()) {
        if (!expectedDirs.has(relPath)) {
          removePathSafe(fullPath)
        } else {
          cleanStale(fullPath, relPath)
        }
      } else if (!expectedFiles.has(relPath)) {
        removePathSafe(fullPath)
      }
    }
  }
  cleanStale(destDir, '')
}
