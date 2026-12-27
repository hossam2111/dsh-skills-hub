import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { SkillsHubService } from '../lib/service.js'
import { renderStandaloneHtml } from '../lib/standalone-ui.js'

const [bundlePath, output = 'skills-hub-preview.html'] = process.argv.slice(2)
if (!bundlePath) throw new Error('Usage: node scripts/build-browser-preview.mjs path/to/starter-skills-265.json [output.html]')
const directory = mkdtempSync(join(tmpdir(), 'dsh-preview-'))
try {
  const cwd = join(directory, 'teachboard')
  mkdirSync(cwd)
  writeFileSync(join(cwd,'package.json'), JSON.stringify({dependencies:{next:'15',react:'19',typescript:'5'}}))
  const service = new SkillsHubService({hubDir:join(directory,'hub')})
  const imported = service.importBundle(JSON.parse(readFileSync(bundlePath,'utf8')))
  if (imported.skills.errors.length) throw new Error('Bundle import has errors')
  // Only summary metadata is embedded. No downloaded scripts, files or raw SKILL.md bodies.
  const raw = service.getState({cwd})
  const root = '/demo/teachboard'
  const demoData = {...raw,hubDir:'Demo library',libraryDir:'Demo library',projectRoot:root,projectKey:root,project:{...raw.project,projectRoot:root,projectKey:root},contextPreview:'',globalSkills:[],workspaces:[],savedProjects:[]}
  writeFileSync(resolve(output),renderStandaloneHtml({mode:'demo',initialCwd:root,initialLang:'en',demoData}))
  console.log('Built browser-only preview:',resolve(output), imported.skills.imported.length,'library skills')
} finally {rmSync(directory,{recursive:true,force:true})}
