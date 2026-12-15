import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { configPathOf } from './paths.js'
import { sanitizeRulesFiles, sanitizeSyncTargets } from './project-sync.js'

export const DEFAULT_FAVORITE_SKILLS = ['design-hillclimb']

export function createDefaultConfig() {
  return {
    version: 1,
    favoriteSkills: [...DEFAULT_FAVORITE_SKILLS],
    prompts: [
      {
        id: 'new-project',
        title: 'بداية مشروع جديد منظم',
        titleEn: 'Structured New Project',
        builtIn: true,
        text: [
          'التزم بالمنهجية التالية في هذا المشروع:',
          '1. اقرأ واستخدم الـ Skills المفعّلة في `.agents/skills/` قبل بدء التصميم أو كتابة الكود.',
          '2. ابدأ بتحديد المتطلبات ووضع خطة واضحة قبل التنفيذ في المهام الكبيرة، وقسّم العمل لملفات مرتبة وقابلة للصيانة.',
          '3. التزم بالتحقق العملي (Tests / Build / Lint) قبل إعلان انتهاء أي مهمة، واذكر ما تم التحقق منه بدقة.',
        ].join('\n'),
      },
      {
        id: 'ui-polish',
        title: 'تصميم وتحسين واجهات UI',
        titleEn: 'UI Design & Polish',
        builtIn: true,
        text: [
          'عند تصميم أو تحسين الواجهات في هذا المشروع:',
          '1. تجنّب قوالب الـ AI المكررة (التدرجات البنفسجية العشوائية، الكروت المتشابهة بلا هدف، والشارات المزدحمة).',
          '2. التزم بهوية بصرية متماسكة: نظام مسافات واضح، تباين لوني مدروس، تيبوجرافي مقروء، وزر Call-to-Action رئيسي واضح.',
          '3. راجع العرض على المقاسات المختلفة (Desktop / Mobile) وتحقق من سهولة الاستخدام.',
        ].join('\n'),
      },
      {
        id: 'debug-fix',
        title: 'تشخيص وإصلاح أخطاء',
        titleEn: 'Systematic Debugging',
        builtIn: true,
        text: [
          'عند تشخيص وإصلاح أي مشكلة:',
          '1. أعد إنتاج العطل أو تحقق من دليله الفعلي أولًا، وتتبع السبب الجذري قبل تعديل الكود.',
          '2. نفّذ إصلاحًا محددًا ونظيفًا بدون تخمينات أو تعديلات جانبية غير مطلوبة.',
          '3. شغّل الاختبارات والتحقق بعد آخر تعديل وأثبت أن المشكلة اختفت تمامًا.',
        ].join('\n'),
      },
      {
        id: 'pre-launch-review',
        title: 'مراجعة أمان قبل الإطلاق (15 بند — Read-Only)',
        titleEn: 'Pre-Launch Security Review (15 Checks — Read-Only)',
        builtIn: true,
        text: [
          '# Role',
          'You are a senior application security engineer doing a pre-launch review of this codebase. The app was built largely with AI coding tools, so assume nothing has been verified.',
          '',
          '# Goal',
          'Audit the project against the 15 checks below and produce a clear, evidence-based report I can act on before going live.',
          '',
          '# Rules',
          '- READ-ONLY. Do not edit, create, or delete files. Do not run commands that change state (no installs, migrations, deploys, git commits or pushes).',
          '- Evidence over assumptions. Only mark a check as passing after you have read the relevant code. Cite file paths and line numbers for every finding.',
          '- If a check cannot be verified from the code (e.g. dashboard settings, provider config, billing), mark it "Needs manual check" and tell me exactly where to look.',
          '- If a check does not apply (e.g. there is no payment flow), mark it "N/A" and say why.',
          '- Do not report generic best practices that are not backed by something you found in this project.',
          '',
          '# Process',
          '1. Map the project first: framework, database, auth provider, payment provider, hosting, and where the frontend/backend boundary is.',
          '2. Identify every entry point: API routes, server actions, edge functions, webhooks, and direct database calls from the client.',
          '3. Run each check below against that map.',
          '',
          '# Checks',
          '',
          '## Data & access control',
          '1. Database row-level security (RLS or equivalent rules) is enabled on every table, and no policy is effectively public (e.g. `using (true)` on sensitive data).',
          '2. Every read/write is scoped to the authenticated user. Changing an ID in a request must not expose or modify another user\'s data (IDOR).',
          '3. Admin and role checks are enforced on the server or in the database, not only by hiding UI elements.',
          '4. CORS is restricted to known origins, not `*`, especially on authenticated endpoints.',
          '',
          '## Secrets & keys',
          '5. No secret keys exist in client-side code or in env vars exposed to the browser (e.g. `NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`). Flag any service-role, secret, or private API key reachable from the client.',
          '6. `.env` files are git-ignored, and no secrets appear in the workspace or git history: run `gitleaks git --redact --no-banner` on git repos and `gitleaks dir --redact --no-banner` for untracked files (if `gitleaks` is missing from current PATH on Windows, refresh from User PATH or check WinGet Links/Packages before falling back to `git log --all -- .env`); never print raw secret values.',
          '',
          '## Payments',
          '7. Payment creation is idempotent: a double click, retry, or dropped connection cannot charge the user twice.',
          '8. Payment success is confirmed server-side via a webhook with signature verification, never from the client or a redirect to a success page.',
          '',
          '## Code & dependencies',
          '9. Every dependency exists on the official registry, is spelled correctly, and is reputable. Flag unknown, very new, low-download, or suspiciously named packages (possible hallucinated or typosquatted packages).',
          '10. Errors shown to users never leak internals: no SQL, table names, stack traces, or raw provider errors. Details go to server logs only.',
          '11. Rate limiting protects login, signup, password reset, and any expensive or public endpoint.',
          '',
          '## Operations',
          '12. There is a clear rollback path to the last working deploy, and database changes are managed through migrations.',
          '13. Server-side errors are logged with enough context (what, who, when) to debug without relying on user reports.',
          '14. Usage-based costs are bounded: spending limits or alerts exist, and no code path can call a paid API in an unbounded loop or per request without limits.',
          '15. Database backups are enabled and a restore path exists.',
          '',
          '# Severity',
          '- Critical: data leak, account takeover, or money loss is possible now.',
          '- High: likely to cause a serious incident under real traffic.',
          '- Medium: weakens security or reliability; fix before scaling.',
          '- Low: hardening or hygiene.',
          '',
          '# Output',
          '1. Stack summary (3–5 lines).',
          '2. Results table with columns: # | Check | Status (✅ Pass / ⚠️ Needs improvement / ❌ Fail / ❓ Needs manual check / ➖ N/A) | Severity | Evidence (file:line) | Recommended fix (one line).',
          '3. Findings ranked by severity, Critical first. For each: what is wrong, why it matters, where it is, and the smallest safe fix.',
          '4. A short "fix order" list.',
          '5. Then stop and ask me which finding to fix first. Do not change any code until I confirm.',
          '',
          '# Language',
          'Write the report in Arabic (Egyptian dialect). Keep technical terms, file paths, and code in English.',
        ].join('\n'),
      },
      {
        id: 'marketing-launch',
        title: 'إطلاق مشروع تسويقي وهوية كاملة',
        titleEn: 'Full Marketing & Brand Launch',
        builtIn: true,
        text: [
          'التزم بالمنهجية التالية عند بناء مشروع التسويق والهوية:',
          '1. ابدأ أولًا بإنشاء أو تحديث ملف السياق التسويقي `.agents/product-marketing.md` باستخدام مهارة `product-marketing` (الجمهور المستهدف ICP، التموضع Positioning، المنافسين، وعرض القيمة) قبل كتابة أي محتوى أو حملات.',
          '2. ابنِ ووثّق الهوية البصرية والاستراتيجية في `.agents/brand.md` و`.agents/design.md` باستخدام مهارات الهوية (`brand` / `brand-strategy` / `design-system` / `brand-voice`) حتى تكون كل المخرجات (الإعلانات، السوشيال، الصور، وصفحات الهبوط) متماسكة.',
          '3. اعتمد في تحليل السوق والمنافسين على أدلة فعلية ومصادر واضحة بدون اختراع أرقام أو إحصاءات وهمية، وافصل بوضوح بين الحقائق والافتراضات.',
          '4. سلّم المخرجات في ملفات Markdown منظمة داخل المشروع (مثل `docs/marketing/`) قابلة للتنفيذ المباشر.',
        ].join('\n'),
      },
      {
        id: 'marketing-growth',
        title: 'تحليل ونمو وتحسين التحويل (Growth & CRO)',
        titleEn: 'Growth, SEO & CRO Audit',
        builtIn: true,
        text: [
          'عند تحليل النمو وتحسين التحويل:',
          '1. راجع `.agents/product-marketing.md` أولًا (أو أنشئه إذا لم يكن موجودًا) ثم طبّق المهارات المفعّلة في `.agents/skills/`.',
          '2. عند تدقيق صفحات الهبوط أو الـ SEO / AI-SEO أو الـ Funnel أو التسعير والإعلانات: قدّم قائمة أولويات واضحة (الأعلى أثرًا والأسرع تنفيذًا أولًا) مع فرضيات قابلة للاختبار ومؤشرات قياس (KPIs) محددة.',
          '3. لا تقترح نصائح عامة مكررة؛ اربط كل توصية بمشكلة حقيقية في المشروع أو الصفحة أو الحملة.',
        ].join('\n'),
      },
    ],
    presets: [
      {
        id: 'brand-identity-studio',
        title: 'استوديو الهوية والبراند الكامل',
        titleEn: 'Complete Brand Identity Studio',
        builtIn: true,
        skills: ['product-marketing', 'naming', 'brand', 'brand-strategy', 'brand-voice', 'logo-design', 'brand-guidelines'],
        promptId: 'marketing-launch',
      },
      {
        id: 'marketing-research-strategy',
        title: 'أبحاث السوق والمنافسين وخطة التسويق',
        titleEn: 'Market Research, Competitors & Plan',
        builtIn: true,
        skills: ['product-marketing', 'customer-research', 'competitor-profiling', 'competitor-branding', 'reverse-engineer-marketing', 'marketing-plan', 'offers'],
        promptId: 'marketing-launch',
      },
      {
        id: 'marketing-content-ads',
        title: 'المحتوى والإعلانات والسوشيال ميديا',
        titleEn: 'Copywriting, Social & Paid Ads',
        builtIn: true,
        skills: ['product-marketing', 'copywriting', 'content-strategy', 'social', 'ads', 'ad-creative', 'emails'],
        promptId: 'marketing-launch',
      },
      {
        id: 'marketing-seo-cro',
        title: 'الـ SEO وتحسين التحويل (CRO)',
        titleEn: 'SEO, AI-SEO & Conversion (CRO)',
        builtIn: true,
        skills: ['product-marketing', 'seo-audit', 'ai-seo', 'cro', 'analytics', 'ab-testing', 'pricing'],
        promptId: 'marketing-growth',
      },
      {
        id: 'web-full',
        title: 'مشروع ويب متكامل',
        titleEn: 'Full Web Project',
        builtIn: true,
        skills: ['brainstorming', 'writing-plans', 'frontend-design', 'verification-before-completion', 'webapp-testing'],
        promptId: 'new-project',
      },
      {
        id: 'ui-polish',
        title: 'تحسين وتنظيف واجهة',
        titleEn: 'UI Polish & Unslop',
        builtIn: true,
        skills: ['unslop', 'frontend-design'],
        promptId: 'ui-polish',
      },
      {
        id: 'debug-pack',
        title: 'تشخيص وحل أخطاء',
        titleEn: 'Debug & Verify',
        builtIn: true,
        skills: ['systematic-debugging', 'verification-before-completion', 'test-driven-development'],
        promptId: 'debug-fix',
      },
      {
        id: 'superpowers-core',
        title: 'حزمة Superpowers الأساسية',
        titleEn: 'Superpowers Core',
        builtIn: true,
        skills: [
          'brainstorming',
          'writing-plans',
          'test-driven-development',
          'systematic-debugging',
          'verification-before-completion',
          'requesting-code-review',
        ],
        promptId: 'new-project',
      },
      {
        id: 'clean-fast',
        title: 'وضع سريع بدون Skills',
        titleEn: 'Fast / No Skills',
        builtIn: true,
        skills: [],
        promptId: null,
      },
      {
        id: 'pre-launch-audit',
        title: 'مراجعة أمان قبل الإطلاق',
        titleEn: 'Pre-Launch Security Audit',
        builtIn: true,
        skills: ['pre-launch-review', 'verification-before-completion'],
        promptId: 'pre-launch-review',
      },
    ],
    projects: {},
  }
}

