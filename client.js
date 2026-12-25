window.__ModuleLoader__.load({
  id: 'dsh-skills-hub',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const { createElement: h, useState, useEffect, useRef } = React;

    const NS = 'skills-hub';

    const DICT_AR = {
      'section.label': 'مركز المهارات',
      'pill.label': 'المهارات',
      'pill.title': 'إدارة المهارات والقواعد البرمجية للمشروع الحالي',
      'modal.title': 'مركز المهارات',
      'modal.subtitle': 'مهارات المشروع وقوالب البداية والمزامنة',
      'modal.close': 'إغلاق',
      'tab.project': 'مساحة العمل',
      'tab.add': 'المصادر والاستيراد',
      'tab.prompts': 'القواعد',
      'tab.library': 'مكتبتي',
      'tab.portable': 'النقل والـ IDEs',
      'project.pathLabel': 'مجلد المشروع',
      'project.pathPlaceholder': 'مسار مجلد المشروع',
      'project.pickWorkspace': 'اختر من مشاريع ZadLoop',
      'project.loadPath': 'تحميل',
      'project.presets': 'قوالب البداية السريعة',
      'project.savePreset': 'حفظ كقالب',
      'project.presetNamePh': 'اسم القالب الجديد',
      'project.save': 'حفظ',
      'project.cancel': 'إلغاء',
      'project.searchPh': 'ابحث بالاسم أو الوصف أو المصدر... ',
      'catalog.sourceUnknown': 'مصدر غير موثق',
      'catalog.licenseUnknown': 'ترخيص غير مسجل',
      'catalog.sourceAll': 'كل المصادر',
      'catalog.licenseAll': 'كل التراخيص',
      'catalog.sourcesTitle': 'دليل المصادر',
      'catalog.sourcesHint': 'اختر مصدراً للبحث أو أدخل رابط مهارة محددة. لا يتم التثبيت تلقائياً.',
      'catalog.index': 'فهرس روابط',
      'catalog.curated': 'مصادر ميوز المنتقاة',
      'catalog.curatedHint': 'للاكتشاف فقط؛ الترخيص المعلن ليس ترخيصاً محققاً ولا توجد مهارة معتمدة هنا.',
      'catalog.candidate': 'مرشحة • غير معتمدة',
      'catalog.reference': 'مرجع / أداة',
      'catalog.readSource': 'راجع المصدر',
      'catalog.plans': 'خطط الاستكشاف (لا تُفعّل مهارات)',
      'project.workspace': 'مساحة عمل المشروع',
      'project.workspaceHint': 'اكتشف المهارات، خصص مشروعك، وراجع التغييرات قبل المزامنة.',
      'project.metricLibrary': 'في المكتبة',
      'project.metricActive': 'محددة',
      'project.metricRecommended': 'مقترحة',
      'project.review': 'مراجعة التغييرات',
      'project.reviewAdd': 'إضافة',
      'project.reviewRemove': 'إزالة',
      'project.reviewKeep': 'مزامنة / إبقاء',
      'project.reviewConflict': 'تعارض مع مهارة مخصصة',
      'project.reviewNoChange': 'لا تغييرات في المهارات',
      'project.reviewHint': 'تأكد من المسارات والتغييرات قبل التطبيق. المهارات المخصصة محمية.',
      'project.loadBeforeApply': 'حمّل مسار المشروع أولاً لمراجعة التغييرات بأمان.',
      'project.allGroups': 'الكل',
      'project.selectAll': 'تحديد الكل',
      'project.clearGroup': 'مسح المحدد',
      'project.clearAll': 'مسح الكل',
      'project.noSkills': 'لا توجد مهارات مطابقة، جرّب كلمة بحث أخرى أو أضف مهارة جديدة',
      'project.unmanagedNote': 'مهارات يدوية محفوظة في المشروع:',
      'project.viewFavorites': 'المفضلة',
      'project.viewPresets': 'قوالب جاهزة',
      'project.viewActive': 'مفعّل للمشروع',
      'project.viewRecommended': 'مقترح للمشروع',
      'project.favoritesEmptyTitle': 'لا توجد مهارات مفضلة بعد',
      'project.favoritesEmptyHint': 'اضغط على أيقونة النجمة في أي مهارة لتثبيتها هنا والوصول إليها بسرعة.',
      'project.enableFavorites': 'تفعيل كل المفضلة',
      'skill.favoriteAdd': 'إضافة للمفضلة',
      'skill.favoriteRemove': 'إزالة من المفضلة',
      'library.favoritesOnly': 'المفضلة فقط',
      'project.presetsMarketingTitle': 'التسويق والهوية (Marketing & Brand)',
      'project.presetsDevTitle': 'التطوير والأمان (Engineering & Security)',
      'project.budgetEmpty': 'لم يتم اختيار مهارات',
      'project.budgetOptimal': 'مثالي ({n}/8)',
      'project.budgetModerate': 'متوسط ({n} — راقب حجم السياق)',
      'project.budgetHeavy': 'مزدحم ({n} — يستهلك Tokens)',
      'project.detectedStack': 'تم اكتشاف:',
      'project.activeEmptyTitle': 'لا توجد مهارات مفعّلة حاليًا لهذا المشروع',
      'project.activeEmptyHint': 'اختر قالب بداية جاهز أو تصفح مهارات التسويق والهندسة لتفعيل ما يناسب مرحلتك الحالية فقط.',
      'project.browsePresets': 'استعرض قوالب البداية',
      'project.browseMarketing': 'تصفح مهارات التسويق',
      'project.recEmptyTitle': 'لم نكتشف ملفات إطار عمل محدد في هذا المجلد',
      'project.recEmptyHint': 'إليك أفضل نقاط البداية المقترحة لهذا المشروع:',
      'project.recPacksTitle': 'قوالب البداية المقترحة',
      'project.recSkillsTitle': 'المهارات المقترحة للمشروع',
      'project.enableRecommended': 'تفعيل كل المقترح',
      'project.searchResults': 'نتائج البحث في كل المكتبة ({count})',
      'project.showMore': 'عرض المزيد (+{count})',
      'project.configToggle': 'إعدادات القالب والمزامنة',
      'project.starterPrompt': 'قالب البداية والقواعد الثابتة',
      'project.promptNone': 'بدون قالب بداية',
      'project.customPromptPh': 'تعليمات خاصة بالمشروع الحالي (تتجاوز القالب المختار أعلاه عند الكتابة)',
      'project.previewContext': 'معاينة السياق المحقون',
      'project.hidePreview': 'إخفاء المعاينة',
      'project.targetsTitle': 'أهداف المزامنة (تعمل مع عدة بيئات)',
      'project.rulesTitle': 'تحديث ملفات القواعد في جذر المشروع',
      'project.rulesHint': 'يتم التحديث داخل علامات مخصصة فقط بدون المساس بمحتواك المكتوب مسبقًا',
      'project.autoInject': 'حقن السياق تلقائيًا عند بداية المحادثة (Antigravity وCodex)',
      'project.gitExclude': 'إخفاء مجلدات المهارات محليًا عبر .git/info/exclude',
      'project.apply': 'تطبيق على المشروع',
      'project.applying': 'جاري التطبيق',
      'project.copy': 'نسخ السياق',
      'project.copied': 'تم نسخ السياق للحافظة',
      'project.applied': 'تمت مزامنة {count} مهارة إلى {targets} وحفظ الإعدادات',
      'project.unsaved': 'تغييرات غير محفوظة',
      'project.syncedDot': 'متزامن',
      'project.dockSummary': '{skills} مهارة مفعّلة · {targets} أهداف',
      'add.gitTitle': 'استيراد من GitHub أو Git URL',
      'add.gitHint': 'يدعم رابط المستودع أو المجلد أو الاختصار مثل obra/superpowers',
      'add.gitUrlPh': 'https://github.com/owner/repo أو owner/repo',
      'add.filterPh': 'تصفية اسم المهارة (اختياري)',
      'add.groupPh': 'اسم المجموعة (مثل ui-design)',
      'add.overwrite': 'استبدال إذا كانت موجودة مسبقًا',
      'add.importGitBtn': 'استيراد من Git',
      'add.importing': 'جاري الاستيراد',
      'add.customTitle': 'إنشاء أو لصق مهارة جديدة',
      'add.modeStructured': 'نموذج منظم',
      'add.modeRaw': 'لصق SKILL.md',
      'add.slugPh': 'الاسم المختصر (kebab-case مثل api-rules)',
      'add.descPh': 'وصف مختصر يوضّح متى يعتمد الوكيل هذه المهارة',
      'add.notePh': 'ملاحظة اختيارية (مثل: يحتاج Playwright)',
      'add.bodyPh': 'اكتب تعليمات المهارة بصيغة Markdown',
      'add.rawPh': '---\nname: my-skill\ndescription: متى تُستخدم هذه المهارة\n---\n\n# التعليمات',
      'add.saveSkillBtn': 'حفظ في المكتبة',
      'add.localTitle': 'استيراد من مجلد محلي أو مهارات الجهاز',
      'add.localPathPh': 'مسار مجلد محلي يحتوي SKILL.md',
      'add.importLocalBtn': 'استيراد المجلد',
      'add.globalFound': 'مهارات متاحة على جهازك (غير مفروضة تلقائيًا)',
      'add.importOne': 'إضافة للمكتبة',
      'add.inLibrary': 'في المكتبة',
      'add.libraryPath': 'مسار المكتبة المركزية',
      'prompts.title': 'قوالب البداية المحفوظة',
      'prompts.newBtn': 'قالب جديد',
      'prompts.titlePh': 'عنوان القالب',
      'prompts.textPh': 'نص القواعد والتعليمات الأساسية',
      'prompts.saveBtn': 'حفظ القالب',
      'prompts.deleteBtn': 'حذف',
      'prompts.confirmDelete': 'تأكيد الحذف؟',
      'library.title': 'المهارات في المكتبة ({count})',
      'library.rescan': 'تحديث',
      'library.viewEdit': 'عرض وتعديل',
      'library.delete': 'حذف',
      'library.saveRaw': 'حفظ التعديلات',
      'library.back': 'رجوع للقائمة',
      'portable.exportTitle': 'تصدير المكتبة كاملة لملف واحد',
      'portable.exportHint': 'يجمع كل المهارات بملفاتها الفرعية مع قوالب البداية والـ Presets لنقلها لأي جهاز آخر',
      'portable.exportBtn': 'تصدير ملف الحزمة (JSON)',
      'portable.exporting': 'جاري التصدير',
      'portable.exported': 'تم تنزيل حزمة فيها {skills} مهارة و{prompts} قالب بداية',
      'portable.importTitle': 'استيراد حزمة من جهاز آخر',
      'portable.importHint': 'اختر ملف حزمة بصيغة JSON سبق تصديره من مركز المهارات',
      'portable.importBtn': 'اختيار ملف الحزمة واستيراده',
      'portable.importing': 'جاري الاستيراد',
      'portable.imported': 'تم استيراد {skills} مهارة ({skipped} موجودة مسبقًا) و{prompts} قالب و{presets} تجميعة',
      'portable.setupTitle': 'التشغيل والتثبيت على VS Code وأي جهاز آخر',
      'portable.setupHint': 'نفس النواة والواجهة تعمل داخل ZadLoop وVS Code أو كواجهة ويب محلية مستقلة',
      'portable.copiedCmd': 'تم نسخ الأمر',
      'common.loading': 'جاري التحميل',
      'common.errorPrefix': 'خطأ: ',
    };

    const DICT_EN = {
      'section.label': 'Skills hub',
      'pill.label': 'Skills',
      'pill.title': 'Manage active project Skills & Starter Prompt',
      'modal.title': 'Skills Hub',
      'modal.subtitle': 'Project skills, starter rules & cross-IDE sync',
      'modal.close': 'Close',
      'tab.project': 'Workspace',
      'tab.add': 'Sources & Import',
      'tab.prompts': 'Starter Prompts',
      'tab.library': 'My Library',
      'tab.portable': 'Portable & IDEs',
      'project.pathLabel': 'Project folder',
      'project.pathPlaceholder': 'Enter or select a project folder path',
      'project.pickWorkspace': 'Pick a ZadLoop project',
      'project.loadPath': 'Load',
      'project.presets': 'Starter Packs',
      'project.savePreset': 'Save Preset',
      'project.presetNamePh': 'New preset title',
      'project.save': 'Save',
      'project.cancel': 'Cancel',
      'project.searchPh': 'Search by name, description or source...',
      'catalog.sourceUnknown': 'Unrecorded source',
      'catalog.licenseUnknown': 'Unrecorded license',
      'catalog.sourceAll': 'All sources',
      'catalog.licenseAll': 'All licenses',
      'catalog.sourcesTitle': 'Source directory',
      'catalog.sourcesHint': 'Choose a source to browse or paste a specific skill URL. Nothing installs automatically.',
      'catalog.index': 'Discovery index',
      'catalog.curated': 'Muse curated sources',
      'catalog.curatedHint': 'Discovery only; declared licenses are unverified and no source here is approved.',
      'catalog.candidate': 'Candidate • not approved',
      'catalog.reference': 'Reference / tool',
      'catalog.readSource': 'Review source',
      'catalog.plans': 'Discovery plans (not activation presets)',
      'project.workspace': 'Project workspace',
      'project.workspaceHint': 'Discover skills, configure your project, and review changes before syncing.',
      'project.metricLibrary': 'In library',
      'project.metricActive': 'Selected',
      'project.metricRecommended': 'Recommended',
      'project.review': 'Review changes',
      'project.reviewAdd': 'Add',
      'project.reviewRemove': 'Remove',
      'project.reviewKeep': 'Sync / keep',
      'project.reviewConflict': 'Conflict with custom skill',
      'project.reviewNoChange': 'No skill changes',
      'project.reviewHint': 'Review paths and changes before applying. Custom skills are protected.',
      'project.loadBeforeApply': 'Load the project path first to review changes safely.',
      'project.allGroups': 'All',
      'project.selectAll': 'Select all',
      'project.clearGroup': 'Clear group',
      'project.clearAll': 'Clear all',
      'project.noSkills': 'No matching skills found. Try another keyword or add a custom skill',
      'project.unmanagedNote': 'Manual repo skills preserved:',
      'project.viewFavorites': 'Favorites',
      'project.viewPresets': 'Starter Packs',
      'project.viewActive': 'Active',
      'project.viewRecommended': 'Recommended',
      'project.favoritesEmptyTitle': 'No favorite skills yet',
      'project.favoritesEmptyHint': 'Click the star icon on any skill card to pin it here for quick picking.',
      'project.enableFavorites': 'Enable all favorites',
      'skill.favoriteAdd': 'Add to favorites',
      'skill.favoriteRemove': 'Remove from favorites',
      'library.favoritesOnly': 'Favorites only',
      'project.presetsMarketingTitle': 'Marketing & Brand',
      'project.presetsDevTitle': 'Engineering & Security',
      'project.budgetEmpty': 'No skills selected',
      'project.budgetOptimal': 'Optimal ({n}/8)',
      'project.budgetModerate': 'Moderate ({n} active)',
      'project.budgetHeavy': 'Heavy ({n} — high token use)',
      'project.detectedStack': 'Detected:',
      'project.activeEmptyTitle': 'No skills selected for this project yet',
      'project.activeEmptyHint': 'Pick a Starter Pack or browse Marketing & Engineering categories to enable only what your current phase needs.',
      'project.browsePresets': 'Browse Starter Packs',
      'project.browseMarketing': 'Browse Marketing Skills',
      'project.recEmptyTitle': 'No specific framework files found in this folder',
      'project.recEmptyHint': 'Here are recommended starting points for this project:',
      'project.recPacksTitle': 'Recommended Starter Packs',
      'project.recSkillsTitle': 'Recommended Skills',
      'project.enableRecommended': 'Enable all recommended',
      'project.searchResults': 'Search results across library ({count})',
      'project.showMore': 'Show more (+{count})',
      'project.configToggle': 'Starter Prompt & Sync Settings',
      'project.starterPrompt': 'Starter Prompt & Persistent Rules',
      'project.promptNone': 'No Starter Prompt',
      'project.customPromptPh': 'Write project-specific instructions (overrides the selected template above when non-empty)',
      'project.previewContext': 'Preview Injected Context',
      'project.hidePreview': 'Hide Preview',
      'project.targetsTitle': 'Sync Targets (Cross-IDE)',
      'project.rulesTitle': 'Managed Root Rules Files',
      'project.rulesHint': 'Updates only inside managed comment markers; your existing content stays intact',
      'project.autoInject': 'Auto-inject context at session start (Antigravity & Codex)',
      'project.gitExclude': 'Exclude synced skill folders locally via .git/info/exclude',
      'project.apply': 'Apply to Project',
      'project.applying': 'Applying',
      'project.copy': 'Copy Context',
      'project.copied': 'Context copied to clipboard',
      'project.applied': 'Synced {count} skill(s) to {targets} and saved settings',
      'project.unsaved': 'Unsaved changes',
      'project.syncedDot': 'Synced',
      'project.dockSummary': '{skills} active · {targets} target(s)',
      'add.gitTitle': 'Import from GitHub / Git URL',
      'add.gitHint': 'Supports full HTTPS URLs, subdirectories, or owner/repo shorthand',
      'add.gitUrlPh': 'https://github.com/owner/repo or owner/repo',
      'add.filterPh': 'Filter skill name (optional)',
      'add.groupPh': 'Group name (e.g. ui-design)',
      'add.overwrite': 'Overwrite if already in library',
      'add.importGitBtn': 'Import from Git',
      'add.importing': 'Importing',
      'add.customTitle': 'Create or Paste a Custom Skill',
      'add.modeStructured': 'Structured Form',
      'add.modeRaw': 'Paste SKILL.md',
      'add.slugPh': 'Skill slug (kebab-case, e.g. api-rules)',
      'add.descPh': 'Short description telling the model when to load this skill',
      'add.notePh': 'Optional note (e.g. Requires Playwright)',
      'add.bodyPh': 'Write Markdown instructions for this skill',
      'add.rawPh': '---\nname: my-skill\ndescription: When to use this skill\n---\n\n# Instructions',
      'add.saveSkillBtn': 'Save to Library',
      'add.localTitle': 'Import from Local Folder or Machine Skills',
      'add.localPathPh': 'Local folder path containing SKILL.md',
      'add.importLocalBtn': 'Import Folder',
      'add.globalFound': 'Skills found on this machine:',
      'add.importOne': 'Add to Library',
      'add.inLibrary': 'In Library',
      'add.libraryPath': 'Central library folder',
      'prompts.title': 'Saved Starter Prompts',
      'prompts.newBtn': 'New Prompt',
      'prompts.titlePh': 'Prompt title',
      'prompts.textPh': 'Starter instructions and rules',
      'prompts.saveBtn': 'Save Prompt',
      'prompts.deleteBtn': 'Delete',
      'prompts.confirmDelete': 'Confirm?',
      'library.title': 'Library Skills ({count})',
      'library.rescan': 'Rescan',
      'library.viewEdit': 'View / Edit',
      'library.delete': 'Delete',
      'library.saveRaw': 'Save Changes',
      'library.back': 'Back to List',
      'portable.exportTitle': 'Export Full Library Bundle',
      'portable.exportHint': 'Packages all skills (including nested files), starter prompts, and presets into one JSON snapshot',
      'portable.exportBtn': 'Download Bundle (JSON)',
      'portable.exporting': 'Exporting',
      'portable.exported': 'Downloaded bundle with {skills} skill(s) and {prompts} prompt(s)',
      'portable.importTitle': 'Import Bundle from Another Machine',
      'portable.importHint': 'Select a previously exported skills-hub JSON bundle file',
      'portable.importBtn': 'Choose Bundle JSON & Import',
      'portable.importing': 'Importing',
      'portable.imported': 'Imported {skills} skill(s) ({skipped} skipped), {prompts} prompt(s), {presets} preset(s)',
      'portable.setupTitle': 'Install on VS Code, Cursor & Other PCs',
      'portable.setupHint': 'Same core engine runs inside ZadLoop, VS Code / Cursor extensions, and standalone local web UI',
      'portable.copiedCmd': 'Command copied',
      'common.loading': 'Loading',
      'common.errorPrefix': 'Error: ',
    };

    const GROUP_LABELS = {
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

    const TARGET_DEFS = [
      { key: 'agents', dir: '.agents/skills', hintAr: 'ZadLoop وCodex وAntigravity', hintEn: 'ZadLoop, Codex & AGY' },
      { key: 'claude', dir: '.claude/skills', hintAr: 'Claude Code', hintEn: 'Claude Code' },
      { key: 'github', dir: '.github/skills', hintAr: 'VS Code Copilot', hintEn: 'VS Code Copilot' },
      { key: 'cursor', dir: '.cursor/skills', hintAr: 'Cursor', hintEn: 'Cursor IDE' },
    ];

    const RULES_DEFS = [
      { key: 'AGENTS.md', hintAr: 'ملف قواعد الوكلاء القياسي', hintEn: 'Open agent rules' },
      { key: 'CLAUDE.md', hintAr: 'ملف قواعد Claude Code', hintEn: 'Claude Code rules' },
    ];

    const SIDEBAR_TRACKS = [
      {
        id: 'marketing-brand',
        ar: 'الأعمال والتصميم',
        en: 'Business & Design',
        groups: ['business', 'design', 'marketing', 'brand-identity'],
      },
      {
        id: 'engineering',
        ar: 'البناء والصيانة',
        en: 'Build & Maintain',
        groups: ['engineering', 'data', 'infrastructure', 'quality', 'security', 'frontend', 'backend', 'database', 'architecture', 'devops', 'superpowers'],
      },
      {
        id: 'design-quality',
        ar: 'الوكلاء والإنتاجية',
        en: 'Agents & Productivity',
        groups: ['agent-workflow', 'productivity', 'ui-design', 'testing', 'workflow', 'reverse-engineering'],
      },
      {
        id: 'other',
        ar: 'مخصصة وأخرى',
        en: 'Custom & Other',
        groups: ['custom', 'imported'],
      },
    ];

    const MARKETING_SUBTOPICS = [
      {
        id: 'strategy',
        ar: 'الاستراتيجية والأبحاث',
        en: 'Strategy & Research',
        slugs: [
          'product-marketing', 'customer-research', 'competitor-profiling', 'competitors',
          'reverse-engineer-marketing', 'marketing-plan', 'marketing-council', 'marketing-ideas',
          'marketing-psychology', 'marketing-loops', 'offers', 'pricing', 'launch',
        ],
      },
      {
        id: 'content',
        ar: 'المحتوى والكتابة',
        en: 'Content & Copy',
        slugs: [
          'copywriting', 'copy-editing', 'content-strategy', 'emails', 'cold-email',
          'sms', 'lead-magnets', 'image', 'video',
        ],
      },
      {
        id: 'acquisition',
        ar: 'الإعلانات والسوشيال',
        en: 'Ads & Social',
        slugs: [
          'ads', 'ad-creative', 'social', 'influencer-marketing', 'community-marketing',
          'co-marketing', 'public-relations', 'events', 'directory-submissions', 'aso',
        ],
      },
      {
        id: 'seo-cro',
        ar: 'SEO والتحويل',
        en: 'SEO & CRO',
        slugs: [
          'seo-audit', 'ai-seo', 'programmatic-seo', 'site-architecture', 'link-building',
          'schema', 'cro', 'signup', 'onboarding', 'popups', 'paywalls',
        ],
      },
      {
        id: 'growth-sales',
        ar: 'التحليل والنمو والمبيعات',
        en: 'Analytics & Sales',
        slugs: [
          'analytics', 'conversion-tracking', 'attribution', 'ab-testing', 'churn-prevention',
          'referrals', 'free-tools', 'prospecting', 'revops', 'sales-enablement',
        ],
      },
    ];

    const PRESET_META = {
      'brand-identity-studio': {
        track: 'marketing',
        ar: 'تأسيس الاسم والهوية البصرية والصوت ودليل البراند',
        en: 'Naming, visual direction, brand voice & style guide',
      },
      'marketing-research-strategy': {
        track: 'marketing',
        ar: 'دراسة السوق والعملاء والمنافسين وخطة التسويق والعروض',
        en: 'Customer research, competitors, positioning & plan',
      },
      'marketing-content-ads': {
        track: 'marketing',
        ar: 'كتابة الصفحات والمحتوى والسوشيال والإعلانات والإيميلات',
        en: 'Landing copy, content, social, paid ads & email flows',
      },
      'marketing-seo-cro': {
        track: 'marketing',
        ar: 'فحص SEO والبحث بالذكاء الاصطناعي ورفع التحويل والتسعير',
        en: 'SEO, AI search, CRO, analytics, A/B tests & pricing',
      },
      'web-full': {
        track: 'dev',
        ar: 'من التخطيط وتصميم الواجهات حتى الاختبار والتحقق',
        en: 'Planning, frontend design, Playwright testing & verification',
      },
      'ui-polish': {
        track: 'dev',
        ar: 'إزالة القوالب النمطية وصقل التصميم والهوية البصرية',
        en: 'Strip AI slop and craft a sharper custom interface',
      },
      'debug-pack': {
        track: 'dev',
        ar: 'تشخيص جذري للأعطال مع اختبارات وتحقق قبل الإغلاق',
        en: 'Root-cause debugging, TDD & completion verification',
      },
      'superpowers-core': {
        track: 'dev',
        ar: 'سير عمل هندسي متكامل: تخطيط وTDD ومراجعة كود',
        en: 'Full engineering workflow: planning, TDD & code review',
      },
      'pre-launch-audit': {
        track: 'dev',
        ar: 'مراجعة أمان شاملة (15 بند Read-Only) قبل الإطلاق',
        en: '15-point read-only security review before going live',
      },
      'clean-fast': {
        track: 'dev',
        ar: 'جلسة خفيفة بدون حقن مهارات أو قواعد إضافية',
        en: 'Lightweight session with zero injected skills',
      },
    };

    const hasArabicText = (text) => /[\u0600-\u06FF]/.test(String(text || ''));

    const ICON_PATHS = {
      layers: [
        ['rect', { x: 3, y: 4, width: 18, height: 6, rx: 1.5 }],
        ['rect', { x: 3, y: 14, width: 8, height: 6, rx: 1.5 }],
        ['rect', { x: 14, y: 14, width: 7, height: 6, rx: 1.5 }],
      ],
      folder: [
        ['path', { d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' }],
      ],
      plus: [
        ['path', { d: 'M12 5v14M5 12h14' }],
      ],
      fileText: [
        ['path', { d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z' }],
        ['path', { d: 'M14 3v5h5M9 13h6M9 17h4' }],
      ],
      book: [
        ['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z' }],
        ['path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }],
      ],
      portable: [
        ['rect', { x: 3, y: 4, width: 18, height: 6, rx: 1.5 }],
        ['rect', { x: 3, y: 14, width: 18, height: 6, rx: 1.5 }],
        ['path', { d: 'M7 7h.01M7 17h.01' }],
      ],
      search: [
        ['circle', { cx: 11, cy: 11, r: 7 }],
        ['path', { d: 'm20 20-3.5-3.5' }],
      ],
      check: [
        ['path', { d: 'm5 12.5 4.2 4.2L19 7' }],
      ],
      x: [
        ['path', { d: 'M18 6 6 18M6 6l12 12' }],
      ],
      copy: [
        ['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }],
        ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }],
      ],
      refresh: [
        ['path', { d: 'M3 12a9 9 0 0 1 15.3-6.3L21 8' }],
        ['path', { d: 'M21 3v5h-5' }],
        ['path', { d: 'M21 12a9 9 0 0 1-15.3 6.3L3 16' }],
      ],
      trash: [
        ['path', { d: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3' }],
      ],
      edit: [
        ['path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z' }],
      ],
      gitBranch: [
        ['circle', { cx: 6, cy: 6, r: 2.5 }],
        ['circle', { cx: 18, cy: 8, r: 2.5 }],
        ['circle', { cx: 6, cy: 18, r: 2.5 }],
        ['path', { d: 'M6 8.5v7M18 10.5c0 4-4 5-12 5' }],
      ],
      download: [
        ['path', { d: 'M12 4v11m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' }],
      ],
      upload: [
        ['path', { d: 'M12 15V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' }],
      ],
      sliders: [
        ['path', { d: 'M4 6h16M4 12h16M4 18h16' }],
        ['circle', { cx: 8, cy: 6, r: 2 }],
        ['circle', { cx: 15, cy: 12, r: 2 }],
        ['circle', { cx: 10, cy: 18, r: 2 }],
      ],
      star: [
        ['path', { d: 'M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z' }],
      ],
      chevron: [
        ['path', { d: 'm9 6 6 6-6 6' }],
      ],
    };

    function icon(name, size = 15, extraClass = '') {
      const shapes = ICON_PATHS[name] || ICON_PATHS.layers;
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: size,
          height: size,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.65,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          className: `skhub-icon${extraClass ? ' ' + extraClass : ''}`,
        },
        ...shapes.map(([tag, attrs], idx) => h(tag, { key: idx, ...attrs })),
      );
    }

    const CSS_TEXT = `
@keyframes skhub-enter {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .skhub-dialog {
    animation: none !important;
  }
}
.skhub-icon {
  display: inline-block;
  flex-shrink: 0;
}
[dir="rtl"] .skhub-icon-dir {
  transform: scaleX(-1);
}
.skhub-num {
  font-variant-numeric: tabular-nums;
}
.skhub-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  padding-inline: 10px 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1), transform 100ms ease;
}
.skhub-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l4);
}
.skhub-pill:active {
  transform: scale(0.985);
}
.skhub-pill:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-idle-primary);
  flex-shrink: 0;
}
.skhub-pill-dot.is-active {
  background: var(--dsw-alias-state-success-primary);
}
.skhub-pill-sep {
  width: 1px;
  height: 12px;
  background: var(--dsw-alias-border-l2);
}
.skhub-pill-count {
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  min-width: 14px;
  text-align: center;
}
.skhub-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: var(--dsw-alias-bg-mask-3);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.skhub-dialog {
  width: min(1060px, 96vw);
  height: min(88vh, 840px);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 48px var(--dsw-alias-bg-mask-2);
  animation: skhub-enter 160ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-dialog[dir="rtl"], .skhub-shell[dir="rtl"] {
  letter-spacing: 0;
  text-align: start;
}
.skhub-dialog[dir="rtl"] *, .skhub-shell[dir="rtl"] * {
  letter-spacing: 0;
}
.skhub-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.skhub-dialog-brand {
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
.skhub-dialog-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--dsw-alias-label-primary);
}
.skhub-dialog-sub {
  font-size: 12px;
  line-height: 1.4;
  color: var(--dsw-alias-label-tertiary);
}
.skhub-dialog-head-end {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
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
  font-weight: 500;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.skhub-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-icon-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.skhub-icon-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-shell {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.65;
}
.skhub-nav-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  overflow-x: auto;
  flex-shrink: 0;
}
.skhub-shell.is-inline .skhub-nav-bar {
  padding-inline: 0;
  background: transparent;
  margin-bottom: 12px;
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
  line-height: 1.4;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-tab:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.skhub-tab:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-tab.is-active {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l3);
  font-weight: 600;
}
.skhub-tab-count {
  font-variant-numeric: tabular-nums;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary);
}
.skhub-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 20px;
}
.skhub-shell.is-inline .skhub-scroll {
  padding: 0;
  overflow: visible;
}
.skhub-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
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
  color: var(--dsw-alias-label-primary);
}
.skhub-muted {
  font-size: 12px;
  line-height: 1.55;
  color: var(--dsw-alias-label-tertiary);
}
.skhub-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.skhub-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.skhub-input, .skhub-select, .skhub-textarea {
  width: 100%;
  box-sizing: border-box;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
  line-height: 1.5;
  font-family: inherit;
  transition: border-color 140ms cubic-bezier(0.2, 0, 0, 1), background-color 140ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-input:focus, .skhub-select:focus, .skhub-textarea:focus {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}
[dir="rtl"] .skhub-input-ltr:placeholder-shown {
  text-align: end;
}
.skhub-textarea {
  min-height: 96px;
  resize: vertical;
  line-height: 1.6;
}
.skhub-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}
.skhub-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}
.skhub-search-icon {
  position: absolute;
  inset-inline-start: 12px;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
  display: inline-flex;
}
.skhub-search-input {
  padding-inline-start: 36px;
  padding-inline-end: 32px;
}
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
.skhub-search-clear:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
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
  line-height: 1.3;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1), opacity 140ms ease, transform 100ms ease;
}
.skhub-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l4);
}
.skhub-btn:active:not(:disabled) {
  transform: scale(0.985);
}
.skhub-btn:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.skhub-btn-primary {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-on-color);
  font-weight: 600;
}
.skhub-btn-primary:hover:not(:disabled) {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
  opacity: 0.92;
}
.skhub-btn-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--dsw-alias-label-secondary);
  padding: 4px 8px;
  font-size: 12px;
}
.skhub-btn-ghost:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: transparent;
  color: var(--dsw-alias-label-primary);
}
.skhub-btn-danger {
  border-color: var(--dsw-alias-border-l3);
  color: var(--dsw-alias-state-error-primary);
}
.skhub-btn-danger:hover:not(:disabled) {
  border-color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-state-error-tertiary);
}
.skhub-btn-sm {
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 6px;
}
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
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms ease;
}
.skhub-preset-card:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l3);
}
.skhub-preset-card:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-preset-card.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
}
.skhub-preset-card.is-active::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 8px;
  bottom: 8px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary);
}
.skhub-preset-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.skhub-preset-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--dsw-alias-label-primary);
}
.skhub-preset-sub {
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--dsw-alias-label-tertiary);
}
.skhub-preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
}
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
.skhub-filter-rail {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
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
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.skhub-filter-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.skhub-filter-pill.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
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
.skhub-budget-pill.is-optimal {
  border-color: var(--dsw-alias-state-success-primary);
  background: var(--dsw-alias-state-success-tertiary);
  color: var(--dsw-alias-state-success-primary);
}
.skhub-budget-pill.is-moderate {
  border-color: var(--dsw-alias-state-warn-primary);
  background: var(--dsw-alias-state-warn-tertiary);
  color: var(--dsw-alias-state-warn-label);
}
.skhub-budget-pill.is-heavy {
  border-color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-state-error-tertiary);
  color: var(--dsw-alias-state-error-primary);
}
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
.skhub-chip-x:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.skhub-workbench {
  display: grid;
  grid-template-columns: 228px 1fr;
  min-height: 410px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
.skhub-shell.is-inline .skhub-workbench {
  min-height: 440px;
  max-height: 620px;
}
.skhub-sidebar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 8px;
  border-inline-end: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  overflow-y: auto;
  max-height: 540px;
}
.skhub-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.skhub-nav-group-title {
  padding: 4px 8px 2px;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary);
}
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
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.skhub-nav-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.skhub-nav-item.is-active {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l3);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.skhub-nav-item.is-active::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 5px;
  bottom: 5px;
  width: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary);
}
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
.skhub-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-height: 540px;
}
.skhub-pane-head {
  padding: 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  flex-shrink: 0;
}
.skhub-pane-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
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
  transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1);
}
.skhub-skill-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l3);
}
.skhub-skill-item:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.skhub-skill-item.is-checked {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
}
.skhub-skill-item.is-checked::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 8px;
  bottom: 8px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary);
}
.skhub-skill-edit-btn,
.skhub-star-btn {
  width: 24px;
  height: 24px;
  border-color: transparent;
  transition: opacity 120ms ease, background-color 120ms ease, color 120ms ease;
}
.skhub-star-btn {
  opacity: 0.48;
}
.skhub-star-btn:hover {
  opacity: 1;
  color: var(--dsw-alias-state-warn-primary);
}
.skhub-star-btn.is-fav,
.skhub-star-icon.is-fav {
  opacity: 1;
  color: var(--dsw-alias-state-warn-primary);
}
.skhub-star-btn.is-fav path,
.skhub-star-icon.is-fav path {
  fill: currentColor;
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
  transition: background-color 120ms ease, border-color 120ms ease;
}
.skhub-skill-item.is-checked .skhub-check-box,
.skhub-target-pill.is-active .skhub-check-box {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
}
@media (hover: hover) {
  .skhub-skill-edit-btn {
    opacity: 0;
  }
  .skhub-skill-item:hover .skhub-skill-edit-btn,
  .skhub-skill-item:focus-within .skhub-skill-edit-btn {
    opacity: 1;
  }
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
.skhub-skill-desc[dir="ltr"] {
  text-align: left;
}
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
.skhub-accordion {
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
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
  transition: background-color 140ms ease;
}
.skhub-accordion-head:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.skhub-accordion-body {
  padding: 12px 14px 14px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
@media (max-width: 780px) {
  .skhub-workbench {
    grid-template-columns: 1fr;
  }
  .skhub-sidebar {
    flex-direction: row;
    flex-wrap: nowrap;
    overflow-x: auto;
    border-inline-end: none;
    border-bottom: 1px solid var(--dsw-alias-border-l2);
    max-height: none;
  }
  .skhub-nav-group {
    flex-direction: row;
    align-items: center;
  }
  .skhub-nav-group-title {
    display: none;
  }
  .skhub-nav-item {
    width: auto;
    white-space: nowrap;
  }
  .skhub-pane {
    max-height: 480px;
  }
}
.skhub-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.3;
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
  border: 1px solid var(--dsw-alias-border-l2);
}
.skhub-badge-warn {
  color: var(--dsw-alias-state-warn-label);
  background: var(--dsw-alias-state-warn-tertiary);
  border-color: var(--dsw-alias-border-l2);
}
.skhub-target-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  gap: 8px;
}
.skhub-target-pill {
  position: relative;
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
  transition: background-color 140ms ease, border-color 140ms ease;
}
.skhub-target-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l3);
}
.skhub-target-pill.is-active {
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
  transition: background-color 140ms ease, border-color 140ms ease;
}
.skhub-switch:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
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
.skhub-switch[aria-checked="true"] .skhub-switch-thumb {
  transform: translateX(14px);
}
[dir="rtl"] .skhub-switch[aria-checked="true"] .skhub-switch-thumb {
  transform: translateX(-14px);
}
.skhub-banner {
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  line-height: 1.5;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-module-platform);
  margin-bottom: 12px;
}
.skhub-banner.is-ok {
  border-color: var(--dsw-alias-state-success-primary);
  background: var(--dsw-alias-state-success-tertiary);
}
.skhub-banner.is-err {
  border-color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-state-error-tertiary);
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
  transition: background-color 140ms ease, border-color 140ms ease;
}
.skhub-list-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-l3);
}
.skhub-list-row.is-active {
  background: var(--dsw-alias-bg-layer-3);
  border-color: var(--dsw-alias-border-selected);
}
.skhub-list-row.is-active::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary);
}
.skhub-code-box {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 180px;
  overflow-y: auto;
}
@media (max-width: 640px) {
  .skhub-library-controls { flex-wrap:wrap !important; }
  .skhub-library-controls .skhub-search-wrap { flex:1 1 100% !important; min-width:0; }
  .skhub-library-controls .skhub-select { min-width:0 !important; max-width:100%; flex:1 1 auto; }
  .skhub-library-controls .skhub-filter-pill { max-width:100%; }
  .skhub-list-row.skhub-library-entry { flex-direction:column; align-items:stretch; }
  .skhub-list-row.skhub-library-entry > .skhub-row { justify-content:flex-end; }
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
.skhub-skill-meta { display:flex; flex-wrap:wrap; align-items:center; gap:6px; font-size:11px; }
.skhub-skill-meta .skhub-muted { overflow-wrap:anywhere; }
.skhub-source-directory { padding:10px 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; }
.skhub-source-directory summary { cursor:pointer; font-weight:600; }
.skhub-review { width:100%; display:grid; gap:8px; padding:12px; max-height:240px; overflow:auto; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-base); }
.skhub-review-row { display:grid; gap:4px; padding-bottom:8px; border-bottom:1px solid var(--dsw-alias-border-l2); }
.skhub-review-row:last-child { border-bottom:0; padding-bottom:0; }
.skhub-review-row bdi { overflow-wrap:anywhere; }
.skhub-dock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 20px;
  background: var(--dsw-alias-bg-layer-1);
  border-top: 1px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.skhub-shell.is-inline .skhub-dock {
  position: sticky;
  bottom: 0;
  margin-top: 16px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l3);
  padding: 12px 16px;
}
.skhub-unsaved-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-warn-primary);
  margin-inline-end: 6px;
}
.skhub-cmd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
}
`;

    function createStore() {
      const listeners = new Set();
      let rev = 0;
      return {
        getRev: () => rev,
        notify() {
          rev++;
          for (const fn of listeners) fn();
        },
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      };
    }

    const hubStore = createStore();
    const modalStore = {
      open: false,
      sessionId: '',
      cwd: '',
      listeners: new Set(),
      setOpen(open, sessionId, cwd) {
        this.open = Boolean(open);
        if (sessionId !== undefined) this.sessionId = sessionId;
        if (cwd !== undefined) this.cwd = cwd;
        for (const fn of this.listeners) fn();
      },
      subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
      },
    };
    const hostManager = {
      activeId: null,
      hosts: new Map(),
      register(id, setActive) {
        this.hosts.set(id, setActive);
        if (this.activeId === null) {
          this.activeId = id;
          setActive(true);
        }
        return () => {
          this.hosts.delete(id);
          if (this.activeId === id) {
            const next = this.hosts.keys().next();
            this.activeId = next.done ? null : next.value;
            if (this.activeId !== null) {
              this.hosts.get(this.activeId)?.(true);
            }
          }
        };
      },
      claim(id) {
        this.activeId = id;
        for (const [hid, fn] of this.hosts.entries()) fn(hid === id);
      },
    };

    async function apiGet(path) {
      const res = await fetch(path, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || data?.ok === false) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      return data;
    }

    async function apiPost(path, body) {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
      });
      const data = await res.json();
      if (!res.ok || data?.ok === false) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      return data;
    }

    function useLocaleLang(locale) {
      const [snap, setSnap] = useState(() => ({
        active: locale?.getSnapshot?.()?.active || 'en',
        rev: locale?.getSnapshot?.()?.revision || 0,
      }));
      useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined;
        return locale.subscribe(() => {
          const cur = locale.getSnapshot?.();
          setSnap({ active: cur?.active || 'en', rev: cur?.revision || 0 });
        });
      }, [locale]);
      const lang = String(snap.active || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en';
      const dict = lang === 'ar' ? DICT_AR : DICT_EN;
      const t = (key, params) => {
        let out = dict[key] ?? DICT_EN[key] ?? key;
        if (params) {
          for (const [k, v] of Object.entries(params)) {
            out = out.replaceAll(`{${k}}`, String(v));
          }
        }
        return out;
      };
      return { lang, isRtl: lang === 'ar', t };
    }

    function ToggleSwitch({ checked, onToggle, label }) {
      return h(
        'div',
        { className: 'skhub-switch-row', onClick: () => onToggle(!checked) },
        h(
          'button',
          {
            type: 'button',
            role: 'switch',
            'aria-checked': checked ? 'true' : 'false',
            'aria-label': label,
            className: 'skhub-switch',
            onClick: (e) => {
              e.stopPropagation();
              onToggle(!checked);
            },
          },
          h('span', { className: 'skhub-switch-thumb' }),
        ),
        h('span', { style: { fontSize: '12.5px', color: 'var(--dsw-alias-label-secondary)' } }, label),
      );
    }

    function CheckIndicator({ checked }) {
      return h(
        'span',
        { className: 'skhub-check-box', 'aria-hidden': 'true' },
        checked ? icon('check', 11) : null,
      );
    }

    function matchesCatalogSkill(skill, query, categoryLabel, subcategoryLabel) {
    const fields = [skill.slug, skill.name, skill.description, skill.group, skill.originalGroup, categoryLabel, skill.catalogSubcategory, subcategoryLabel, skill.sourceLabel, skill.sourceCommit, skill.sourcePath, skill.license, skill.note]
      .filter(Boolean).join(' ').normalize('NFKD').toLowerCase().replace(/[\u064B-\u065F]/g, '');
    return query.normalize('NFKD').toLowerCase().replace(/[\u064B-\u065F]/g, '').split(/\s+/).filter(Boolean).every((term) => fields.includes(term));
  }

    function SkillsHubPanel({ initialSessionId = '', initialCwd = '', inDialog = false, onProjectMeta }) {
      const localeSvc = SkillsHubPanel._locale;
      const { lang, isRtl, t } = useLocaleLang(localeSvc);
      const [tab, setTab] = useState('project');
      const [activeCwd, setActiveCwd] = useState(initialCwd || '');
      const [pathDraft, setPathDraft] = useState(initialCwd || '');
      const [data, setData] = useState(null);
      const [loading, setLoading] = useState(true);
      const [banner, setBanner] = useState(null);

      // Project draft state
      const [selectedSkills, setSelectedSkills] = useState([]);
      const [promptId, setPromptId] = useState('new-project');
      const [customPrompt, setCustomPrompt] = useState('');
      const [autoInject, setAutoInject] = useState(true);
      const [gitExclude, setGitExclude] = useState(true);
      const [syncTargets, setSyncTargets] = useState(['agents']);
      const [rulesFiles, setRulesFiles] = useState([]);
      const [searchQ, setSearchQ] = useState('');
      const [activeView, setActiveView] = useState('presets');
      const [mktSubtopic, setMktSubtopic] = useState('all');
      const [skillPageLimit, setSkillPageLimit] = useState(40);
      const [configOpen, setConfigOpen] = useState(false);
      const [showPreview, setShowPreview] = useState(false);
      const [savingProject, setSavingProject] = useState(false);
      const [reviewOpen, setReviewOpen] = useState(false);
      const [showPresetForm, setShowPresetForm] = useState(false);
      const [presetTitle, setPresetTitle] = useState('');

      // Add skill state
      const [gitUrl, setGitUrl] = useState('');
      const [gitFilter, setGitFilter] = useState('');
      const [gitGroup, setGitGroup] = useState('');
      const [gitOverwrite, setGitOverwrite] = useState(false);
      const [gitBusy, setGitBusy] = useState(false);

      const [customMode, setCustomMode] = useState('structured');
      const [customSlug, setCustomSlug] = useState('');
      const [customDesc, setCustomDesc] = useState('');
      const [customGroup, setCustomGroup] = useState('custom');
      const [customNote, setCustomNote] = useState('');
      const [customBody, setCustomBody] = useState('');
      const [rawSkillMd, setRawSkillMd] = useState('');
      const [customOverwrite, setCustomOverwrite] = useState(false);
      const [localPath, setLocalPath] = useState('');

      // Prompts tab state
      const [editPromptId, setEditPromptId] = useState('');
      const [editPromptTitle, setEditPromptTitle] = useState('');
      const [editPromptText, setEditPromptText] = useState('');
      const [confirmDeletePromptId, setConfirmDeletePromptId] = useState('');

      // Library tab state
      const [libSearch, setLibSearch] = useState('');
      const [libGroup, setLibGroup] = useState('all');
      const [libSource, setLibSource] = useState('all');
      const [libLicense, setLibLicense] = useState('all');
      const [libFavOnly, setLibFavOnly] = useState(false);
      const [libPageLimit, setLibPageLimit] = useState(40);
      const [viewingSlug, setViewingSlug] = useState('');
      const [viewingRaw, setViewingRaw] = useState('');
      const [viewingGroup, setViewingGroup] = useState('');
      const [viewingNote, setViewingNote] = useState('');
      const [confirmDeleteSkill, setConfirmDeleteSkill] = useState('');

      // Portable tab state
      const [portableOverwrite, setPortableOverwrite] = useState(false);
      const [portableBusy, setPortableBusy] = useState(false);
      const fileInputRef = useRef(null);

      const loadState = async (cwdOverride, opts = {}) => {
        setLoading(true);
        try {
          const targetCwd = cwdOverride !== undefined ? cwdOverride : activeCwd;
          const qs = new URLSearchParams();
          if (initialSessionId) qs.set('sessionId', initialSessionId);
          if (targetCwd) qs.set('cwd', targetCwd);
          const res = await apiGet(`/plugins/skills-hub/state?${qs.toString()}`);
          setData(res);
          if (cwdOverride !== undefined) setReviewOpen(false);
          const resolvedRoot = res.projectRoot || targetCwd || '';
          setActiveCwd(resolvedRoot);
          setPathDraft(resolvedRoot);
          onProjectMeta?.(resolvedRoot);
          if (res.project) {
            const enabled = res.project.enabledSkills || [];
            setSelectedSkills(enabled);
            setPromptId(res.project.promptId || '');
            setCustomPrompt(res.project.customPrompt || '');
            setAutoInject(res.project.autoInject !== false);
            setGitExclude(res.project.gitExclude !== false);
            setSyncTargets(Array.isArray(res.project.syncTargets) && res.project.syncTargets.length > 0 ? res.project.syncTargets : ['agents']);
            setRulesFiles(Array.isArray(res.project.rulesFiles) ? res.project.rulesFiles : []);
            if (!(opts.preserveView ?? (cwdOverride === undefined))) {
              const favCount = Array.isArray(res.favoriteSkills) ? res.favoriteSkills.length : 0;
              setActiveView(enabled.length > 0 ? 'active' : (res.recommendations?.recommendedSkills?.length || res.recommendations?.recommendedPresets?.length) ? 'recommended' : favCount > 0 ? 'favorites' : 'presets');
              setMktSubtopic('all');
              setSkillPageLimit(40);
            }
          }
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        } finally {
          setLoading(false);
        }
      };

      useEffect(() => {
        void loadState(initialCwd || '');
      }, [initialSessionId, initialCwd]);

      const toggleSkill = (slug) => {
        setSelectedSkills((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
      };

      const handleToggleFavorite = async (slug, currentFav) => {
        try {
          const res = await apiPost('/plugins/skills-hub/skills/favorite', { slug, favorite: !currentFav });
          const nextFavs = Array.isArray(res.favoriteSkills) ? res.favoriteSkills : [];
          const nextSet = new Set(nextFavs);
          setData((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              favoriteSkills: nextFavs,
              librarySkills: (prev.librarySkills || []).map((s) => ({ ...s, favorite: nextSet.has(s.slug) })),
            };
          });
          hubStore.notify();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const toggleSyncTarget = (key) => {
        setSyncTargets((prev) => {
          if (prev.includes(key)) {
            if (prev.length === 1) return prev;
            return prev.filter((k) => k !== key);
          }
          return [...prev, key];
        });
      };

      const toggleRulesFile = (filename) => {
        setRulesFiles((prev) => (prev.includes(filename) ? prev.filter((f) => f !== filename) : [...prev, filename]));
      };

      const applyPreset = (preset) => {
        const available = new Set((data?.librarySkills || []).map((s) => s.slug));
        setSelectedSkills((preset.skills || []).filter((s) => available.has(s)));
        // A preset changes the draft skill set, not hand-written instructions.
        if (!customPrompt.trim()) setPromptId(preset.promptId || '');
      };

      const handleApplyProject = async () => {
        const target = (pathDraft || activeCwd || '').trim();
        if (!target) {
          setBanner({ kind: 'err', text: t('project.pathPlaceholder') });
          return;
        }
        if (target !== activeCwd) { setBanner({ kind: 'err', text: t('project.loadBeforeApply') }); return; }
        setSavingProject(true);
        setBanner(null);
        try {
          const res = await apiPost('/plugins/skills-hub/project/apply', {
            projectRoot: target,
            enabledSkills: selectedSkills,
            promptId: promptId || null,
            customPrompt,
            autoInject,
            gitExclude,
            syncTargets,
            rulesFiles,
          });
          const targetLabels = (res.syncResult?.syncedTargets || syncTargets).map((k) => {
            const def = TARGET_DEFS.find((d) => d.key === k);
            return def ? def.dir : k;
          }).join(' + ');
          setBanner({
            kind: 'ok',
            text: t('project.applied', { count: res.syncResult.synced.length, targets: targetLabels }),
          });
          hubStore.notify();
          await loadState(res.projectRoot, { preserveView: true });
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        } finally {
          setSavingProject(false);
        }
      };

      const buildLiveContextText = () => {
        const chosenPrompt = (customPrompt || '').trim() ||
          ((data?.prompts || []).find((p) => p.id === promptId)?.text || '');
        const skillsBySlug = new Map((data?.librarySkills || []).map((s) => [s.slug, s]));
        const primaryDir = TARGET_DEFS.find((d) => d.key === syncTargets[0])?.dir || '.agents/skills';
        const lines = ['<project_skills_and_rules>'];
        if (activeCwd) lines.push(`Project root: ${activeCwd}`);
        if (selectedSkills.length > 0) {
          lines.push(`Active project skills synced in \`${primaryDir}/\`:`);
          for (const slug of selectedSkills) {
            const info = skillsBySlug.get(slug);
            lines.push(`- \`${slug}\`${info?.description ? `: ${info.description}` : ''}`);
          }
          lines.push(`Follow applicable active skills by loading them with the \`skill\` tool or reading \`${primaryDir}/<name>/SKILL.md\` before acting.`);
        }
        if (chosenPrompt) {
          lines.push('', 'Project starter instructions:', chosenPrompt);
        }
        lines.push('</project_skills_and_rules>');
        return lines.join('\n');
      };

      const copyText = async (text, okMessage) => {
        try {
          await navigator.clipboard.writeText(text);
          setBanner({ kind: 'ok', text: okMessage });
        } catch {
          setBanner({ kind: 'err', text: 'Clipboard unavailable' });
        }
      };

      const handleSavePreset = async () => {
        if (!presetTitle.trim()) return;
        try {
          await apiPost('/plugins/skills-hub/presets/save', {
            title: presetTitle.trim(),
            skills: selectedSkills,
            promptId: promptId || null,
          });
          setPresetTitle('');
          setShowPresetForm(false);
          setBanner({ kind: 'ok', text: t('project.save') });
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleImportGit = async () => {
        if (!gitUrl.trim()) return;
        setGitBusy(true);
        setBanner(null);
        try {
          const res = await apiPost('/plugins/skills-hub/skills/import-git', {
            url: gitUrl.trim(),
            skillFilter: gitFilter.trim(),
            group: gitGroup.trim(),
            overwrite: gitOverwrite,
          });
          const msg = `Imported: ${(res.imported || []).join(', ') || 'none'}` +
            (res.skipped?.length ? ` · Skipped: ${res.skipped.join(', ')}` : '') +
            (res.errors?.length ? ` · Errors: ${res.errors.join('; ')}` : '');
          setBanner({ kind: res.imported?.length ? 'ok' : 'err', text: msg });
          if (res.imported?.length) {
            setGitUrl('');
            setGitFilter('');
            hubStore.notify();
            await loadState();
          }
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        } finally {
          setGitBusy(false);
        }
      };

      const handleCreateCustomSkill = async () => {
        setBanner(null);
        try {
          const payload = customMode === 'raw'
            ? { rawMarkdown: rawSkillMd, group: customGroup, note: customNote, overwrite: customOverwrite }
            : {
                slug: customSlug.trim(),
                description: customDesc.trim(),
                body: customBody,
                group: customGroup.trim() || 'custom',
                note: customNote.trim(),
                overwrite: customOverwrite,
              };
          const res = await apiPost('/plugins/skills-hub/skills/create', payload);
          setBanner({ kind: 'ok', text: `Saved: ${res.skill.slug}` });
          setCustomSlug('');
          setCustomDesc('');
          setCustomBody('');
          setRawSkillMd('');
          hubStore.notify();
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleImportLocal = async (dirPath, skillFilter = '') => {
        setBanner(null);
        try {
          const res = await apiPost('/plugins/skills-hub/skills/import-local', {
            sourcePath: dirPath,
            skillFilter,
            overwrite: true,
          });
          setBanner({
            kind: res.imported?.length ? 'ok' : 'err',
            text: `Imported: ${(res.imported || []).join(', ') || 'none'}` +
              (res.errors?.length ? ` · ${res.errors.join('; ')}` : ''),
          });
          hubStore.notify();
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const openSkillEditor = async (slug) => {
        try {
          const res = await apiGet(`/plugins/skills-hub/skills/read?slug=${encodeURIComponent(slug)}`);
          setViewingSlug(res.skill.slug);
          setViewingRaw(res.skill.rawMarkdown || '');
          setViewingGroup(res.skill.meta?.group || 'custom');
          setViewingNote(res.skill.meta?.note || '');
          setTab('library');
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleSaveViewedSkill = async () => {
        try {
          await apiPost('/plugins/skills-hub/skills/create', {
            slug: viewingSlug,
            rawMarkdown: viewingRaw,
            group: viewingGroup,
            note: viewingNote,
            overwrite: true,
          });
          setBanner({ kind: 'ok', text: `Updated: ${viewingSlug}` });
          hubStore.notify();
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleDeleteSkill = async (slug) => {
        if (confirmDeleteSkill !== slug) {
          setConfirmDeleteSkill(slug);
          return;
        }
        try {
          await apiPost('/plugins/skills-hub/skills/delete', { slug });
          setConfirmDeleteSkill('');
          if (viewingSlug === slug) setViewingSlug('');
          setSelectedSkills((prev) => prev.filter((s) => s !== slug));
          setBanner({ kind: 'ok', text: `Deleted: ${slug}` });
          hubStore.notify();
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleSavePrompt = async () => {
        try {
          await apiPost('/plugins/skills-hub/prompts/save', {
            id: editPromptId || undefined,
            title: editPromptTitle,
            text: editPromptText,
          });
          setEditPromptId('');
          setEditPromptTitle('');
          setEditPromptText('');
          setBanner({ kind: 'ok', text: t('prompts.saveBtn') });
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleDeletePrompt = async (id) => {
        if (confirmDeletePromptId !== id) {
          setConfirmDeletePromptId(id);
          return;
        }
        try {
          await apiPost('/plugins/skills-hub/prompts/delete', { id });
          setConfirmDeletePromptId('');
          if (editPromptId === id) {
            setEditPromptId('');
            setEditPromptTitle('');
            setEditPromptText('');
          }
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        }
      };

      const handleExportBundle = async () => {
        setPortableBusy(true);
        setBanner(null);
        try {
          const res = await apiGet('/plugins/skills-hub/bundle/export');
          const bundle = res.bundle;
          const json = JSON.stringify(bundle, null, 2);
          const blob = new Blob([json], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const dateTag = new Date().toISOString().slice(0, 10);
          a.href = url;
          a.download = `skills-hub-bundle-${dateTag}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          setBanner({
            kind: 'ok',
            text: t('portable.exported', {
              skills: bundle.skills?.length || 0,
              prompts: bundle.prompts?.length || 0,
            }),
          });
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        } finally {
          setPortableBusy(false);
        }
      };

      const handleImportBundleFile = async (file) => {
        if (!file) return;
        setPortableBusy(true);
        setBanner(null);
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const res = await apiPost('/plugins/skills-hub/bundle/import', {
            bundle: parsed,
            overwrite: portableOverwrite,
          });
          setBanner({
            kind: 'ok',
            text: t('portable.imported', {
              skills: res.skills?.imported?.length || 0,
              skipped: res.skills?.skipped?.length || 0,
              prompts: res.prompts?.imported?.length || 0,
              presets: res.presets?.imported?.length || 0,
            }),
          });
          hubStore.notify();
          await loadState();
        } catch (err) {
          setBanner({ kind: 'err', text: t('common.errorPrefix') + String(err.message || err) });
        } finally {
          setPortableBusy(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };

      const librarySkills = (data?.librarySkills || []).map((s) => ({ ...s, originalGroup: s.group, group: s.catalogGroup || s.group }));
      const prompts = data?.prompts || [];
      const presets = data?.presets || [];
      const workspaces = data?.workspaces || [];
      const globalSkills = data?.globalSkills || [];

      const groupCounts = new Map();
      for (const s of librarySkills) {
        groupCounts.set(s.group, (groupCounts.get(s.group) || 0) + 1);
      }

      const labelOf = (item) => (lang === 'en' && item.titleEn ? item.titleEn : item.title);
      const groupTitle = (g) => data?.catalog?.categories?.[g]?.[lang === 'ar' ? 1 : 0] || GROUP_LABELS[lang]?.[g] || g;
      const subcategoryTitle = (g) => lang === 'ar' ? data?.catalog?.subtitles?.[g] || g : g;
      const matchesSkill = (s, query) => matchesCatalogSkill(s, query, groupTitle(s.group), subcategoryTitle(s.catalogSubcategory));
      const favoriteSkills = data?.favoriteSkills || [];
      const favoriteSet = new Set(favoriteSkills);
      const skillsBySlug = new Map(librarySkills.map((s) => [s.slug, s]));
      const selectedSet = new Set(selectedSkills);

      // Build ordered track -> groups map for sidebar and library dropdown
      const knownGroups = new Set(SIDEBAR_TRACKS.flatMap((tr) => tr.groups));
      const extraGroups = Array.from(groupCounts.keys()).filter((g) => !knownGroups.has(g)).sort();
      const orderedTracks = SIDEBAR_TRACKS.map((tr) => {
        const list = tr.id === 'other' ? [...tr.groups, ...extraGroups] : tr.groups;
        const activeGroups = list.filter((g) => (groupCounts.get(g) || 0) > 0);
        return { ...tr, activeGroups };
      }).filter((tr) => tr.activeGroups.length > 0);
      const orderedGroupKeys = orderedTracks.flatMap((tr) => tr.activeGroups);

      const selectedByGroup = new Map();
      for (const slug of selectedSkills) {
        const sk = skillsBySlug.get(slug);
        if (!sk) continue;
        selectedByGroup.set(sk.group, (selectedByGroup.get(sk.group) || 0) + 1);
      }

      const recommendations = data?.recommendations || null;
      const detectedStack = recommendations?.detectedStack || [];
      const recSkills = recommendations?.recommendedSkills || [];
      const recPresets = recommendations?.recommendedPresets || [];

      const q = searchQ.trim().toLowerCase();
      const globalSearchMatches = q === ''
        ? []
        : librarySkills.filter((s) => matchesSkill(s, q)).sort((a,b) => Number(b.slug === q) - Number(a.slug === q) || Number(b.slug.startsWith(q)) - Number(a.slug.startsWith(q)));

      const isPresetActive = (preset) => {
        const a = [...(preset.skills || [])].sort().join(',');
        const b = [...selectedSkills].sort().join(',');
        return a === b && (customPrompt.trim() !== '' || (preset.promptId || '') === (promptId || ''));
      };

      const switchView = (nextView) => {
        setActiveView(nextView);
        setMktSubtopic('all');
        setSkillPageLimit(40);
      };

      const renderSkillCard = (sk, extraBadgeText = '') => {
        const checked = selectedSet.has(sk.slug);
        const descIsArabic = hasArabicText(sk.description);
        return h(
          'div',
          {
            key: sk.slug,
            role: 'checkbox',
            tabIndex: 0,
            'aria-checked': checked ? 'true' : 'false',
            className: `skhub-skill-item${checked ? ' is-checked' : ''}`,
            onClick: () => toggleSkill(sk.slug),
            onKeyDown: (e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                toggleSkill(sk.slug);
              }
            },
          },
          h(
            'div',
            { className: 'skhub-between', style: { flexWrap: 'nowrap', alignItems: 'flex-start', gap: '8px' } },
            h(
              'div',
              { className: 'skhub-row', style: { flex: 1, flexWrap: 'nowrap', alignItems: 'flex-start', minWidth: 0, gap: '8px' } },
              h('div', { style: { marginTop: '2px' } }, h(CheckIndicator, { checked })),
              h(
                'bdi',
                {
                  dir: 'ltr',
                  className: 'skhub-mono',
                  style: { fontWeight: 600, fontSize: '12.5px', lineHeight: '1.4', wordBreak: 'break-word' },
                },
                sk.slug,
              ),
            ),
            h(
              'div',
              { className: 'skhub-row', style: { flexShrink: 0, gap: '4px', flexWrap: 'nowrap' } },
              extraBadgeText
                ? h('span', { className: 'skhub-badge' }, extraBadgeText)
                : null,
              h('button', {
                type: 'button',
                className: `skhub-icon-btn skhub-star-btn${(favoriteSet.has(sk.slug) || sk.favorite) ? ' is-fav' : ''}`,
                title: (favoriteSet.has(sk.slug) || sk.favorite) ? t('skill.favoriteRemove') : t('skill.favoriteAdd'),
                'aria-label': (favoriteSet.has(sk.slug) || sk.favorite) ? t('skill.favoriteRemove') : t('skill.favoriteAdd'),
                'aria-pressed': (favoriteSet.has(sk.slug) || sk.favorite) ? 'true' : 'false',
                onClick: (e) => {
                  e.stopPropagation();
                  void handleToggleFavorite(sk.slug, favoriteSet.has(sk.slug) || Boolean(sk.favorite));
                },
              }, icon('star', 13)),
              h('button', {
                type: 'button',
                className: 'skhub-icon-btn skhub-skill-edit-btn',
                title: t('library.viewEdit'),
                'aria-label': t('library.viewEdit'),
                onClick: (e) => {
                  e.stopPropagation();
                  void openSkillEditor(sk.slug);
                },
              }, icon('edit', 13)),
            ),
          ),
          h('div', { className: 'skhub-skill-desc', dir: descIsArabic ? 'rtl' : 'ltr' }, sk.description),
          h('div', { className: 'skhub-skill-meta' },
            sk.catalogSubcategory ? h('span', { className: 'skhub-badge' }, subcategoryTitle(sk.catalogSubcategory)) : null,
            h('span', { className: 'skhub-muted', dir: 'auto' }, sk.sourceLabel || t('catalog.sourceUnknown')),
            sk.sourceCommit ? h('bdi', { dir: 'ltr', className: 'skhub-badge', title: sk.sourceCommit }, sk.sourceCommit.slice(0,7)) : null,
            h('span', { className: 'skhub-badge' + (sk.license ? '' : ' skhub-badge-warn') }, sk.license || t('catalog.licenseUnknown'))),
          sk.note
            ? h('span', { className: 'skhub-badge skhub-badge-warn', style: { alignSelf: 'flex-start' } }, sk.note)
            : null,
        );
      };

      const renderPresetCard = (p, reasonText = '') => {
        const meta = PRESET_META[p.id];
        const subtitle = reasonText || (meta ? (lang === 'ar' ? meta.ar : meta.en) : '');
        const skillList = p.skills || [];
        const visibleChips = skillList.slice(0, 5);
        const extraChips = Math.max(0, skillList.length - visibleChips.length);
        const active = isPresetActive(p);
        return h(
          'button',
          {
            key: p.id,
            type: 'button',
            className: `skhub-preset-card${active ? ' is-active' : ''}`,
            onClick: () => applyPreset(p),
          },
          h(
            'div',
            { className: 'skhub-preset-top' },
            h('span', { className: 'skhub-preset-title' }, labelOf(p)),
            h(
              'span',
              { className: 'skhub-row', style: { gap: '4px', flexShrink: 0, flexWrap: 'nowrap' } },
              active ? h('span', { style: { color: 'var(--dsw-alias-state-business-primary)', display: 'inline-flex' } }, icon('check', 14)) : null,
              h('span', { className: 'skhub-badge skhub-num' }, String(skillList.length)),
            ),
          ),
          subtitle ? h('div', { className: 'skhub-preset-sub' }, subtitle) : null,
          skillList.length > 0
            ? h(
                'div',
                { className: 'skhub-preset-chips' },
                ...visibleChips.map((slug) =>
                  h('span', { key: slug, className: 'skhub-mini-chip skhub-mono' }, slug),
                ),
                extraChips > 0
                  ? h('span', { className: 'skhub-mini-chip skhub-num' }, `+${extraChips}`)
                  : null,
              )
            : null,
        );
      };

      const savedProj = data?.project;
      const isDirty = savedProj
        ? (
            [...(savedProj.enabledSkills || [])].sort().join(',') !== [...selectedSkills].sort().join(',') ||
            (savedProj.promptId || '') !== (promptId || '') ||
            (savedProj.customPrompt || '') !== customPrompt ||
            (savedProj.autoInject !== false) !== autoInject ||
            (savedProj.gitExclude !== false) !== gitExclude ||
            [...(savedProj.syncTargets || ['agents'])].sort().join(',') !== [...syncTargets].sort().join(',') ||
            [...(savedProj.rulesFiles || [])].sort().join(',') !== [...rulesFiles].sort().join(',')
          )
        : false;

      const reviewTargets = TARGET_DEFS.map((def) => {
        const disk = data?.diskState?.targets?.[def.key] || {};
        const wanted = syncTargets.includes(def.key) ? selectedSkills : [];
        const managed = disk.managedSkills || [];
        const unmanaged = disk.unmanagedSkills || [];
        return { ...def, wanted, add: wanted.filter((s) => !managed.includes(s) && !unmanaged.includes(s)), remove: managed.filter((s) => !wanted.includes(s)), keep: wanted.filter((s) => managed.includes(s)), conflicts: wanted.filter((s) => unmanaged.includes(s)) };
      }).filter((r) => syncTargets.includes(r.key) || r.remove.length);
      const hasConflicts = reviewTargets.some((r) => r.conflicts.length);
      const reviewReady = !!activeCwd && pathDraft.trim() === activeCwd && !loading;

      const renderProjectTab = () => {
        const count = selectedSkills.length;
        const budgetClass = count === 0 ? '' : count <= 8 ? ' is-optimal' : count <= 15 ? ' is-moderate' : ' is-heavy';
        const budgetLabel = count === 0
          ? t('project.budgetEmpty')
          : count <= 8
            ? t('project.budgetOptimal', { n: count })
            : count <= 15
              ? t('project.budgetModerate', { n: count })
              : t('project.budgetHeavy', { n: count });

        const visibleActiveChips = selectedSkills.slice(0, 6);
        const hiddenActiveChips = Math.max(0, selectedSkills.length - visibleActiveChips.length);

        const activePromptObj = prompts.find((p) => p.id === promptId);
        const activePromptTitle = activePromptObj ? labelOf(activePromptObj) : t('project.promptNone');

        const renderMainPaneBody = () => {
          if (q !== '') {
            const shown = globalSearchMatches.slice(0, skillPageLimit);
            const remaining = Math.max(0, globalSearchMatches.length - shown.length);
            return [
              h(
                'div',
                { key: 'sh', className: 'skhub-between' },
                h('span', { className: 'skhub-section-title' }, t('project.searchResults', { count: globalSearchMatches.length })),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-ghost',
                  onClick: () => setSearchQ(''),
                }, t('project.clearGroup')),
              ),
              globalSearchMatches.length === 0
                ? h('div', { key: 'empty', className: 'skhub-muted' }, t('project.noSkills'))
                : h('div', { key: 'grid', className: 'skhub-skill-grid' }, ...shown.map((sk) => renderSkillCard(sk, groupTitle(sk.group)))),
              remaining > 0
                ? h('button', {
                    key: 'more',
                    type: 'button',
                    className: 'skhub-btn',
                    style: { alignSelf: 'center' },
                    onClick: () => setSkillPageLimit((n) => n + 40),
                  }, t('project.showMore', { count: remaining }))
                : null,
            ];
          }

          if (activeView === 'favorites') {
            const favItems = librarySkills.filter((s) => favoriteSet.has(s.slug) || s.favorite);
            const allFavsSelected = favItems.length > 0 && favItems.every((s) => selectedSet.has(s.slug));
            const anyFavSelected = favItems.some((s) => selectedSet.has(s.slug));
            return [
              h(
                'div',
                { key: 'fh', className: 'skhub-between' },
                h(
                  'span',
                  { className: 'skhub-section-title' },
                  icon('star', 15, 'skhub-star-icon is-fav'),
                  t('project.viewFavorites'),
                  ' ',
                  h('span', { className: 'skhub-tab-count skhub-num' }, `(${favItems.length})`),
                ),
                favItems.length > 0
                  ? h(
                      'div',
                      { className: 'skhub-row', style: { gap: '4px' } },
                      !allFavsSelected
                        ? h('button', {
                            type: 'button',
                            className: 'skhub-btn skhub-btn-sm',
                            onClick: () => {
                              const add = favItems.map((x) => x.slug);
                              setSelectedSkills((prev) => Array.from(new Set([...prev, ...add])));
                            },
                          }, icon('check', 13), t('project.enableFavorites'))
                        : null,
                      anyFavSelected
                        ? h('button', {
                            type: 'button',
                            className: 'skhub-btn skhub-btn-ghost',
                            onClick: () => {
                              const rem = new Set(favItems.map((x) => x.slug));
                              setSelectedSkills((prev) => prev.filter((s) => !rem.has(s)));
                            },
                          }, t('project.clearGroup'))
                        : null,
                    )
                  : null,
              ),
              favItems.length === 0
                ? h(
                    'div',
                    { key: 'fempty', className: 'skhub-empty-box' },
                    h('div', { style: { fontWeight: 600, fontSize: '13px' } }, t('project.favoritesEmptyTitle')),
                    h('div', { className: 'skhub-muted', style: { maxWidth: '420px' } }, t('project.favoritesEmptyHint')),
                    h('button', { type: 'button', className: 'skhub-btn skhub-btn-primary skhub-btn-sm', onClick: () => switchView('presets') }, t('project.browsePresets')),
                  )
                : h('div', { key: 'fgrid', className: 'skhub-skill-grid' }, ...favItems.map((sk) => renderSkillCard(sk, groupTitle(sk.group)))),
            ];
          }

          if (activeView === 'presets') {
            const mktPresets = presets.filter((p) => PRESET_META[p.id]?.track === 'marketing');
            const devPresets = presets.filter((p) => PRESET_META[p.id]?.track !== 'marketing');
            return [
              h(
                'div',
                { key: 'ph', className: 'skhub-between' },
                h('span', { className: 'skhub-section-title' }, icon('layers', 15), t('project.presets')),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-ghost',
                  onClick: () => setShowPresetForm((v) => !v),
                }, icon('plus', 13), t('project.savePreset')),
              ),
              showPresetForm
                ? h(
                    'div',
                    { key: 'pform', className: 'skhub-row', style: { flexWrap: 'nowrap' } },
                    h('input', {
                      className: 'skhub-input',
                      value: presetTitle,
                      placeholder: t('project.presetNamePh'),
                      onChange: (e) => setPresetTitle(e.target.value),
                    }),
                    h('button', { type: 'button', className: 'skhub-btn skhub-btn-primary skhub-btn-sm', onClick: handleSavePreset }, t('project.save')),
                    h('button', { type: 'button', className: 'skhub-btn skhub-btn-sm', onClick: () => setShowPresetForm(false) }, t('project.cancel')),
                  )
                : null,
              mktPresets.length > 0
                ? h(
                    'div',
                    { key: 'pmkt', className: 'skhub-stack', style: { gap: '8px' } },
                    h('div', { className: 'skhub-group-label' }, t('project.presetsMarketingTitle')),
                    h('div', { className: 'skhub-presets-grid' }, ...mktPresets.map((p) => renderPresetCard(p))),
                  )
                : null,
              devPresets.length > 0
                ? h(
                    'div',
                    { key: 'pdev', className: 'skhub-stack', style: { gap: '8px' } },
                    h('div', { className: 'skhub-group-label' }, t('project.presetsDevTitle')),
                    h('div', { className: 'skhub-presets-grid' }, ...devPresets.map((p) => renderPresetCard(p))),
                  )
                : null,
            ];
          }

          if (activeView === 'active') {
            const activeItems = selectedSkills.map((slug) => skillsBySlug.get(slug)).filter(Boolean);
            return [
              h(
                'div',
                { key: 'ah', className: 'skhub-between' },
                h('span', { className: 'skhub-section-title' }, icon('check', 15), t('project.viewActive'), ' ', h('span', { className: 'skhub-tab-count skhub-num' }, `(${activeItems.length})`)),
                activeItems.length > 0
                  ? h('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-ghost',
                      onClick: () => setSelectedSkills([]),
                    }, t('project.clearAll'))
                  : null,
              ),
              activeItems.length === 0
                ? h(
                    'div',
                    { key: 'aempty', className: 'skhub-empty-box' },
                    h('div', { style: { fontWeight: 600, fontSize: '13px' } }, t('project.activeEmptyTitle')),
                    h('div', { className: 'skhub-muted', style: { maxWidth: '420px' } }, t('project.activeEmptyHint')),
                    h(
                      'div',
                      { className: 'skhub-row', style: { marginTop: '4px' } },
                      h('button', { type: 'button', className: 'skhub-btn skhub-btn-primary skhub-btn-sm', onClick: () => switchView('presets') }, t('project.browsePresets')),
                      groupCounts.has('marketing')
                        ? h('button', { type: 'button', className: 'skhub-btn skhub-btn-sm', onClick: () => switchView('marketing') }, t('project.browseMarketing'))
                        : null,
                    ),
                  )
                : h('div', { key: 'agrid', className: 'skhub-skill-grid' }, ...activeItems.map((sk) => renderSkillCard(sk, groupTitle(sk.group)))),
            ];
          }

          if (activeView === 'recommended') {
            const recSkillObjects = recSkills
              .map((r) => ({ rec: r, skill: skillsBySlug.get(r.slug) }))
              .filter((x) => Boolean(x.skill));
            const recPresetObjects = recPresets
              .map((rp) => ({ rp, preset: presets.find((p) => p.id === rp.id) }))
              .filter((x) => Boolean(x.preset));

            return [
              detectedStack.length > 0
                ? h(
                    'div',
                    { key: 'rstack', className: 'skhub-row' },
                    h('span', { className: 'skhub-muted' }, t('project.detectedStack')),
                    ...detectedStack.map((st) => h('span', { key: st.id, className: 'skhub-badge' }, st.label)),
                  )
                : h(
                    'div',
                    { key: 'rfallback', className: 'skhub-stack', style: { gap: '2px' } },
                    h('div', { style: { fontWeight: 600, fontSize: '12.5px' } }, t('project.recEmptyTitle')),
                    h('div', { className: 'skhub-muted' }, t('project.recEmptyHint')),
                  ),
              recPresetObjects.length > 0
                ? h(
                    'div',
                    { key: 'rpresets', className: 'skhub-stack', style: { gap: '8px' } },
                    h('div', { className: 'skhub-group-label' }, t('project.recPacksTitle')),
                    h(
                      'div',
                      { className: 'skhub-presets-grid' },
                      ...recPresetObjects.map(({ rp, preset }) =>
                        renderPresetCard(preset, lang === 'ar' ? rp.reasonAr : rp.reasonEn),
                      ),
                    ),
                  )
                : null,
              recSkillObjects.length > 0
                ? h(
                    'div',
                    { key: 'rskills', className: 'skhub-stack', style: { gap: '8px' } },
                    h(
                      'div',
                      { className: 'skhub-between' },
                      h('div', { className: 'skhub-group-label' }, t('project.recSkillsTitle')),
                      h('button', {
                        type: 'button',
                        className: 'skhub-btn skhub-btn-sm',
                        onClick: () => {
                          const add = recSkillObjects.map((x) => x.skill.slug);
                          setSelectedSkills((prev) => Array.from(new Set([...prev, ...add])));
                        },
                      }, icon('check', 13), t('project.enableRecommended')),
                    ),
                    h(
                      'div',
                      { className: 'skhub-skill-grid' },
                      ...recSkillObjects.map(({ rec, skill }) => renderSkillCard(skill, rec.reason)),
                    ),
                  )
                : null,
            ];
          }

          // Category view (activeView is a group key)
          const groupSkills = librarySkills.filter((s) => s.group === activeView);
          const subtopics = [...new Set(groupSkills.map((s) => s.catalogSubcategory).filter(Boolean))].sort();
          const viewItems = mktSubtopic === 'all' ? groupSkills : groupSkills.filter((s) => s.catalogSubcategory === mktSubtopic);
          const shown = viewItems.slice(0, skillPageLimit);
          const remaining = Math.max(0, viewItems.length - shown.length);
          const anySelectedInView = viewItems.some((s) => selectedSet.has(s.slug));

          return [
            h(
              'div',
              { key: 'gh', className: 'skhub-between' },
              h('span', { className: 'skhub-section-title' }, groupTitle(activeView), ' ', h('span', { className: 'skhub-tab-count skhub-num' }, `(${viewItems.length})`)),
              h(
                'div',
                { className: 'skhub-row', style: { gap: '4px' } },
                viewItems.length > 0 && viewItems.length <= 8
                  ? h('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-ghost',
                      onClick: () => {
                        const add = viewItems.map((x) => x.slug);
                        setSelectedSkills((prev) => Array.from(new Set([...prev, ...add])));
                      },
                    }, t('project.selectAll'))
                  : null,
                anySelectedInView
                  ? h('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-ghost',
                      onClick: () => {
                        const rem = new Set(viewItems.map((x) => x.slug));
                        setSelectedSkills((prev) => prev.filter((s) => !rem.has(s)));
                      },
                    }, t('project.clearGroup'))
                  : null,
              ),
            ),
            subtopics.length > 1
              ? h(
                  'div',
                  { key: 'subrail', className: 'skhub-filter-rail' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: `skhub-filter-pill${mktSubtopic === 'all' ? ' is-active' : ''}`,
                      onClick: () => {
                        setMktSubtopic('all');
                        setSkillPageLimit(40);
                      },
                    },
                    t('project.allGroups'),
                    h('span', { className: 'skhub-tab-count skhub-num' }, String(groupSkills.length)),
                  ),
                  ...subtopics.map((sub) => {
                    const subCount = groupSkills.filter((s) => s.catalogSubcategory === sub).length;
                    return h(
                      'button',
                      {
                        key: sub,
                        type: 'button',
                        className: `skhub-filter-pill${mktSubtopic === sub ? ' is-active' : ''}`,
                        onClick: () => {
                          setMktSubtopic(sub);
                          setSkillPageLimit(40);
                        },
                      },
                      subcategoryTitle(sub),
                      h('span', { className: 'skhub-tab-count skhub-num' }, String(subCount)),
                    );
                  }),
                )
              : null,
            viewItems.length === 0
              ? h('div', { key: 'gempty', className: 'skhub-muted' }, t('project.noSkills'))
              : h('div', { key: 'ggrid', className: 'skhub-skill-grid' }, ...shown.map((sk) => renderSkillCard(sk))),
            remaining > 0
              ? h('button', {
                  key: 'gmore',
                  type: 'button',
                  className: 'skhub-btn',
                  style: { alignSelf: 'center' },
                  onClick: () => setSkillPageLimit((n) => n + 40),
                }, t('project.showMore', { count: remaining }))
              : null,
          ];
        };

        return h(
          'div',
          { className: 'skhub-stack', style: { gap: '12px' } },
          h('section', { className: 'skhub-overview' },
            h('div', null, h('div', { className: 'skhub-overview-kicker' }, 'DSH SKILLS HUB'), h('h2', { className:'skhub-overview-title' }, t('project.workspace')), h('div', { className:'skhub-overview-sub' }, t('project.workspaceHint'))),
            h('div', { className:'skhub-overview-metrics' }, ...[['metricLibrary',librarySkills.length],['metricActive',selectedSkills.length],['metricRecommended',recSkills.length]].map(([k,n])=>h('div',{key:k,className:'skhub-metric'},h('strong',null,String(n)),h('span',null,t('project.'+k)))))),
          // 1. Slim Project Bar
          h(
            'div',
            { className: 'skhub-stack', style: { gap: '6px' } },
            h(
              'div',
              { className: 'skhub-project-bar' },
              h('span', { style: { color: 'var(--dsw-alias-label-tertiary)', display: 'inline-flex', flexShrink: 0 } }, icon('folder', 15)),
              workspaces.length > 0
                ? h(
                    'select',
                    {
                      className: 'skhub-select',
                      style: { width: 'auto', maxWidth: '185px', flexShrink: 0, paddingBlock: '5px' },
                      value: workspaces.some((w) => w.path === pathDraft) ? pathDraft : '',
                      onChange: (e) => {
                        if (e.target.value) {
                          setPathDraft(e.target.value);
                          void loadState(e.target.value);
                        }
                      },
                    },
                    h('option', { value: '' }, t('project.pickWorkspace')),
                    ...workspaces.map((w) =>
                      h('option', { key: w.id || w.path, value: w.path }, w.title || w.path),
                    ),
                  )
                : null,
              h('input', {
                className: 'skhub-input skhub-mono skhub-input-ltr',
                style: { paddingBlock: '5px' },
                dir: 'ltr',
                value: pathDraft,
                placeholder: t('project.pathPlaceholder'),
                onChange: (e) => setPathDraft(e.target.value),
              }),
              h('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-sm',
                onClick: () => void loadState(pathDraft),
              }, t('project.loadPath')),
              savedProj?.configured
                ? h('span', { className: 'skhub-badge', style: { flexShrink: 0 } }, t('project.syncedDot'))
                : null,
            ),
            data?.diskState?.unmanagedSkills?.length > 0
              ? h(
                  'div',
                  { className: 'skhub-muted', style: { paddingInline: '4px' } },
                  t('project.unmanagedNote'),
                  ' ',
                  h('bdi', { dir: 'ltr', className: 'skhub-mono' }, data.diskState.unmanagedSkills.join(', ')),
                )
              : null,
          ),

          // 2. Token Budget & Active Selection Strip
          h(
            'div',
            { className: 'skhub-budget-bar' },
            h(
              'div',
              { className: 'skhub-row', style: { gap: '6px' } },
              h('span', { className: `skhub-budget-pill skhub-num${budgetClass}` }, budgetLabel),
              ...visibleActiveChips.map((slug) =>
                h(
                  'span',
                  { key: slug, className: 'skhub-active-chip' },
                  h('bdi', { dir: 'ltr', className: 'skhub-mono' }, slug),
                  h('button', {
                    type: 'button',
                    className: 'skhub-chip-x',
                    'aria-label': slug,
                    onClick: () => toggleSkill(slug),
                  }, icon('x', 11)),
                ),
              ),
              hiddenActiveChips > 0
                ? h('button', {
                    type: 'button',
                    className: 'skhub-btn skhub-btn-ghost skhub-num',
                    onClick: () => switchView('active'),
                  }, `+${hiddenActiveChips}`)
                : null,
              selectedSkills.length > 0
                ? h('button', {
                    type: 'button',
                    className: 'skhub-btn skhub-btn-ghost',
                    onClick: () => setSelectedSkills([]),
                  }, t('project.clearAll'))
                : null,
            ),
            detectedStack.length > 0
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'skhub-filter-pill',
                    onClick: () => {
                      setSearchQ('');
                      switchView('recommended');
                    },
                  },
                  h('span', { className: 'skhub-muted' }, t('project.detectedStack')),
                  h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontSize: '11.5px' } }, detectedStack.slice(0, 3).map((d) => d.label).join(' · ')),
                )
              : null,
          ),

          // 3. Master-Detail Workbench
          h(
            'div',
            { className: 'skhub-workbench' },
            h(
              'aside',
              { className: 'skhub-sidebar' },
              h(
                'div',
                { className: 'skhub-nav-group' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: `skhub-nav-item${q === '' && activeView === 'favorites' ? ' is-active' : ''}`,
                    onClick: () => {
                      setSearchQ('');
                      switchView('favorites');
                    },
                  },
                  h('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, icon('star', 13, favoriteSkills.length > 0 ? 'skhub-star-icon is-fav' : 'skhub-star-icon'), h('span', null, t('project.viewFavorites'))),
                  favoriteSkills.length > 0
                    ? h('span', { className: 'skhub-nav-badge skhub-num' }, String(favoriteSkills.length))
                    : h('span', { className: 'skhub-tab-count skhub-num' }, '0'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `skhub-nav-item${q === '' && activeView === 'presets' ? ' is-active' : ''}`,
                    onClick: () => {
                      setSearchQ('');
                      switchView('presets');
                    },
                  },
                  h('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, icon('layers', 13), h('span', null, t('project.viewPresets'))),
                  h('span', { className: 'skhub-tab-count skhub-num' }, String(presets.length)),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `skhub-nav-item${q === '' && activeView === 'active' ? ' is-active' : ''}`,
                    onClick: () => {
                      setSearchQ('');
                      switchView('active');
                    },
                  },
                  h('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, icon('check', 13), h('span', null, t('project.viewActive'))),
                  selectedSkills.length > 0
                    ? h('span', { className: 'skhub-nav-badge skhub-num' }, String(selectedSkills.length))
                    : h('span', { className: 'skhub-tab-count skhub-num' }, '0'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `skhub-nav-item${q === '' && activeView === 'recommended' ? ' is-active' : ''}`,
                    onClick: () => {
                      setSearchQ('');
                      switchView('recommended');
                    },
                  },
                  h('span', { className: 'skhub-row', style: { gap: '6px', flexWrap: 'nowrap' } }, icon('sliders', 13), h('span', null, t('project.viewRecommended'))),
                  h('span', { className: 'skhub-tab-count skhub-num' }, String(recSkills.length)),
                ),
              ),
              ...orderedTracks.map((tr) =>
                h(
                  'div',
                  { key: tr.id, className: 'skhub-nav-group' },
                  h('div', { className: 'skhub-nav-group-title' }, lang === 'ar' ? tr.ar : tr.en),
                  ...tr.activeGroups.map((grp) => {
                    const total = groupCounts.get(grp) || 0;
                    const selCount = selectedByGroup.get(grp) || 0;
                    return h(
                      'button',
                      {
                        key: grp,
                        type: 'button',
                        className: `skhub-nav-item${q === '' && activeView === grp ? ' is-active' : ''}`,
                        onClick: () => {
                          setSearchQ('');
                          switchView(grp);
                        },
                      },
                      h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, groupTitle(grp)),
                      h(
                        'span',
                        { className: 'skhub-row', style: { gap: '4px', flexShrink: 0, flexWrap: 'nowrap' } },
                        selCount > 0 ? h('span', { className: 'skhub-nav-badge skhub-num' }, String(selCount)) : null,
                        h('span', { className: 'skhub-tab-count skhub-num' }, String(total)),
                      ),
                    );
                  }),
                ),
              ),
            ),
            h(
              'div',
              { className: 'skhub-pane' },
              h(
                'div',
                { className: 'skhub-pane-head' },
                h(
                  'div',
                  { className: 'skhub-search-wrap' },
                  h('span', { className: 'skhub-search-icon' }, icon('search', 14)),
                  h('input', {
                    className: 'skhub-input skhub-search-input',
                    value: searchQ,
                    placeholder: t('project.searchPh'),
                    onChange: (e) => {
                      setSearchQ(e.target.value);
                      setSkillPageLimit(40);
                    },
                  }),
                  searchQ
                    ? h('button', {
                        type: 'button',
                        className: 'skhub-search-clear',
                        'aria-label': t('project.clearGroup'),
                        onClick: () => setSearchQ(''),
                      }, icon('x', 13))
                    : null,
                ),
              ),
              h('div', { className: 'skhub-pane-body' }, ...renderMainPaneBody()),
            ),
          ),

          // 4. Collapsible Starter Prompt + Multi-IDE Sync Accordion
          h(
            'div',
            { className: 'skhub-accordion' },
            h(
              'button',
              {
                type: 'button',
                className: 'skhub-accordion-head',
                'aria-expanded': configOpen ? 'true' : 'false',
                onClick: () => setConfigOpen((v) => !v),
              },
              h(
                'div',
                { className: 'skhub-row', style: { gap: '8px', minWidth: 0 } },
                icon('fileText', 15),
                h('span', { style: { fontWeight: 600, fontSize: '12.5px' } }, t('project.configToggle')),
                h('span', { className: 'skhub-badge' }, activePromptTitle),
                ...syncTargets.map((k) => {
                  const def = TARGET_DEFS.find((d) => d.key === k);
                  return h('span', { key: k, className: 'skhub-badge skhub-mono' }, def ? def.dir : k);
                }),
                ...rulesFiles.map((rf) => h('span', { key: rf, className: 'skhub-badge skhub-mono' }, rf)),
              ),
              h(
                'span',
                {
                  style: {
                    display: 'inline-flex',
                    color: 'var(--dsw-alias-label-tertiary)',
                    transform: configOpen ? 'rotate(90deg)' : 'none',
                    transition: 'transform 140ms ease',
                  },
                },
                icon('chevron', 15, 'skhub-icon-dir'),
              ),
            ),
            configOpen
              ? h(
                  'div',
                  { className: 'skhub-accordion-body' },
                  h(
                    'div',
                    { className: 'skhub-section-head' },
                    h('span', { className: 'skhub-section-title' }, icon('fileText', 15), t('project.starterPrompt')),
                    h('button', {
                      type: 'button',
                      className: 'skhub-btn skhub-btn-ghost',
                      onClick: () => setShowPreview((v) => !v),
                    }, showPreview ? t('project.hidePreview') : t('project.previewContext')),
                  ),
                  h(
                    'select',
                    {
                      className: 'skhub-select',
                      value: promptId,
                      onChange: (e) => setPromptId(e.target.value),
                    },
                    h('option', { value: '' }, t('project.promptNone')),
                    ...prompts.map((p) => h('option', { key: p.id, value: p.id }, labelOf(p))),
                  ),
                  h('textarea', {
                    className: 'skhub-textarea',
                    value: customPrompt,
                    placeholder: t('project.customPromptPh'),
                    onChange: (e) => setCustomPrompt(e.target.value),
                  }),
                  showPreview
                    ? h('pre', { className: 'skhub-code-box', dir: 'ltr' }, buildLiveContextText())
                    : null,
                  h('div', { style: { fontSize: '12px', fontWeight: 600, color: 'var(--dsw-alias-label-secondary)', marginTop: '4px' } }, t('project.targetsTitle')),
                  h(
                    'div',
                    { className: 'skhub-target-grid' },
                    ...TARGET_DEFS.map((td) => {
                      const active = syncTargets.includes(td.key);
                      return h(
                        'button',
                        {
                          key: td.key,
                          type: 'button',
                          className: `skhub-target-pill${active ? ' is-active' : ''}`,
                          onClick: () => toggleSyncTarget(td.key),
                        },
                        h('div', { style: { marginTop: '2px' } }, h(CheckIndicator, { checked: active })),
                        h(
                          'div',
                          { style: { minWidth: 0 } },
                          h('div', null, h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600, fontSize: '12px' } }, td.dir)),
                          h('div', { className: 'skhub-muted', style: { fontSize: '11px' } }, lang === 'ar' ? td.hintAr : td.hintEn),
                        ),
                      );
                    }),
                  ),
                  h('div', { style: { fontSize: '12px', fontWeight: 600, color: 'var(--dsw-alias-label-secondary)', marginTop: '4px' } }, t('project.rulesTitle')),
                  h(
                    'div',
                    { className: 'skhub-row' },
                    ...RULES_DEFS.map((rf) => {
                      const active = rulesFiles.includes(rf.key);
                      return h(
                        'button',
                        {
                          key: rf.key,
                          type: 'button',
                          className: `skhub-target-pill${active ? ' is-active' : ''}`,
                          style: { minWidth: '175px' },
                          onClick: () => toggleRulesFile(rf.key),
                        },
                        h('div', { style: { marginTop: '2px' } }, h(CheckIndicator, { checked: active })),
                        h(
                          'div',
                          null,
                          h('div', null, h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600, fontSize: '12px' } }, rf.key)),
                          h('div', { className: 'skhub-muted', style: { fontSize: '11px' } }, lang === 'ar' ? rf.hintAr : rf.hintEn),
                        ),
                      );
                    }),
                  ),
                  h('div', { className: 'skhub-muted' }, t('project.rulesHint')),
                  h(
                    'div',
                    { className: 'skhub-stack', style: { gap: '8px', paddingTop: '4px' } },
                    h(ToggleSwitch, { checked: autoInject, onToggle: setAutoInject, label: t('project.autoInject') }),
                    h(ToggleSwitch, { checked: gitExclude, onToggle: setGitExclude, label: t('project.gitExclude') }),
                  ),
                )
              : null,
          ),
        );
      };

      const renderAddTab = () => h(
        'div',
        { className: 'skhub-stack' },
        h(
          'div',
          { className: 'skhub-section' },
          h('span', { className: 'skhub-section-title' }, icon('gitBranch', 15), t('add.gitTitle')),
          h('div', { className: 'skhub-muted' }, t('add.gitHint')),
          h('details', { className: 'skhub-source-directory' },
            h('summary', null, t('catalog.sourcesTitle')),
            h('p', { className: 'skhub-muted' }, t('catalog.sourcesHint')),
            ...(data?.catalog?.sources || []).map((source) => h('div', { key: source.repo, className: 'skhub-list-row' },
              h('div', null, h('bdi', { dir: 'ltr', className: 'skhub-mono' }, source.repo), h('div', { className: 'skhub-muted' }, lang === 'ar' ? source.ar : source.en)),
              source.kind === 'index' ? h('a', { href:source.url, target:'_blank', rel:'noopener noreferrer', className:'skhub-badge' }, t('catalog.index')) : h('button', { type: 'button', className: 'skhub-btn skhub-btn-sm', onClick: () => setGitUrl(source.url) }, t('project.loadPath'))))),
          h('details', { className: 'skhub-source-directory' },
            h('summary', null, t('catalog.curated'), ' (', (data?.catalog?.curated?.sources || []).length, ')'),
            h('p', { className: 'skhub-muted' }, t('catalog.curatedHint')),
            ...(data?.catalog?.curated?.sources || []).map(source => h('div', { key:source.id, className:'skhub-list-row' },
              h('div', null, h('bdi', {dir:'ltr', className:'skhub-mono'}, source.name),
                h('div', {className:'skhub-muted'}, lang === 'ar' ? source.ar : source.en),
                h('div', {className:'skhub-muted', dir:'auto'}, t('catalog.' + source.status), ' · ', source.declaredLicense, ' · 0/', source.reviewGates.length)),
              h('a', {href:source.url,target:'_blank',rel:'noopener noreferrer',className:'skhub-badge'},t('catalog.readSource')))),
            h('p', {className:'skhub-muted'}, t('catalog.plans')),
            ...(data?.catalog?.curated?.presets || []).map(p => h('div', {key:p.id,className:'skhub-list-row'},
              h('div',null,h('strong',null,lang==='ar'?p.ar:p.name),h('div',{className:'skhub-muted',dir:'auto'},p.sourceIds.join(' · ')))))),
          h('input', {
            className: 'skhub-input skhub-mono skhub-input-ltr',
            dir: 'ltr',
            value: gitUrl,
            placeholder: t('add.gitUrlPh'),
            onChange: (e) => setGitUrl(e.target.value),
          }),
          h(
            'div',
            { className: 'skhub-row' },
            h('input', {
              className: 'skhub-input',
              style: { flex: 1 },
              value: gitFilter,
              placeholder: t('add.filterPh'),
              onChange: (e) => setGitFilter(e.target.value),
            }),
            h('input', {
              className: 'skhub-input',
              style: { flex: 1 },
              value: gitGroup,
              placeholder: t('add.groupPh'),
              onChange: (e) => setGitGroup(e.target.value),
            }),
          ),
          h(
            'div',
            { className: 'skhub-between' },
            h(ToggleSwitch, { checked: gitOverwrite, onToggle: setGitOverwrite, label: t('add.overwrite') }),
            h('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-primary',
              disabled: gitBusy || !gitUrl.trim(),
              onClick: () => void handleImportGit(),
            }, icon('download', 14), gitBusy ? t('add.importing') : t('add.importGitBtn')),
          ),
        ),
        h(
          'div',
          { className: 'skhub-section' },
          h(
            'div',
            { className: 'skhub-between' },
            h('span', { className: 'skhub-section-title' }, icon('plus', 15), t('add.customTitle')),
            h(
              'div',
              { className: 'skhub-filter-rail' },
              h('button', {
                type: 'button',
                className: `skhub-filter-pill${customMode === 'structured' ? ' is-active' : ''}`,
                onClick: () => setCustomMode('structured'),
              }, t('add.modeStructured')),
              h('button', {
                type: 'button',
                className: `skhub-filter-pill${customMode === 'raw' ? ' is-active' : ''}`,
                onClick: () => setCustomMode('raw'),
              }, t('add.modeRaw')),
            ),
          ),
          customMode === 'structured'
            ? [
                h('input', {
                  key: 'slug',
                  className: 'skhub-input skhub-mono skhub-input-ltr',
                  dir: 'ltr',
                  value: customSlug,
                  placeholder: t('add.slugPh'),
                  onChange: (e) => setCustomSlug(e.target.value),
                }),
                h('input', {
                  key: 'desc',
                  className: 'skhub-input',
                  value: customDesc,
                  placeholder: t('add.descPh'),
                  onChange: (e) => setCustomDesc(e.target.value),
                }),
                h('textarea', {
                  key: 'body',
                  className: 'skhub-textarea',
                  value: customBody,
                  placeholder: t('add.bodyPh'),
                  onChange: (e) => setCustomBody(e.target.value),
                }),
              ]
            : h('textarea', {
                className: 'skhub-textarea skhub-mono',
                dir: 'ltr',
                style: { minHeight: '160px' },
                value: rawSkillMd,
                placeholder: t('add.rawPh'),
                onChange: (e) => setRawSkillMd(e.target.value),
              }),
          h(
            'div',
            { className: 'skhub-row' },
            h('input', {
              className: 'skhub-input',
              style: { flex: 1 },
              value: customGroup,
              placeholder: t('add.groupPh'),
              onChange: (e) => setCustomGroup(e.target.value),
            }),
            h('input', {
              className: 'skhub-input',
              style: { flex: 1 },
              value: customNote,
              placeholder: t('add.notePh'),
              onChange: (e) => setCustomNote(e.target.value),
            }),
          ),
          h(
            'div',
            { className: 'skhub-between' },
            h(ToggleSwitch, { checked: customOverwrite, onToggle: setCustomOverwrite, label: t('add.overwrite') }),
            h('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-primary',
              onClick: () => void handleCreateCustomSkill(),
            }, icon('check', 14), t('add.saveSkillBtn')),
          ),
        ),
        h(
          'div',
          { className: 'skhub-section' },
          h('span', { className: 'skhub-section-title' }, icon('folder', 15), t('add.localTitle')),
          h(
            'div',
            { className: 'skhub-row', style: { flexWrap: 'nowrap' } },
            h('input', {
              className: 'skhub-input skhub-mono skhub-input-ltr',
              dir: 'ltr',
              value: localPath,
              placeholder: t('add.localPathPh'),
              onChange: (e) => setLocalPath(e.target.value),
            }),
            h('button', {
              type: 'button',
              className: 'skhub-btn',
              disabled: !localPath.trim(),
              onClick: () => void handleImportLocal(localPath.trim()),
            }, t('add.importLocalBtn')),
          ),
          globalSkills.length > 0
            ? [
                h('div', { key: 'gh', className: 'skhub-muted' }, t('add.globalFound')),
                ...globalSkills.map((g) =>
                  h(
                    'div',
                    { key: g.dir, className: 'skhub-list-row' },
                    h(
                      'div',
                      { className: 'skhub-row', style: { minWidth: 0 } },
                      h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, g.slug),
                      h('span', { className: 'skhub-badge' }, h('bdi', { dir: 'ltr' }, g.sourceRoot)),
                    ),
                    g.alreadyInLibrary
                      ? h('span', { className: 'skhub-badge' }, t('add.inLibrary'))
                      : h('button', {
                          type: 'button',
                          className: 'skhub-btn skhub-btn-sm',
                          onClick: () => void handleImportLocal(g.dir),
                        }, t('add.importOne')),
                  ),
                ),
              ]
            : null,
          data?.libraryDir
            ? h('div', { className: 'skhub-muted' }, t('add.libraryPath'), ': ', h('bdi', { dir: 'ltr', className: 'skhub-mono' }, data.libraryDir))
            : null,
        ),
      );

      const renderPromptsTab = () => h(
        'div',
        { className: 'skhub-stack' },
        h(
          'div',
          { className: 'skhub-section' },
          h(
            'div',
            { className: 'skhub-section-head' },
            h('span', { className: 'skhub-section-title' }, icon('fileText', 15), t('prompts.title')),
            h('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-sm',
              onClick: () => {
                setEditPromptId('');
                setEditPromptTitle('');
                setEditPromptText('');
              },
            }, icon('plus', 13), t('prompts.newBtn')),
          ),
          ...prompts.map((p) =>
            h(
              'div',
              {
                key: p.id,
                className: `skhub-list-row${editPromptId === p.id ? ' is-active' : ''}`,
              },
              h(
                'div',
                {
                  style: { flex: 1, cursor: 'pointer', minWidth: 0 },
                  onClick: () => {
                    setEditPromptId(p.id);
                    setEditPromptTitle(p.title);
                    setEditPromptText(p.text);
                  },
                },
                h('div', { style: { fontWeight: 600, fontSize: '12.5px' } }, labelOf(p)),
                h('div', { className: 'skhub-skill-desc', dir: 'auto' }, p.text),
              ),
              h(
                'div',
                { className: 'skhub-row', style: { flexShrink: 0 } },
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-sm',
                  onClick: () => {
                    setEditPromptId(p.id);
                    setEditPromptTitle(p.title);
                    setEditPromptText(p.text);
                  },
                }, t('library.viewEdit')),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-danger skhub-btn-sm',
                  onClick: () => void handleDeletePrompt(p.id),
                }, confirmDeletePromptId === p.id ? t('prompts.confirmDelete') : t('prompts.deleteBtn')),
              ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'skhub-section' },
          h('input', {
            className: 'skhub-input',
            value: editPromptTitle,
            placeholder: t('prompts.titlePh'),
            onChange: (e) => setEditPromptTitle(e.target.value),
          }),
          h('textarea', {
            className: 'skhub-textarea',
            style: { minHeight: '148px' },
            value: editPromptText,
            placeholder: t('prompts.textPh'),
            onChange: (e) => setEditPromptText(e.target.value),
          }),
          h(
            'div',
            { className: 'skhub-row' },
            h('button', {
              type: 'button',
              className: 'skhub-btn skhub-btn-primary',
              disabled: !editPromptTitle.trim() || !editPromptText.trim(),
              onClick: () => void handleSavePrompt(),
            }, icon('check', 14), t('prompts.saveBtn')),
          ),
        ),
      );

      const renderLibraryTab = () => {
        if (viewingSlug) {
          return h(
            'div',
            { className: 'skhub-stack' },
            h(
              'div',
              { className: 'skhub-section' },
              h(
                'div',
                { className: 'skhub-between' },
                h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600, fontSize: '14px' } }, viewingSlug),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-sm',
                  onClick: () => setViewingSlug(''),
                }, icon('chevron', 13, 'skhub-icon-dir'), t('library.back')),
              ),
              h(
                'div',
                { className: 'skhub-row' },
                h('input', {
                  className: 'skhub-input',
                  style: { flex: 1 },
                  value: viewingGroup,
                  placeholder: t('add.groupPh'),
                  onChange: (e) => setViewingGroup(e.target.value),
                }),
                h('input', {
                  className: 'skhub-input',
                  style: { flex: 1 },
                  value: viewingNote,
                  placeholder: t('add.notePh'),
                  onChange: (e) => setViewingNote(e.target.value),
                }),
              ),
              h('textarea', {
                className: 'skhub-textarea skhub-mono',
                dir: 'ltr',
                style: { minHeight: '280px' },
                value: viewingRaw,
                onChange: (e) => setViewingRaw(e.target.value),
              }),
              h(
                'div',
                { className: 'skhub-between' },
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-primary',
                  onClick: () => void handleSaveViewedSkill(),
                }, icon('check', 14), t('library.saveRaw')),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-danger',
                  onClick: () => void handleDeleteSkill(viewingSlug),
                }, icon('trash', 14), confirmDeleteSkill === viewingSlug ? t('prompts.confirmDelete') : t('library.delete')),
              ),
            ),
          );
        }

        const lq = libSearch.trim().toLowerCase();
        const items = librarySkills.filter((s) => {
          if (libFavOnly && !favoriteSet.has(s.slug) && !s.favorite) return false;
          if (libGroup !== 'all' && s.group !== libGroup) return false;
          if (libSource !== 'all' && (s.sourceLabel || 'unknown') !== libSource) return false;
          if (libLicense !== 'all' && (s.license || 'unknown') !== libLicense) return false;
          return matchesSkill(s, lq);
        });
        const shownLibItems = items.slice(0, libPageLimit);
        const remainingLib = Math.max(0, items.length - shownLibItems.length);

        return h(
          'div',
          { className: 'skhub-stack' },
          h(
            'div',
            { className: 'skhub-section' },
            h(
              'div',
              { className: 'skhub-between' },
              h('span', { className: 'skhub-section-title' }, icon('book', 15), t('library.title', { count: librarySkills.length })),
              h('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-sm',
                onClick: () => void loadState(undefined, { preserveView: true }),
              }, icon('refresh', 13), t('library.rescan')),
            ),
            h(
              'div',
              { className: 'skhub-row skhub-library-controls', style: { flexWrap: 'nowrap' } },
              h(
                'div',
                { className: 'skhub-search-wrap', style: { flex: 1 } },
                h('span', { className: 'skhub-search-icon' }, icon('search', 14)),
                h('input', {
                  className: 'skhub-input skhub-search-input',
                  value: libSearch,
                  placeholder: t('project.searchPh'),
                  onChange: (e) => {
                    setLibSearch(e.target.value);
                    setLibPageLimit(40);
                  },
                }),
                libSearch
                  ? h('button', {
                      type: 'button',
                      className: 'skhub-search-clear',
                      onClick: () => {
                        setLibSearch('');
                        setLibPageLimit(40);
                      },
                    }, icon('x', 13))
                  : null,
              ),
              h(
                'select',
                {
                  className: 'skhub-select',
                  style: { width: 'auto', minWidth: '190px', flexShrink: 0 },
                  value: libGroup,
                  onChange: (e) => {
                    setLibGroup(e.target.value);
                    setLibPageLimit(40);
                  },
                },
                h('option', { value: 'all' }, `${t('project.allGroups')} (${librarySkills.length})`),
                ...orderedGroupKeys.map((grp) =>
                  h('option', { key: grp, value: grp }, `${groupTitle(grp)} (${groupCounts.get(grp) || 0})`),
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: `skhub-filter-pill${libFavOnly ? ' is-active' : ''}`,
                  style: { flexShrink: 0 },
                  onClick: () => {
                    setLibFavOnly((v) => !v);
                    setLibPageLimit(40);
                  },
                },
                icon('star', 12, 'skhub-star-icon is-fav'),
                t('library.favoritesOnly'),
                h('span', { className: 'skhub-tab-count skhub-num' }, String(favoriteSkills.length)),
              ),
            ),
            h('div', { className: 'skhub-filter-rail' },
              h('select', { className: 'skhub-select', style: { width: 'auto' }, value: libSource, 'aria-label': t('catalog.sourceAll'), onChange: (e) => { setLibSource(e.target.value); setLibPageLimit(40); } },
                h('option', { value: 'all' }, t('catalog.sourceAll')), ...[...new Set(librarySkills.map((s) => s.sourceLabel || 'unknown'))].sort().map((v) => h('option', { key: v, value: v }, v === 'unknown' ? t('catalog.sourceUnknown') : v))),
              h('select', { className: 'skhub-select', style: { width: 'auto' }, value: libLicense, 'aria-label': t('catalog.licenseAll'), onChange: (e) => { setLibLicense(e.target.value); setLibPageLimit(40); } },
                h('option', { value: 'all' }, t('catalog.licenseAll')), ...[...new Set(librarySkills.map((s) => s.license || 'unknown'))].sort().map((v) => h('option', { key: v, value: v }, v === 'unknown' ? t('catalog.licenseUnknown') : v)))),
            items.length === 0
              ? h('div', { className: 'skhub-muted' }, t('project.noSkills'))
              : shownLibItems.map((s) => {
                  const descIsArabic = hasArabicText(s.description);
                  return h(
                    'div',
                    { key: s.slug, className: 'skhub-list-row skhub-library-entry' },
                    h(
                      'div',
                      { style: { flex: 1, minWidth: 0 } },
                      h(
                        'div',
                        { className: 'skhub-row', style: { gap: '6px' } },
                        h('bdi', { dir: 'ltr', className: 'skhub-mono', style: { fontWeight: 600 } }, s.slug),
                        h('span', { className: 'skhub-badge' }, groupTitle(s.group)),
                        s.catalogSubcategory ? h('span', { className: 'skhub-badge' }, subcategoryTitle(s.catalogSubcategory)) : null,
                        h('span', { className: 'skhub-muted', dir: 'auto' }, s.sourceLabel || t('catalog.sourceUnknown')),
                        s.sourceCommit ? h('bdi', { dir:'ltr', className:'skhub-badge', title:s.sourceCommit }, s.sourceCommit.slice(0,7)) : null,
                        h('span', { className: 'skhub-badge' + (s.license ? '' : ' skhub-badge-warn') }, s.license || t('catalog.licenseUnknown')),
                        s.note ? h('span', { className: 'skhub-badge skhub-badge-warn' }, s.note) : null,
                      ),
                      h('div', { className: 'skhub-skill-desc', dir: descIsArabic ? 'rtl' : 'ltr' }, s.description),
                    ),
                    h(
                      'div',
                      { className: 'skhub-row', style: { flexShrink: 0 } },
                      h('button', {
                        type: 'button',
                        className: `skhub-icon-btn skhub-star-btn${(favoriteSet.has(s.slug) || s.favorite) ? ' is-fav' : ''}`,
                        title: (favoriteSet.has(s.slug) || s.favorite) ? t('skill.favoriteRemove') : t('skill.favoriteAdd'),
                        'aria-label': (favoriteSet.has(s.slug) || s.favorite) ? t('skill.favoriteRemove') : t('skill.favoriteAdd'),
                        'aria-pressed': (favoriteSet.has(s.slug) || s.favorite) ? 'true' : 'false',
                        onClick: () => void handleToggleFavorite(s.slug, favoriteSet.has(s.slug) || Boolean(s.favorite)),
                      }, icon('star', 13)),
                      h('button', { type: 'button', className: 'skhub-btn skhub-btn-sm', onClick: () => void openSkillEditor(s.slug) }, t('library.viewEdit')),
                      h('button', {
                        type: 'button',
                        className: 'skhub-btn skhub-btn-danger skhub-btn-sm',
                        onClick: () => void handleDeleteSkill(s.slug),
                      }, confirmDeleteSkill === s.slug ? t('prompts.confirmDelete') : t('library.delete')),
                    ),
                  );
                }),
            remainingLib > 0
              ? h('button', {
                  type: 'button',
                  className: 'skhub-btn',
                  style: { alignSelf: 'center' },
                  onClick: () => setLibPageLimit((n) => n + 40),
                }, t('project.showMore', { count: remainingLib }))
              : null,
          ),
        );
      };

      const renderPortableTab = () => {
        const commands = [
          {
            label: 'Windows Installer (ZadLoop + VS Code + Antigravity IDE)',
            cmd: '.\\install.ps1',
          },
          {
            label: 'VS Code / Antigravity IDE (.vsix)',
            cmd: 'code --install-extension dist/skills-hub-latest.vsix --force',
          },
          {
            label: 'Build Shareable Kit (.zip for others)',
            cmd: 'npm run build:kit',
          },
          {
            label: 'Standalone Web UI (No ZadLoop)',
            cmd: 'node bin/skills-hub.mjs ui',
          },
        ];

        return h(
          'div',
          { className: 'skhub-stack' },
          h(
            'div',
            { className: 'skhub-section' },
            h('span', { className: 'skhub-section-title' }, icon('download', 15), t('portable.exportTitle')),
            h('div', { className: 'skhub-muted' }, t('portable.exportHint')),
            h(
              'div',
              { className: 'skhub-row' },
              h('button', {
                type: 'button',
                className: 'skhub-btn skhub-btn-primary',
                disabled: portableBusy,
                onClick: () => void handleExportBundle(),
              }, icon('download', 14), portableBusy ? t('portable.exporting') : t('portable.exportBtn')),
            ),
          ),
          h(
            'div',
            { className: 'skhub-section' },
            h('span', { className: 'skhub-section-title' }, icon('upload', 15), t('portable.importTitle')),
            h('div', { className: 'skhub-muted' }, t('portable.importHint')),
            h(ToggleSwitch, { checked: portableOverwrite, onToggle: setPortableOverwrite, label: t('add.overwrite') }),
            h('input', {
              ref: fileInputRef,
              type: 'file',
              accept: '.json,application/json',
              style: { display: 'none' },
              onChange: (e) => void handleImportBundleFile(e.target.files?.[0]),
            }),
            h(
              'div',
              { className: 'skhub-row' },
              h('button', {
                type: 'button',
                className: 'skhub-btn',
                disabled: portableBusy,
                onClick: () => fileInputRef.current?.click(),
              }, icon('upload', 14), portableBusy ? t('portable.importing') : t('portable.importBtn')),
            ),
          ),
          h(
            'div',
            { className: 'skhub-section' },
            h('span', { className: 'skhub-section-title' }, icon('sliders', 15), t('portable.setupTitle')),
            h('div', { className: 'skhub-muted' }, t('portable.setupHint')),
            ...commands.map((item) =>
              h(
                'div',
                { key: item.label, className: 'skhub-cmd-row' },
                h(
                  'div',
                  { style: { minWidth: 0 } },
                  h('div', { className: 'skhub-muted', style: { fontSize: '11px' } }, item.label),
                  h('bdi', { dir: 'ltr', className: 'skhub-mono' }, item.cmd),
                ),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-sm',
                  onClick: () => void copyText(item.cmd, t('portable.copiedCmd')),
                }, icon('copy', 13), t('project.copy')),
              ),
            ),
          ),
        );
      };

      const navItems = [
        { id: 'project', iconName: 'folder', label: t('tab.project'), count: null },
        { id: 'add', iconName: 'plus', label: t('tab.add'), count: null },
        { id: 'prompts', iconName: 'fileText', label: t('tab.prompts'), count: prompts.length },
        { id: 'library', iconName: 'book', label: t('tab.library'), count: librarySkills.length },
        { id: 'portable', iconName: 'portable', label: t('tab.portable'), count: null },
      ];

      return h(
        'div',
        { className: `skhub-shell${inDialog ? '' : ' is-inline'}`, dir: isRtl ? 'rtl' : 'ltr', lang },
        h(
          'nav',
          { className: 'skhub-nav-bar', role: 'tablist' },
          ...navItems.map((item) =>
            h(
              'button',
              {
                key: item.id,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === item.id ? 'true' : 'false',
                className: `skhub-tab${tab === item.id ? ' is-active' : ''}`,
                onClick: () => {
                  setBanner(null);
                  setTab(item.id);
                },
              },
              icon(item.iconName, 14),
              h('span', null, item.label),
              item.count !== null ? h('span', { className: 'skhub-tab-count skhub-num' }, String(item.count)) : null,
            ),
          ),
        ),
        h(
          'div',
          { className: 'skhub-scroll' },
          banner
            ? h('div', { className: `skhub-banner ${banner.kind === 'ok' ? 'is-ok' : 'is-err'}`, role: 'status' }, h('bdi', { dir: 'auto' }, banner.text))
            : null,
          loading && !data ? h('div', { className: 'skhub-muted' }, t('common.loading')) : null,
          tab === 'project' ? renderProjectTab() : null,
          tab === 'add' ? renderAddTab() : null,
          tab === 'prompts' ? renderPromptsTab() : null,
          tab === 'library' ? renderLibraryTab() : null,
          tab === 'portable' ? renderPortableTab() : null,
        ),
        tab === 'project'
          ? h(
              'div',
              { className: 'skhub-dock' },
              reviewOpen ? h('div', { className: 'skhub-review', role: 'region', 'aria-label': t('project.review') },
                h('strong', null, t('project.review')),
                h('div', { className: 'skhub-muted' }, reviewReady ? t('project.reviewHint') : t('project.loadBeforeApply')),
                reviewReady ? h('bdi', { dir: 'ltr', className: 'skhub-mono' }, activeCwd) : null,
                ...(reviewReady ? reviewTargets.map((r) => h('div', { key: r.key, className: 'skhub-review-row' },
                  h('bdi', { dir: 'ltr', className: 'skhub-mono' }, r.dir),
                  ...[['reviewAdd', r.add], ['reviewRemove', r.remove], ['reviewKeep', r.keep], ['reviewConflict', r.conflicts]].filter(([,v]) => v.length).map(([k,v]) => h('div', { key: k, className: k === 'reviewConflict' ? 'skhub-badge skhub-badge-warn' : 'skhub-muted' }, t('project.' + k), ': ', h('bdi', { dir: 'ltr' }, v.join(', ')))),
                  !r.add.length && !r.remove.length && !r.keep.length && !r.conflicts.length ? h('span', { className: 'skhub-muted' }, t('project.reviewNoChange')) : null)) : []),
                h('div', { className: 'skhub-muted' }, t('project.rulesTitle'), ': ', rulesFiles.join(', ') || '—')) : null,
              h(
                'div',
                { className: 'skhub-row' },
                h(
                  'span',
                  { className: 'skhub-muted skhub-num', style: { fontWeight: 500, color: 'var(--dsw-alias-label-secondary)' } },
                  isDirty ? h('span', { className: 'skhub-unsaved-dot' }) : null,
                  t('project.dockSummary', { skills: selectedSkills.length, targets: syncTargets.length }),
                  isDirty ? ` · ${t('project.unsaved')}` : '',
                ),
              ),
              h(
                'div',
                { className: 'skhub-row' },
                h('button', {
                  type: 'button',
                  className: 'skhub-btn',
                  onClick: () => void copyText(buildLiveContextText(), t('project.copied')),
                }, icon('copy', 14), t('project.copy')),
                h('button', {
                  type: 'button',
                  className: 'skhub-btn skhub-btn-primary',
                  disabled: savingProject || (reviewOpen && (!reviewReady || hasConflicts)),
                  onClick: () => reviewOpen ? void handleApplyProject() : setReviewOpen(true),
                }, icon('check', 14), savingProject ? t('project.applying') : reviewOpen ? t('project.apply') : t('project.review')),
                reviewOpen ? h('button', { type: 'button', className: 'skhub-btn skhub-btn-ghost', onClick: () => setReviewOpen(false) }, t('project.cancel')) : null,
              ),
            )
          : null,
      );
    }

    function baseNameOf(p) {
      const clean = String(p || '').replace(/[\\/]+$/, '');
      if (!clean) return '';
      const parts = clean.split(/[\\/]/);
      return parts[parts.length - 1] || clean;
    }

    function SkillsModalDialog({ lang, t, isRtl, sessionId, cwd, onClose }) {
      const [projectName, setProjectName] = useState(() => baseNameOf(cwd));

      useEffect(() => {
        const onKey = (ev) => {
          if (ev.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [onClose]);

      return h(
        'div',
        {
          className: 'skhub-backdrop',
          dir: isRtl ? 'rtl' : 'ltr',
          lang,
          onClick: (e) => {
            if (e.target === e.currentTarget) onClose();
          },
        },
        h(
          'div',
          {
            className: 'skhub-dialog',
            dir: isRtl ? 'rtl' : 'ltr',
            lang,
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'skhub-modal-title',
          },
          h(
            'div',
            { className: 'skhub-dialog-head' },
            h(
              'div',
              { className: 'skhub-dialog-brand' },
              h('span', { className: 'skhub-brand-mark' }, icon('layers', 16)),
              h(
                'div',
                { style: { minWidth: 0 } },
                h('div', { id: 'skhub-modal-title', className: 'skhub-dialog-title' }, t('modal.title')),
                h('div', { className: 'skhub-dialog-sub' }, t('modal.subtitle')),
              ),
            ),
            h(
              'div',
              { className: 'skhub-dialog-head-end' },
              projectName
                ? h(
                    'span',
                    { className: 'skhub-project-chip', title: cwd || projectName },
                    icon('folder', 13),
                    h('bdi', { dir: 'ltr', className: 'skhub-mono' }, projectName),
                  )
                : null,
              h('button', {
                type: 'button',
                className: 'skhub-icon-btn',
                title: t('modal.close'),
                'aria-label': t('modal.close'),
                onClick: onClose,
              }, icon('x', 15)),
            ),
          ),
          h(SkillsHubPanel, {
            initialSessionId: sessionId,
            initialCwd: cwd,
            inDialog: true,
            onProjectMeta: (root) => setProjectName(baseNameOf(root)),
          }),
        ),
      );
    }

    function SkillsHeaderBadge(props) {
      // Call props.useProjection unconditionally at top of component to keep React hook order invariant.
      const projCwd = typeof props?.useProjection === 'function' ? props.useProjection('workingDirectory') : null;
      const sessionId = props?.sessionId ? String(props.sessionId) : '';
      const cwd = typeof projCwd === 'string' ? projCwd : '';

      const hostIdRef = useRef(null);
      if (hostIdRef.current === null) {
        hostIdRef.current = 'skhub_' + Math.random().toString(36).slice(2);
      }
      const hostId = hostIdRef.current;

      const [isPrimaryHost, setIsPrimaryHost] = useState(() => hostManager.activeId === null || hostManager.activeId === hostId);
      const [modalState, setModalState] = useState(() => ({
        open: modalStore.open,
        sessionId: modalStore.sessionId,
        cwd: modalStore.cwd,
      }));
      const [hubRev, setHubRev] = useState(() => hubStore.getRev());
      const [summary, setSummary] = useState({ count: 0, autoInject: false });

      const { lang, isRtl, t } = useLocaleLang(SkillsHubPanel._locale);

      useEffect(() => hostManager.register(hostId, setIsPrimaryHost), [hostId]);
      useEffect(() => modalStore.subscribe(() => {
        setModalState({ open: modalStore.open, sessionId: modalStore.sessionId, cwd: modalStore.cwd });
      }), []);
      useEffect(() => hubStore.subscribe(() => setHubRev(hubStore.getRev())), []);

      useEffect(() => {
        let cancelled = false;
        const refresh = async () => {
          try {
            const qs = new URLSearchParams();
            if (sessionId) qs.set('sessionId', sessionId);
            if (cwd) qs.set('cwd', cwd);
            const res = await apiGet(`/plugins/skills-hub/state?${qs.toString()}`);
            if (cancelled) return;
            const count = Array.isArray(res.project?.enabledSkills) ? res.project.enabledSkills.length : 0;
            const autoInject = Boolean(res.project?.configured && res.project?.autoInject);
            setSummary({ count, autoInject });
          } catch {
            // keep badge resilient
          }
        };
        void refresh();
        const onFocus = () => void refresh();
        window.addEventListener('focus', onFocus);
        return () => {
          cancelled = true;
          window.removeEventListener('focus', onFocus);
        };
      }, [sessionId, cwd, hubRev]);

      const pill = h(
        'button',
        {
          type: 'button',
          className: 'skhub-pill',
          title: t('pill.title'),
          onClick: () => {
            hostManager.claim(hostId);
            modalStore.setOpen(true, sessionId, cwd);
          },
        },
        h('span', { className: `skhub-pill-dot${summary.count > 0 || summary.autoInject ? ' is-active' : ''}` }),
        icon('layers', 13),
        h('span', null, t('pill.label')),
        h('span', { className: 'skhub-pill-sep', 'aria-hidden': 'true' }),
        h('span', { className: 'skhub-pill-count' }, String(summary.count)),
      );

      const portal = isPrimaryHost && modalState.open && typeof document !== 'undefined' && document.body && ReactDOM?.createPortal
        ? ReactDOM.createPortal(
            h(SkillsModalDialog, {
              lang,
              t,
              isRtl,
              sessionId: modalState.sessionId,
              cwd: modalState.cwd,
              onClose: () => modalStore.setOpen(false),
            }),
            document.body,
          )
        : null;

      return h('span', { style: { display: 'inline-flex', alignItems: 'center' } }, pill, portal);
    }

    function SkillsSettingsSection() {
      return h(SkillsHubPanel, { initialSessionId: '', initialCwd: '', inDialog: false });
    }

    function SkillsSectionIcon(props) {
      return icon('layers', typeof props?.size === 'number' ? props.size : 16);
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        SkillsHubPanel._locale = ctx.locale;

        ctx.effect(() => {
          if (typeof document === 'undefined') return undefined;
          const existing = document.getElementById('skhub-styles');
          if (existing) existing.remove();
          const st = document.createElement('style');
          st.id = 'skhub-styles';
          st.textContent = CSS_TEXT;
          (document.head ?? document.documentElement)?.appendChild(st);
          return () => {
            st.remove();
            modalStore.setOpen(false);
          };
        }, 'dsh-skills-hub: styles');

        ctx.effect(() => {
          const safeReg = (l, dict) => {
            try {
              return ctx.locale.register(NS, l, dict);
            } catch {
              return () => {};
            }
          };
          const dEn = safeReg('en', DICT_EN);
          const dAr = safeReg('ar', DICT_AR);
          return () => {
            dAr();
            dEn();
          };
        }, 'dsh-skills-hub: locale');

        ctx.slots.inject('conversation.session.header.actions', () =>
          ctx.slots.register(
            {
              name: 'conversation.session.header.actions',
              id: 'skills-hub-badge',
              order: 12,
              label: () => ctx.locale.bind(NS)('pill.label'),
              locale: NS,
            },
            SkillsHeaderBadge,
          ),
        );

        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: 'skills-hub',
              order: 22,
              label: () => ctx.locale.bind(NS)('section.label'),
              locale: NS,
            },
            SkillsSettingsSection,
          ),
        );

        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register(
            {
              name: 'settings.section.icon',
              id: 'skills-hub',
              order: 22,
            },
            SkillsSectionIcon,
          ),
        );
      },
    };
  },
});
