// Read-only presentation taxonomy. Existing user groups and skill identifiers remain unchanged.
const LEGACY = Object.freeze({
  "architecture": [
    "engineering",
    "Architecture"
  ],
  "backend": [
    "engineering",
    "Backend"
  ],
  "frontend": [
    "engineering",
    "Frontend"
  ],
  "database": [
    "data",
    "Databases"
  ],
  "devops": [
    "infrastructure",
    "Cloud & DevOps"
  ],
  "testing": [
    "quality",
    "Testing & Debugging"
  ],
  "security": [
    "security",
    "AppSec"
  ],
  "ui-design": [
    "design",
    "UI & UX"
  ],
  "brand-identity": [
    "design",
    "Brand & Creative"
  ],
  "marketing": [
    "business",
    "Marketing & Growth"
  ],
  "superpowers": [
    "agent-workflow",
    "Engineering Playbooks"
  ],
  "workflow": [
    "agent-workflow",
    "Planning & Research"
  ],
  "imported": [
    "custom",
    "Imported"
  ],
  "reverse-engineering": [
    "engineering",
    "Code Analysis"
  ]
})
const STARTER = new Map()
// Curated starter-library taxonomy grouped by original category and destination.
for (const [original, category, subcategory, slugs] of [
  ["architecture", "engineering", "Architecture", "architecture-decision-records architecture-designer architecture-patterns cloud-design-patterns cqrs-implementation event-store-design folder-structure-blueprint-generator legacy-modernizer monorepo-management senior-architect"],
  ["architecture", "quality", "Code Review & Refactoring", "code-review-excellence code-simplification"],
  ["backend", "engineering", "Backend", "api-and-interface-design api-design-principles api-designer error-handling-patterns fastapi-expert fullstack-guardian golang-pro graphql-architect nestjs-expert nodejs-backend-patterns openapi-spec-generation python-background-jobs python-pro websocket-engineer"],
  ["backend", "security", "Identity & Permissions", "auth-implementation-patterns"],
  ["backend", "engineering", "Architecture", "microservices-architect microservices-patterns saga-orchestration"],
  ["brand-identity", "design", "Visual & Creative", "art-direction collateral-design creative-direction motion-design product-film"],
  ["brand-identity", "design", "Brand & Creative", "brand brand-guidelines brand-story brand-strategy brand-voice competitor-branding logo-design naming"],
  ["brand-identity", "design", "UI & UX", "design-principles web-design"],
  ["brand-identity", "design", "UI Design Systems", "design-system"],
  ["database", "data", "Analytics & Science", "data-quality-frameworks data-storytelling jupyter-notebook kpi-dashboard-design pandas-pro product-analytics senior-data-engineer senior-data-scientist statistical-analyst"],
  ["database", "data", "Databases", "database-designer database-migration firebase-firestore mongodb-query-optimizer mongodb-schema-design neon-postgres postgres-pro postgresql-table-design prisma-client-api redis-core sql-optimization-patterns sql-pro supabase supabase-postgres-best-practices"],
  ["database", "security", "Identity & Permissions", "supabase-rls-policies"],
  ["devops", "infrastructure", "Cloud & DevOps", "api-gateway aws-architecture-diagram aws-cdk-python-setup aws-cost-optimize aws-lambda aws-serverless-deployment aws-solution-architect aws-step-functions aws-well-architected-review ci-cd-and-automation cloud-architect deployment-pipeline-design devops-engineer docker-build-strategies docker-compose-patterns dsql github-actions-templates gitops-workflow k8s-manifest-generator kubernetes-specialist terraform-engineer terraform-style-guide"],
  ["devops", "infrastructure", "Observability & Reliability", "aws-cloudwatch-investigation distributed-tracing monitoring-expert observability-and-instrumentation postmortem-writing sre-engineer"],
  ["frontend", "engineering", "Frontend", "angular-architect frontend-ui-engineering modern-javascript-patterns nextjs-app-router-patterns nextjs-developer nuxt-expert react-expert react-modernization react-state-management responsive-design senior-frontend typescript-advanced-types typescript-pro vue-expert web-component-design"],
  ["frontend", "design", "UI Design Systems", "shadcn tailwind-design-system"],
  ["imported", "agent-workflow", "Skill & Tool Authoring", "find-skills"],
  ["marketing", "business", "Product & Growth", "ab-testing churn-prevention cro marketing-psychology offers onboarding paywalls pricing referrals signup"],
  ["marketing", "business", "Content & Channels", "ad-creative ads content-strategy copy-editing copywriting emails events influencer-marketing public-relations sms social"],
  ["marketing", "business", "SEO & Discovery", "ai-seo aso directory-submissions link-building programmatic-seo schema seo-audit site-architecture"],
  ["marketing", "business", "Analytics & Attribution", "analytics attribution conversion-tracking"],
  ["marketing", "business", "Marketing & Growth", "co-marketing community-marketing free-tools launch lead-magnets marketing-loops popups"],
  ["marketing", "business", "Sales & CRM", "cold-email prospecting revops sales-enablement"],
  ["marketing", "business", "Research & Strategy", "competitor-profiling competitors customer-research marketing-council marketing-ideas marketing-plan product-marketing reverse-engineer-marketing"],
  ["marketing", "design", "Visual & Creative", "image video"],
  ["reverse-engineering", "engineering", "Code Analysis", "reverse-engineer-anything"],
  ["security", "security", "AppSec", "codeql differential-review pre-launch-review secrets-management secure-code-guardian security-and-hardening security-best-practices security-pen-testing security-review security-reviewer security-threat-model semgrep sharp-edges stride-analysis-patterns supply-chain-risk-auditor"],
  ["superpowers", "agent-workflow", "Planning & Research", "brainstorming writing-plans"],
  ["superpowers", "quality", "Testing & Debugging", "diagnosing-superpowers systematic-debugging test-driven-development verification-before-completion"],
  ["superpowers", "agent-workflow", "Collaboration & Execution", "dispatching-parallel-agents executing-plans finishing-a-development-branch subagent-driven-development using-git-worktrees using-superpowers"],
  ["superpowers", "quality", "Code Review & Refactoring", "receiving-code-review requesting-code-review"],
  ["superpowers", "agent-workflow", "Skill & Tool Authoring", "writing-skills"],
  ["testing", "quality", "Testing & Debugging", "browser-automation browser-testing-with-devtools chrome-devtools debugging-and-error-recovery debugging-strategies e2e-testing-patterns javascript-testing-patterns mutation-testing playwright playwright-expert playwright-explore-website playwright-generate-test playwright-interactive property-based-testing python-testing-patterns test-master ui-screenshots web-perf webapp-testing"],
  ["ui-design", "design", "Accessibility & Localization", "a11y-audit accessibility-compliance accessibility-engineering i18n-localization screen-reader-testing wcag-audit-patterns"],
  ["ui-design", "agent-workflow", "Context & Memory", "agents-md context-engineering llm-cost-optimizer prompt-engineering-patterns session-guard"],
  ["ui-design", "design", "UI & UX", "anti-ui-slop design-qa frontend-design interaction-design penpot-uiux-design premium-frontend-ui ui-styling ui-ux-pro-max unslop ux-researcher-designer visual-design-foundations web-design-reviewer"],
  ["ui-design", "design", "Visual & Creative", "canvas-design"],
  ["ui-design", "agent-workflow", "Communication", "caveman"],
  ["ui-design", "design", "UI Design Systems", "design-system-patterns theme-factory"],
  ["workflow", "agent-workflow", "Planning & Research", "autoresearch idea-refine interview-me planning-and-task-breakdown research-summarizer source-driven-development spec-driven-development the-fool"],
  ["workflow", "business", "Research & Strategy", "business-name-fit competitive-landscape market-research social-evidence-research"],
  ["workflow", "agent-workflow", "Collaboration & Execution", "changelog-automation"],
  ["workflow", "productivity", "Documents & Office", "docx pdf pptx xlsx"],
  ["workflow", "agent-workflow", "Skill & Tool Authoring", "mcp-builder skill-creator"],
]) {
  for (const slug of slugs.split(' ')) STARTER.set(slug, [original, category, subcategory])
}