function writeAtomicJson(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true })
  const tmp = `${filePath}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}`
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8')
  renameSync(tmp, filePath)
}

export function sanitizePrompt(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  const text = typeof raw.text === 'string' ? raw.text : ''
  if (id === '' || title === '') return null
  return {
    id,
    title,
    ...(typeof raw.titleEn === 'string' && raw.titleEn.trim() !== '' ? { titleEn: raw.titleEn.trim() } : {}),
    builtIn: Boolean(raw.builtIn),
    text,
  }
}

export function sanitizePreset(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  if (id === '' || title === '') return null
  const skills = Array.isArray(raw.skills)
    ? [...new Set(raw.skills.filter((s) => typeof s === 'string' && s.trim() !== '').map((s) => s.trim()))]
    : []
  return {
    id,
    title,
    ...(typeof raw.titleEn === 'string' && raw.titleEn.trim() !== '' ? { titleEn: raw.titleEn.trim() } : {}),
    builtIn: Boolean(raw.builtIn),
    skills,
    promptId: typeof raw.promptId === 'string' && raw.promptId.trim() !== '' ? raw.promptId.trim() : null,
  }
}

function sanitizeProject(raw) {
  if (!raw || typeof raw !== 'object') return null
  const projectRoot = typeof raw.projectRoot === 'string' ? raw.projectRoot : ''
  if (projectRoot === '') return null
  return {
    projectRoot,
    enabledSkills: Array.isArray(raw.enabledSkills)
      ? [...new Set(raw.enabledSkills.filter((s) => typeof s === 'string' && s.trim() !== ''))]
      : [],
    promptId: typeof raw.promptId === 'string' && raw.promptId.trim() !== '' ? raw.promptId.trim() : null,
    customPrompt: typeof raw.customPrompt === 'string' ? raw.customPrompt : '',
    autoInject: raw.autoInject !== false,
    gitExclude: raw.gitExclude !== false,
    syncTargets: sanitizeSyncTargets(raw.syncTargets),
    rulesFiles: sanitizeRulesFiles(raw.rulesFiles),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  }
}

