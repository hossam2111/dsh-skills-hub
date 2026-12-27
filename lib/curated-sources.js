// Muse e61095b metadata, adapted to shared Skills Hub discovery state.
// Discovery records are not library skills and never auto-install.
const RAW = {
  "checkedAt": "2026-12-25",
  "domains": [
    "ui-design",
    "frontend",
    "code-understanding",
    "security",
    "reverse-engineering",
    "marketing",
    "seo",
    "research",
    "tooling"
  ],
  "policy": {
    "gate": [
      "license-verified",
      "skill-md-read",
      "scripts-reviewed",
      "skillspector-scan",
      "context-budget",
      "pinned-commit"
    ],
    "rule": "No source becomes approved or activated from a forwarded link alone. Pin an exact commit after review and scan.",
    "statuses": [
      "approved",
      "candidate",
      "reference"
    ]
  },
  "presets": [
    {
      "id": "mathboard-ui",
      "name": "TeachBoard UI",
      "note": "Activate only after gate; keep context small.",
      "sourceIds": [
        "impeccable",
        "emil-motion",
        "hallmark",
        "graphify"
      ],
      "ar": "واجهة TeachBoard"
    },
    {
      "id": "awfar-product-growth",
      "name": "Awfar Product & Growth",
      "note": "Product UI, codebase understanding and growth research.",
      "sourceIds": [
        "impeccable",
        "graphify",
        "marketing-skills",
        "last30days"
      ],
      "ar": "نمو منتج Awfar"
    },
    {
      "id": "tech-deutsch-seo-content",
      "name": "Tech Deutsch SEO & Content",
      "note": "Public pages, SEO and market research.",
      "sourceIds": [
        "hallmark",
        "claude-seo",
        "marketing-skills",
        "last30days"
      ],
      "ar": "سيو ومحتوى Tech Deutsch"
    },
    {
      "id": "faheem-growth",
      "name": "Faheem-like Growth",
      "note": "Landing, conversion and discovery.",
      "sourceIds": [
        "hallmark",
        "marketing-skills",
        "claude-seo",
        "last30days"
      ],
      "ar": "نمو Faheem"
    },
    {
      "id": "reverse-engineering-security",
      "name": "Reverse Engineering & Security",
      "note": "SkillSpector is gate-only, not an always-on skill.",
      "sourceIds": [
        "graphify",
        "reverse-skill",
        "skillspector"
      ],
      "ar": "التحليل الدفاعي والأمان"
    }
  ],
  "schemaVersion": 1,
  "sources": [
    {
      "description": "UI critique, audit, polish and anti-generic-AI detector commands.",
      "domain": "ui-design",
      "id": "impeccable",
      "kind": "skill",
      "license": "Apache-2.0",
      "name": "Impeccable",
      "owner": "pbakaus",
      "repo": "pbakaus/impeccable",
      "risks": [
        "detector/scripts require review",
        "large command surface"
      ],
      "selection": "core",
      "status": "candidate",
      "tags": [
        "audit",
        "polish",
        "accessibility",
        "anti-slop"
      ],
      "url": "https://github.com/pbakaus/impeccable",
      "version": "4.13.0 reported 2026-12-02; pin commit before approval",
      "ar": "مراجعة وتحسين الواجهات وإتاحة الوصول؛ يجب فحص الأوامر والسكربتات."
    },
    {
      "description": "Motion and interaction-detail guidance; select only relevant motion skills.",
      "domain": "frontend",
      "id": "emil-motion",
      "kind": "skill-collection",
      "license": "MIT",
      "name": "Emil Kowalski Skills (motion selection)",
      "owner": "emilkowalski",
      "repo": "emilkowalski/skills",
      "risks": [
        "do not activate whole collection"
      ],
      "selection": "selected-only",
      "status": "candidate",
      "tags": [
        "motion",
        "interaction",
        "animation"
      ],
      "url": "https://github.com/emilkowalski/skills",
      "version": "pin commit before approval",
      "ar": "مهارات منتقاة للحركة والتفاعل؛ لا تستورد المجموعة كاملة."
    },
    {
      "description": "Structure-first page design with anti-generic checks; chosen over Taste-Skill for this round because structure/checks fit dashboards and public pages, while Taste is more landing-page oriented.",
      "domain": "ui-design",
      "id": "hallmark",
      "kind": "skill",
      "license": "MIT",
      "name": "Hallmark",
      "owner": "Nutlope",
      "repo": "Nutlope/hallmark",
      "risks": [
        "browser checker scripts require review",
        "overlaps Impeccable"
      ],
      "selection": "one-of-taste-or-hallmark",
      "status": "candidate",
      "tags": [
        "layout",
        "themes",
        "anti-slop",
        "public-pages"
      ],
      "url": "https://github.com/Nutlope/hallmark",
      "version": "2.0.0 reported 2026-12-02; pin commit before approval",
      "ar": "تخطيط الصفحات ومراجعة التصميم؛ يتداخل مع Impeccable."
    },
    {
      "description": "Queryable knowledge graph from code, SQL, configs and PDFs.",
      "domain": "code-understanding",
      "id": "graphify",
      "kind": "skill-tool",
      "license": "Apache-2.0",
      "name": "Graphify",
      "owner": "Graphify-Labs",
      "repo": "Graphify-Labs/graphify",
      "risks": [
        "Python tool installation",
        "generated graph may contain project details"
      ],
      "selection": "core",
      "status": "candidate",
      "tags": [
        "knowledge-graph",
        "codebase",
        "docs"
      ],
      "url": "https://github.com/Graphify-Labs/graphify",
      "version": "pin commit before approval",
      "ar": "رسم معرفي للكود والمستندات؛ قد يحتوي على بيانات المشروع."
    },
    {
      "description": "Static security scanner for agent skills before installation; use no-LLM mode first.",
      "domain": "security",
      "id": "skillspector",
      "kind": "gate-tool",
      "license": "Apache-2.0",
      "name": "NVIDIA SkillSpector",
      "owner": "NVIDIA",
      "repo": "NVIDIA/SkillSpector",
      "risks": [
        "tool execution requires isolated review",
        "optional LLM mode may send content externally"
      ],
      "selection": "gate-only",
      "status": "candidate",
      "tags": [
        "scanner",
        "supply-chain",
        "prompt-injection"
      ],
      "url": "https://github.com/NVIDIA/SkillSpector",
      "version": "pin release/commit before use",
      "ar": "أداة فحص أمان خارجية؛ ليست مهارة للتفعيل داخل المشاريع."
    },
    {
      "description": "Reverse-engineering methodology routing; select defensive/analysis skills only.",
      "domain": "reverse-engineering",
      "id": "reverse-skill",
      "kind": "skill-collection",
      "license": "MIT core; check bundled submodules separately",
      "name": "Reverse-Skill (selected)",
      "owner": "zhaoxuya520",
      "repo": "zhaoxuya520/reverse-skill",
      "risks": [
        "offensive tooling",
        "submodule licenses may differ",
        "never activate whole pack"
      ],
      "selection": "selected-only",
      "status": "candidate",
      "tags": [
        "binary-analysis",
        "methodology",
        "evidence"
      ],
      "url": "https://github.com/zhaoxuya520/reverse-skill",
      "version": "pin commit before approval",
      "ar": "تحليل دفاعي محدد؛ يلزم التحقق من الأدوات والتراخيص الفرعية."
    },
    {
      "description": "CRO, copywriting, launch and growth playbooks; select project-relevant skills.",
      "domain": "marketing",
      "id": "marketing-skills",
      "kind": "skill-collection",
      "license": "MIT",
      "name": "MarketingSkills (selected)",
      "owner": "coreyhaines31",
      "repo": "coreyhaines31/marketingskills",
      "risks": [
        "large collection",
        "scripts require review"
      ],
      "selection": "selected-only",
      "status": "candidate",
      "tags": [
        "cro",
        "copywriting",
        "growth"
      ],
      "url": "https://github.com/coreyhaines31/marketingskills",
      "version": "pin commit before approval",
      "ar": "مهارات التسويق والنمو؛ اختر المهارات المناسبة للمشروع فقط."
    },
    {
      "description": "Technical SEO, schema, local SEO and AI-search audits; select relevant sub-skills.",
      "domain": "seo",
      "id": "claude-seo",
      "kind": "skill-collection",
      "license": "MIT",
      "name": "Claude-SEO (selected)",
      "owner": "AgriciDaniel",
      "repo": "AgriciDaniel/claude-seo",
      "risks": [
        "many scripts/agents",
        "optional live-data extensions"
      ],
      "selection": "selected-only",
      "status": "candidate",
      "tags": [
        "technical-seo",
        "schema",
        "local-seo",
        "ai-search"
      ],
      "url": "https://github.com/AgriciDaniel/claude-seo",
      "version": "pin commit before approval",
      "ar": "مهارات السيو التقني والمحتوى؛ راجع السكربتات والخدمات الخارجية."
    },
    {
      "description": "Recent social/web research across Reddit, X, YouTube and Hacker News.",
      "domain": "research",
      "id": "last30days",
      "kind": "skill",
      "license": "MIT",
      "name": "Last30Days",
      "owner": "mvanhorn",
      "repo": "mvanhorn/last30days-skill",
      "risks": [
        "optional API keys",
        "external services",
        "source quality varies"
      ],
      "selection": "no-keys-first",
      "status": "candidate",
      "tags": [
        "market-research",
        "competitors",
        "trends"
      ],
      "url": "https://github.com/mvanhorn/last30days-skill",
      "version": "pin commit before approval",
      "ar": "بحث حديث عبر الويب؛ قد يتطلب خدمات خارجية أو مفاتيح API."
    },
    {
      "description": "Fast Python package/project manager; environment tool, not a skill.",
      "domain": "tooling",
      "id": "uv",
      "kind": "environment-tool",
      "license": "MIT OR Apache-2.0",
      "name": "uv",
      "owner": "astral-sh",
      "repo": "astral-sh/uv",
      "risks": [
        "binary installation",
        "not part of skill library"
      ],
      "selection": "environment-only",
      "status": "reference",
      "tags": [
        "python",
        "packages",
        "environment"
      ],
      "url": "https://github.com/astral-sh/uv",
      "version": "pin release before use",
      "ar": "أداة إدارة بيئة Python؛ ليست مهارة قابلة للتفعيل."
    }
  ]
}