export const CATALOG_CATEGORIES = Object.freeze({
  "engineering": [
    "Engineering",
    "الهندسة والتطوير"
  ],
  "data": [
    "Data & Analytics",
    "البيانات والتحليل"
  ],
  "infrastructure": [
    "Cloud & Infrastructure",
    "السحابة والبنية التحتية"
  ],
  "quality": [
    "Quality & Testing",
    "الجودة والاختبار"
  ],
  "security": [
    "Security",
    "الأمان"
  ],
  "design": [
    "Design & Creative",
    "التصميم والإبداع"
  ],
  "business": [
    "Business & Growth",
    "الأعمال والنمو"
  ],
  "agent-workflow": [
    "Agent Workflows",
    "سير عمل الوكلاء"
  ],
  "productivity": [
    "Productivity & Documents",
    "الإنتاجية والمستندات"
  ],
  "custom": [
    "Custom & Other",
    "مخصصة وأخرى"
  ]
})
export const CATALOG_SUBTITLES = Object.freeze({
  "Architecture": "المعمارية",
  "Backend": "الخلفية",
  "Frontend": "الواجهات الأمامية",
  "Databases": "قواعد البيانات",
  "Cloud & DevOps": "السحابة وDevOps",
  "Testing & Debugging": "الاختبار وتصحيح الأخطاء",
  "AppSec": "أمن التطبيقات",
  "UI & UX": "تجربة وتصميم الواجهات",
  "Brand & Creative": "الهوية والإبداع",
  "Marketing & Growth": "التسويق والنمو",
  "Engineering Playbooks": "خطط العمل الهندسية",
  "Planning & Research": "التخطيط والبحث",
  "Imported": "مستوردة",
  "Code Analysis": "تحليل الكود",
  "Context & Memory": "السياق والذاكرة",
  "Communication": "التواصل",
  "Skill & Tool Authoring": "بناء المهارات والأدوات",
  "Research & Strategy": "البحث والاستراتيجية",
  "Documents & Office": "المستندات المكتبية",
  "Analytics & Science": "التحليل وعلوم البيانات",
  "Code Review & Refactoring": "مراجعة الكود وإعادة هيكلته",
  "Accessibility & Localization": "إمكانية الوصول والتعريب",
  "UI Design Systems": "أنظمة التصميم",
  "Visual & Creative": "التصميم المرئي",
  "Identity & Permissions": "الهوية والصلاحيات",
  "Observability & Reliability": "المراقبة والاعتمادية",
  "Sales & CRM": "المبيعات وإدارة العملاء",
  "Product & Growth": "المنتج والنمو",
  "SEO & Discovery": "البحث وSEO",
  "Content & Channels": "المحتوى والقنوات",
  "Analytics & Attribution": "تحليل التسويق",
  "Collaboration & Execution": "التعاون والتنفيذ"
})
export const CATALOG_SOURCES = Object.freeze([
  {
    "repo": "anthropics/skills",
    "url": "https://github.com/anthropics/skills",
    "en": "Official Anthropic skills",
    "ar": "مهارات Anthropic الرسمية",
    "kind": "direct"
  },
  {
    "repo": "openai/skills",
    "url": "https://github.com/openai/skills",
    "en": "Official Codex catalog",
    "ar": "كتالوج Codex الرسمي",
    "kind": "direct"
  },
  {
    "repo": "alirezarezvani/claude-skills",
    "url": "https://github.com/alirezarezvani/claude-skills",
    "en": "Engineering, product and business",
    "ar": "التطوير والمنتج والأعمال",
    "kind": "direct"
  },
  {
    "repo": "github/awesome-copilot",
    "url": "https://github.com/github/awesome-copilot",
    "en": "Copilot community skills",
    "ar": "مهارات Copilot المجتمعية",
    "kind": "direct"
  },
  {
    "repo": "wshobson/agents",
    "url": "https://github.com/wshobson/agents",
    "en": "Cross-agent plugins and skills",
    "ar": "إضافات ومهارات متعددة الوكلاء",
    "kind": "direct"
  },
  {
    "repo": "sickn33/agentic-awesome-skills",
    "url": "https://github.com/sickn33/agentic-awesome-skills",
    "en": "Large multi-agent catalog",
    "ar": "كتالوج مهارات كبير",
    "kind": "direct"
  },
  {
    "repo": "VoltAgent/awesome-openclaw-skills",
    "url": "https://github.com/VoltAgent/awesome-openclaw-skills",
    "en": "Discovery index; follow original skill links",
    "ar": "فهرس اكتشاف؛ استخدم رابط المهارة الأصلي",
    "kind": "index"
  }
])

export function describeCatalogSkill(skill) {
  const starter = STARTER.get(skill.slug)
  // Only recategorize known starter skills if the original group still matches.
  // An explicitly reassigned or custom user category is preserved.
  const known = starter && starter[0] === skill.group ? starter.slice(1) : null
  const legacy = Object.hasOwn(LEGACY, skill.group) ? LEGACY[skill.group] : null
  const [catalogGroup, catalogSubcategory] = known || legacy || [Object.hasOwn(CATALOG_CATEGORIES, skill.group) ? skill.group : 'custom', skill.group === 'custom' ? '' : skill.group]
  let sourceLabel = ''
  try {
    const url = new URL(skill.sourceUrl)
    if (url.protocol === 'https:' && !url.username && !url.password) {
      const parts = url.pathname.split('/').filter(Boolean)
      sourceLabel = url.hostname === 'github.com' && parts.length >= 2 ? parts.slice(0, 2).join('/').replace(/\.git$/, '') : url.hostname
    }
  } catch { /* local or missing metadata */ }
  return { catalogGroup, catalogSubcategory, sourceLabel }
}