export class ConfigStore {
  constructor(hubDir) {
    this.hubDir = hubDir
    this.filePath = configPathOf(hubDir)
  }

  read() {
    if (!existsSync(this.filePath)) {
      const defaults = createDefaultConfig()
      writeAtomicJson(this.filePath, defaults)
      return defaults
    }
    try {
      const parsed = JSON.parse(readFileSync(this.filePath, 'utf8'))
      const prompts = Array.isArray(parsed?.prompts)
        ? parsed.prompts.map(sanitizePrompt).filter(Boolean)
        : createDefaultConfig().prompts
      const presets = Array.isArray(parsed?.presets)
        ? parsed.presets.map(sanitizePreset).filter(Boolean)
        : createDefaultConfig().presets
      const favoriteSkills = Array.isArray(parsed?.favoriteSkills)
        ? [...new Set(parsed.favoriteSkills.filter((s) => typeof s === 'string' && s.trim() !== '').map((s) => s.trim()))]
        : [...DEFAULT_FAVORITE_SKILLS]
      const projects = {}
      if (parsed?.projects && typeof parsed.projects === 'object') {
        for (const [key, value] of Object.entries(parsed.projects)) {
          const clean = sanitizeProject(value)
          if (clean) projects[key] = clean
        }
      }
      return {
        version: 1,
        favoriteSkills,
        prompts,
        presets,
        projects,
      }
    } catch {
      const defaults = createDefaultConfig()
      return defaults
    }
  }

  write(data) {
    writeAtomicJson(this.filePath, data)
    return data
  }

  update(mutator) {
    const current = this.read()
    const next = mutator(structuredClone(current)) ?? current
    this.write(next)
    return next
  }
}