export const REVIEW_GATES = Object.freeze(['license-verified', 'skill-md-read', 'scripts-reviewed', 'skillspector-scan', 'context-budget', 'pinned-commit'])
const sourceStatuses = new Set(['candidate', 'reference'])
export function validateDiscoveryCatalog(catalog) {
  const errors = []
  if (catalog?.schemaVersion !== 1 || !Array.isArray(catalog.sources) || !Array.isArray(catalog.presets)) return ['Invalid discovery catalog']
  const ids = new Set()
  for (const source of catalog.sources) {
    if (!source || typeof source.id !== 'string' || !/^[a-z0-9-]+$/.test(source.id) || ids.has(source.id)) errors.push('Invalid or duplicate source ID')
    ids.add(source?.id)
    if (!sourceStatuses.has(source?.status)) errors.push('Discovery status must be candidate or reference; actual approval requires separately reviewed skill artifacts')
    if (!source?.repo || typeof source.owner !== 'string' || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(source.repo) ||
        source.repo.split('/')[0] !== source.owner || source.url !== 'https://github.com/' + source.repo) errors.push('Invalid GitHub source URL')
    if (!catalog.domains.includes(source?.domain) || !Array.isArray(source?.risks) || !source.risks.length || !Array.isArray(source?.tags) || !source.tags.length) errors.push('Incomplete source metadata')
  }
  const presetIds = new Set()
  for (const preset of catalog.presets) {
    if (typeof preset?.id !== 'string' || presetIds.has(preset.id) || !Array.isArray(preset.sourceIds) || preset.sourceIds.some(id => !ids.has(id))) errors.push('Invalid discovery preset')
    presetIds.add(preset?.id)
  }
  return errors
}

export function getCuratedDiscovery() {
  const errors = validateDiscoveryCatalog(RAW)
  if (errors.length) throw new Error(errors.join('; '))
  return {
    ...structuredClone(RAW),
    policy: { ...structuredClone(RAW.policy), statuses: ['candidate', 'reference'] },
    sources: RAW.sources.map(source => ({
      ...structuredClone(source),
      en: source.description,
      declaredLicense: source.license,
      // A license label or SHA is never proof of completed review.
      reviewGates: REVIEW_GATES.map(id => ({ id, done: false })),
      canActivate: false,
    })),
  }
}
