import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const MAX_READ_BYTES = 256 * 1024
const MAX_RECOMMENDED_SKILLS = 8

function readSmallText(projectRoot, relPath) {
  try {
    const full = join(projectRoot, relPath)
    if (!existsSync(full)) return ''
    const st = statSync(full)
    if (!st.isFile() || st.size > MAX_READ_BYTES) return ''
    return readFileSync(full, 'utf8')
  } catch {
    return ''
  }
}

/**
 * Inspects a project directory (read-only) and recommends matching skills and presets.
 */
export function analyzeProject(projectRoot, librarySkills = [], presets = []) {
  const empty = { detectedStack: [], recommendedSkills: [], recommendedPresets: [] }
  if (typeof projectRoot !== 'string' || projectRoot.trim() === '') return empty

  try {
    if (!existsSync(projectRoot)) return empty

    const has = (relPath) => {
      try {
        return existsSync(join(projectRoot, relPath))
      } catch {
        return false
      }
    }
    const hasAny = (paths) => paths.some((p) => has(p))

    const validSkills = new Set((librarySkills || []).map((s) => s.slug))
    const validPresets = new Set((presets || []).map((p) => p.id))

    const detectedStack = []
    const seenStacks = new Set()
    const primaryQueue = []
    const secondaryQueue = []
    const recommendedPresets = []
    const seenPresets = new Set()

    const addStack = (id, label, track) => {
      if (seenStacks.has(id)) return
      seenStacks.add(id)
      detectedStack.push({ id, label, track })
    }

    const addPrimary = (slug, reason) => {
      if (validSkills.has(slug)) primaryQueue.push({ slug, reason })
    }

    const addSecondary = (slug, reason) => {
      if (validSkills.has(slug)) secondaryQueue.push({ slug, reason })
    }

    const addPreset = (id, reasonAr, reasonEn) => {
      if (!validPresets.has(id) || seenPresets.has(id) || recommendedPresets.length >= 3) return
      seenPresets.add(id)
      recommendedPresets.push({ id, reasonAr, reasonEn })
    }

    let deps = {}
    const pkgText = readSmallText(projectRoot, 'package.json')
    if (pkgText) {
      try {
        const pkg = JSON.parse(pkgText)
        deps = {
          ...(pkg?.dependencies && typeof pkg.dependencies === 'object' ? pkg.dependencies : {}),
          ...(pkg?.devDependencies && typeof pkg.devDependencies === 'object' ? pkg.devDependencies : {}),
        }
      } catch {
        deps = {}
      }
    }

    // 1. Marketing & Brand context
    if (hasAny(['.agents/product-marketing.md', '.agents/brand.md', '.agents/design.md', 'docs/marketing'])) {
      addStack('marketing', 'Marketing & Brand', 'marketing-brand')
      addPrimary('product-marketing', 'Marketing Context')
      addPrimary('brand', 'Brand Identity')
      addPrimary('copywriting', 'Copy')
      addSecondary('marketing-plan', 'Strategy')
      addSecondary('seo-audit', 'SEO')
      addSecondary('cro', 'CRO')
      addPreset('brand-identity-studio', 'تطابق مع ملفات الهوية والتسويق في المشروع', 'Matches project brand & marketing docs')
      addPreset('marketing-research-strategy', 'تحليل السوق والمنافسين وخطة التسويق', 'Market research, competitors & plan')
      addPreset('marketing-content-ads', 'كتابة المحتوى والحملات التسويقية', 'Copywriting, social & paid ads')
    }

    // 2. Next.js / React
    const isNext = Boolean(deps.next) || hasAny(['next.config.js', 'next.config.mjs', 'next.config.ts'])
    if (isNext) {
      addStack('nextjs', 'Next.js', 'engineering')
      addPrimary('nextjs-app-router-patterns', 'Next.js')
      addSecondary('react-expert', 'React')
      addSecondary('frontend-design', 'UI')
    } else if (deps.react) {
      addStack('react', 'React', 'engineering')
      addPrimary('react-expert', 'React')
      addSecondary('frontend-design', 'UI')
    }

    // 3. TypeScript
    if (deps.typescript || has('tsconfig.json')) {
      addStack('typescript', 'TypeScript', 'engineering')
      addPrimary('typescript-pro', 'TypeScript')
    }

    // 4. Tailwind CSS
    if (
      deps.tailwindcss ||
      hasAny(['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs', 'tailwind.config.mjs'])
    ) {
      addStack('tailwind', 'Tailwind', 'design')
      addPrimary('tailwind-design-system', 'Tailwind')
      addSecondary('unslop', 'UI Polish')
    }

    // 5. NestJS / Node APIs
    if (deps['@nestjs/core']) {
      addStack('nestjs', 'NestJS', 'engineering')
      addPrimary('nestjs-expert', 'NestJS')
      addSecondary('api-design-principles', 'API')
    }
    if (deps.express || deps.fastify || deps.hono || deps.koa) {
      addStack('node-api', 'Node API', 'engineering')
      addPrimary('nodejs-backend-patterns', 'Node API')
      addSecondary('api-design-principles', 'API')
    }

    // 6. Databases (Prisma, Supabase, MongoDB)
    if (deps.prisma || deps['@prisma/client'] || has('prisma/schema.prisma')) {
      addStack('prisma', 'Prisma', 'engineering')
      addPrimary('prisma-client-api', 'Prisma')
      addSecondary('database-migration', 'Migrations')
    }
    if (deps['@supabase/supabase-js'] || has('supabase')) {
      addStack('supabase', 'Supabase', 'engineering')
      addPrimary('supabase-postgres-best-practices', 'Supabase')
      addSecondary('postgres-pro', 'Postgres')
    }
    if (deps.mongoose || deps.mongodb) {
      addStack('mongodb', 'MongoDB', 'engineering')
      addPrimary('mongodb-schema-design', 'MongoDB')
    }

    // 7. Playwright
    if (deps['@playwright/test'] || deps.playwright || hasAny(['playwright.config.js', 'playwright.config.ts'])) {
      addStack('playwright', 'Playwright', 'quality')
      addPrimary('playwright-expert', 'Playwright')
      addSecondary('webapp-testing', 'E2E')
    }

    // 8. Python / FastAPI
    if (hasAny(['pyproject.toml', 'requirements.txt'])) {
      addStack('python', 'Python', 'engineering')
      addPrimary('python-pro', 'Python')
      const pyText = `${readSmallText(projectRoot, 'pyproject.toml')}\n${readSmallText(projectRoot, 'requirements.txt')}`
      if (/fastapi/i.test(pyText)) {
        addPrimary('fastapi-expert', 'FastAPI')
      }
      addSecondary('python-testing-patterns', 'Testing')
    }

    // 9. Go
    if (has('go.mod')) {
      addStack('go', 'Go', 'engineering')
      addPrimary('golang-pro', 'Go')
    }

    // 10. Docker, Terraform, GitHub Actions
    if (hasAny(['Dockerfile', 'docker-compose.yml', 'docker-compose.yaml'])) {
      addStack('docker', 'Docker', 'engineering')
      addPrimary('docker-build-strategies', 'Docker')
      addSecondary('docker-compose-patterns', 'Compose')
    }
    if (has('terraform')) {
      addStack('terraform', 'Terraform', 'engineering')
      addPrimary('terraform-engineer', 'Terraform')
    }
    if (has('.github/workflows')) {
      addStack('ci', 'GitHub Actions', 'engineering')
      addPrimary('github-actions-templates', 'CI/CD')
    }

    // Presets for detected code signals
    const hasFrontendSignal = seenStacks.has('nextjs') || seenStacks.has('react') || seenStacks.has('tailwind')
    const hasCodeSignal =
      hasFrontendSignal ||
      seenStacks.has('typescript') ||
      seenStacks.has('nestjs') ||
      seenStacks.has('node-api') ||
      seenStacks.has('prisma') ||
      seenStacks.has('supabase') ||
      seenStacks.has('mongodb') ||
      seenStacks.has('playwright') ||
      seenStacks.has('python') ||
      seenStacks.has('go') ||
      seenStacks.has('docker') ||
      seenStacks.has('terraform') ||
      seenStacks.has('ci')

    if (hasFrontendSignal) {
      addPreset('web-full', 'تطابق مع مشروع ويب/واجهة أمامية', 'Matches detected web frontend')
      addPreset('ui-polish', 'تنظيف وتحسين جودة الواجهة', 'Polish and refine frontend UI')
      addPreset('pre-launch-audit', 'فحص الأمان قبل الإطلاق', 'Pre-launch security audit')
      addSecondary('verification-before-completion', 'Verification')
    } else if (hasCodeSignal) {
      addPreset('debug-pack', 'تشخيص الأخطاء والتحقق المنهجي', 'Systematic debugging & verification')
      addPreset('pre-launch-audit', 'فحص الأمان قبل الإطلاق', 'Pre-launch security audit')
      addPreset('superpowers-core', 'منهجية تخطيط واختبار ومراجعة الكود', 'Core planning, TDD & review workflow')
      addSecondary('verification-before-completion', 'Verification')
    }

    let limit = MAX_RECOMMENDED_SKILLS
    // Fallback when no signals are detected (empty or workspace-root folder)
    if (detectedStack.length === 0) {
      limit = 6
      addPreset('brand-identity-studio', 'لبناء براند وهوية من الصفر', 'Start a new brand & identity')
      addPreset('marketing-research-strategy', 'لتحليل السوق والمنافسين وخطة التسويق', 'Market research & marketing plan')
      addPreset('web-full', 'لبدء مشروع ويب منظم', 'Start a structured web project')
      addPrimary('product-marketing', 'Marketing')
      addPrimary('brand', 'Brand')
      addPrimary('brainstorming', 'Planning')
      addPrimary('writing-plans', 'Plans')
      addPrimary('marketing-plan', 'Strategy')
      addPrimary('verification-before-completion', 'Quality')
    }

    const recommendedSkills = []
    const seenSkills = new Set()
    for (const item of [...primaryQueue, ...secondaryQueue]) {
      if (recommendedSkills.length >= limit) break
      if (seenSkills.has(item.slug)) continue
      seenSkills.add(item.slug)
      recommendedSkills.push(item)
    }

    return { detectedStack, recommendedSkills, recommendedPresets }
  } catch {
    return empty
  }
}
