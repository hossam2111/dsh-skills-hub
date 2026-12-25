import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'

const ROOT_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)))

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    }
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear())
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f)
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f)
  return { dosTime, dosDate }
}

export function buildZipBuffer(entries) {
  const { dosTime, dosDate } = dosDateTime()
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8')
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data), 'utf8')
    const compressed = deflateRawSync(rawBuf)
    const crc = crc32(rawBuf)

    const localHeader = Buffer.alloc(30)
    localHeader.writeUInt32LE(0x04034b50, 0)
    localHeader.writeUInt16LE(20, 4)
    localHeader.writeUInt16LE(0x0800, 6) // UTF-8 flag
    localHeader.writeUInt16LE(8, 8) // DEFLATE
    localHeader.writeUInt16LE(dosTime, 10)
    localHeader.writeUInt16LE(dosDate, 12)
    localHeader.writeUInt32LE(crc, 14)
    localHeader.writeUInt32LE(compressed.length, 18)
    localHeader.writeUInt32LE(rawBuf.length, 22)
    localHeader.writeUInt16LE(nameBuf.length, 26)
    localHeader.writeUInt16LE(0, 28)

    localParts.push(localHeader, nameBuf, compressed)

    const centralHeader = Buffer.alloc(46)
    centralHeader.writeUInt32LE(0x02014b50, 0)
    centralHeader.writeUInt16LE(20, 4)
    centralHeader.writeUInt16LE(20, 6)
    centralHeader.writeUInt16LE(0x0800, 8)
    centralHeader.writeUInt16LE(8, 10)
    centralHeader.writeUInt16LE(dosTime, 12)
    centralHeader.writeUInt16LE(dosDate, 14)
    centralHeader.writeUInt32LE(crc, 16)
    centralHeader.writeUInt32LE(compressed.length, 20)
    centralHeader.writeUInt32LE(rawBuf.length, 24)
    centralHeader.writeUInt16LE(nameBuf.length, 28)
    centralHeader.writeUInt16LE(0, 30)
    centralHeader.writeUInt16LE(0, 32)
    centralHeader.writeUInt16LE(0, 34)
    centralHeader.writeUInt16LE(0, 36)
    centralHeader.writeUInt32LE(0, 38)
    centralHeader.writeUInt32LE(offset, 42)

    centralParts.push(centralHeader, nameBuf)
    offset += localHeader.length + nameBuf.length + compressed.length
  }

  const centralDir = Buffer.concat(centralParts)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralDir.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, centralDir, eocd])
}

export function buildVsix(outDir = join(ROOT_DIR, 'dist')) {
  const extPkg = JSON.parse(readFileSync(join(ROOT_DIR, 'vscode-extension', 'package.json'), 'utf8'))
  const version = String(extPkg.version || '1.1.0')
  const publisher = String(extPkg.publisher || 'hossam-local')
  const name = String(extPkg.name || 'skills-hub')
  const displayName = String(extPkg.displayName || 'Skills Hub')
  const description = String(extPkg.description || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

  const contentTypesXml = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="json" ContentType="application/json"/>
  <Default Extension="js" ContentType="application/javascript"/>
  <Default Extension="md" ContentType="text/markdown"/>
  <Default Extension="svg" ContentType="image/svg+xml"/>
  <Default Extension="vsixmanifest" ContentType="text/xml"/>
</Types>
`

  const vsixManifestXml = `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="${name}" Version="${version}" Publisher="${publisher}"/>
    <DisplayName>${displayName}</DisplayName>
    <Description xml:space="preserve">${description}</Description>
    <Categories>Other</Categories>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true"/>
  </Assets>
</PackageManifest>
`

  const libFiles = [
    'paths.js',
    'fs-safe.js',
    'frontmatter.js',
    'catalog.js',
    'curated-sources.js',
    'store.js',
    'library.js',
    'project-sync.js',
    'portability.js',
    'recommender.js',
    'service.js',
    'pre-step.js',
    'http.js',
    'standalone-ui.js',
  ]

  const entries = [
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: 'extension.vsixmanifest', data: vsixManifestXml },
    { name: 'extension/package.json', data: readFileSync(join(ROOT_DIR, 'vscode-extension', 'package.json')) },
    { name: 'extension/extension.js', data: readFileSync(join(ROOT_DIR, 'vscode-extension', 'extension.js')) },
    { name: 'extension/README.md', data: readFileSync(join(ROOT_DIR, 'vscode-extension', 'README.md')) },
    { name: 'extension/icon.svg', data: readFileSync(join(ROOT_DIR, 'icon.svg')) },
    { name: 'extension/lib/package.json', data: '{\n  "type": "module"\n}\n' },
    ...libFiles.map((f) => ({
      name: `extension/lib/${f}`,
      data: readFileSync(join(ROOT_DIR, 'lib', f)),
    })),
  ]

  const zipBuf = buildZipBuffer(entries)
  mkdirSync(outDir, { recursive: true })
  const versionedPath = join(outDir, `${name}-${version}.vsix`)
  const latestPath = join(outDir, `${name}-latest.vsix`)
  writeFileSync(versionedPath, zipBuf)
  writeFileSync(latestPath, zipBuf)
  return { versionedPath, latestPath, bytes: zipBuf.length }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isMain) {
  const res = buildVsix()
  if (!existsSync(res.versionedPath)) {
    throw new Error('Failed to write VSIX archive.')
  }
  console.log(`Built ${res.versionedPath} (${res.bytes} bytes)`)
  console.log(`Updated ${res.latestPath}`)
}
