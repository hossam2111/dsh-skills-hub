# dsh-skills-hub (مركز مهارات الذكاء الاصطناعي)

**مركز مهارات وقوالب بداية موحّد عبر كل البيئات والأدوات (ZadLoop · VS Code · Antigravity IDE · Cursor · Windsurf · Claude Code · واجهة ويب مستقلة / CLI)** — مفتوح المصدر بترخيص **MIT**.

> 🌐 **English documentation follows below / التوثيق الإنجليزي الكامل بالأسفل**

---

## تحديث 1.4.0 — مساحة عمل آمنة ومنظمة

- 9 تصنيفات وظيفية للمكتبة مع تصنيفات فرعية، دون تغيير اسم المهارة أو التصنيف المسجل بواسطة المستخدم.
- البحث متعدد الكلمات في الاسم والوصف والمصدر والترخيص؛ تصفية المكتبة حسب المصدر والترخيص، وإظهار بيانات المصدر والإصدار المسجل.
- دليل مصادر مفتوحة للاكتشاف والاستيراد الانتقائي، بدون تحميل أو تشغيل تلقائي.
- يبدأ المشروع الجديد على التوصيات عندما تكون متاحة، وتظل تعليمات المشروع المخصصة محفوظة عند اختيار قالب.
- معاينة ما سيضاف أو يحذف أو يزامن لكل محرر قبل Apply. عند تعارض اسم مهارة مع ملفات غير مدارة، يتوقف التطبيق قبل أي تغيير وتظل الملفات المحلية كما هي.
- استيراد Git يسجل معرّف commit ومسار المهارة. البيانات الوصفية والتراخيص المعروضة ليست شهادة مراجعة أمنية.

## تجربة 1.4.0 (نسخة المراجعة)

**لتجربة الواجهة الجديدة في المحرر:** حمّل [إضافة VSIX 1.4.0 للمراجعة (83,821 بايت)](https://github.com/hossam2111/dsh-skills-hub/blob/61f6c45d08f96da8ebc51364b64195d9fc2f8088/dist/skills-hub-latest.vsix) عبر زر Download raw file في GitHub، ثم ثبّتها من Extensions: Install from VSIX. [الكود المصدري المطابق](https://github.com/hossam2111/dsh-skills-hub/tree/61f6c45d08f96da8ebc51364b64195d9fc2f8088) متاح أيضًا للتجربة المحلية.

**ملاحظة:** ملف VSIX يثبّت مدير المهارات فقط، ولا يثبّت مكتبة الـ 265 مهارة. قد تبدأ مكتبتك فارغة على جهاز جديد؛ هذا طبيعي. افتح My Library واستورد مهارة موثوقة واحدة أو حزمة راجعتها من Import Library Bundle (JSON). الاستيراد يضيفها للمكتبة فقط؛ مزامنتها مع المشروع تحتاج مراجعة وتأكيد منفصلين.

هذه نسخة مراجعة في PR #2 وليست إصدارًا عامًا منشورًا. عند التحقق في 26 ديسمبر 2026 كان `releases/latest` يشير إلى **1.2.0**؛ الحزمة الشاملة أدناه ليست حزمة 1.4.0.

## التحميل المباشر (الإصدار العام السابق — GitHub Releases)

لتحميل الإصدار العام، استخدم [صفحة الإصدارات (Releases)](https://github.com/hossam2111/dsh-skills-hub/releases/latest):

| الحزمة / الملف | المحتوى | رابط التحميل المباشر |
| --- | --- | --- |
| **الحزمة الشاملة (`zadloop-skills-kit.zip`)** | تثبيت بضغطة زر على Windows (`Setup.bat`) + إضافة `dsh-skills-hub` + إضافة [`dsh-agy-link`](https://github.com/hossam2111/dsh-agy-link) + إضافة المحرر `.vsix` + مكتبة الـ **265 مهارة** | [**تحميل `zadloop-skills-kit.zip`**](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/zadloop-skills-kit.zip) |
| **إضافة المحررات فقط (`skills-hub-latest.vsix`)** | إضافة **Skills Hub** لـ **VS Code / Antigravity IDE / Cursor / Windsurf** | [**تحميل `skills-hub-latest.vsix`**](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/skills-hub-latest.vsix) |
| **حزمة المهارات فقط (`starter-skills-265.json`)** | ملف JSON محمول يحتوي على **265 مهارة مصنّفة** + **6 Starter Prompts** + **10 Presets** للاستيراد على أي جهاز | [**تحميل `starter-skills-265.json`**](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/starter-skills-265.json) |

---

## المميزات الأساسية (بالعربي)

### 1. مكتبة منظّمة من 265 مهارة في 14 تصنيف + قوالب جاهزة
بدل تشتّت المهارات في مجلدات عشوائية، تضم الحزمة **265 مهارة جاهزة** + **6 قوالب بداية (Starter Prompts)** + **10 مجموعات جاهزة (Presets)** موزّعة على **14 تصنيفًا واضحًا**:

- `marketing` (**53**) · `devops` (**28**) · `ui-design` (**27**) · `database` (**24**)
- `workflow` (**19**) · `testing` (**19**) · `backend` (**18**) · `frontend` (**17**)
- `brand-identity` (**16**) · `superpowers` (**15**) · `security` (**15**) · `architecture` (**12**)
- `reverse-engineering` (**1**) · `imported` (**1**)

### 2. مقترح المهارات الذكي للمشروع ([`lib/recommender.js`](lib/recommender.js))
يفحص مجلد مشروعك تلقائيًا (قراءة فقط) ويتعرّف على التقنيات المستخدمة (`Next.js`, `React`, `TypeScript`, `Tailwind`, `NestJS`, `Node API`, `Prisma`, `Supabase`, `MongoDB`, `Playwright`, `Python / FastAPI`, `Go`, `Docker`, `Terraform`, `GitHub Actions` أو ملفات التسويق والبراند `.agents/brand.md` و`.agents/product-marketing.md`) ليقترح عليك أنسب المهارات والـ Presets فورًا.

### 3. إضافة أي مهارة جديدة بضغطة زر
- من رابط **GitHub URL** أو اختصار **`owner/repo`**.
- أو عبر لصق محتوى **`SKILL.md`** مباشرةً.
- أو استيراد مجلد مهارات محلي كامل أو ملف حزمة JSON (`import` / `export`).

### 4. مزامنة ذكية لكل بيئات العمل والوكلاء (Multi-IDE Sync)
تحتفظ المكتبة بملفاتها مركزيًا في `$DSH_HOME/skills-hub/library/` (أو `SKILLS_HUB_DIR`) وتنسخ فقط ما يحتاجه كل مشروع إلى:
- `.agents/skills` (ZadLoop / Antigravity / Codex)
- `.claude/skills` (Claude Code)
- `.github/skills` (VS Code Copilot)
- `.cursor/skills` (Cursor)
- تحديث آمن لملفات القواعد `AGENTS.md` و`CLAUDE.md` داخل علامتي `<!-- dsh-skills-hub:start -->` ... `<!-- dsh-skills-hub:end -->` بدون المساس بملاحظاتك اليدوية، مع تحديث `.git/info/exclude` تلقائيًا.

### 5. إضافة رفيقة: [`dsh-agy-link`](https://github.com/hossam2111/dsh-agy-link)
تأتي الحزمة الشاملة مرفقة أيضًا بإضافة [`dsh-agy-link`](https://github.com/hossam2111/dsh-agy-link) (لتشغيل موديلات Google Antigravity داخل ZadLoop مع عزل الحسابات واختصار/إزالة تكرار الموديلات لكل حساب).

---

## التثبيت والتشغيل السريع

### أ) من الحزمة الشاملة (`zadloop-skills-kit.zip`) — الأسهل على Windows
1. حمّل [`zadloop-skills-kit.zip`](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/zadloop-skills-kit.zip) وفك الضغط.
2. اضغط دبل كليك على **`Setup.bat`** (أو شغّل `.\install.ps1` من PowerShell).
3. اختر **`[1]`** لتثبيت كل شيء (ZadLoop + VS Code / Antigravity IDE / Cursor + استيراد الـ 265 مهارة)، أو **`[4]`** لتشغيل واجهة الويب فورًا بدون تثبيت.

### ب) من الكود المصدري (Any OS — Node.js >= 24)
```bash
git clone https://github.com/hossam2111/dsh-skills-hub.git
cd dsh-skills-hub
```
- **Windows:** `.\install.ps1` (ولاستيراد حزمة المهارات مباشرة: `.\install.ps1 -ImportBundle path\to\starter-skills-265.json`)
- **macOS / Linux:** `chmod +x install.sh && ./install.sh`
- **لتجربة 1.4.0 من المصدر بدل الإصدار العام:** بعد نسخ المستودع، نفّذ `git checkout 61f6c45d08f96da8ebc51364b64195d9fc2f8088`.
- **واجهة ويب مستقلة بدون ZadLoop أو IDE:**
  ```bash
  node bin/skills-hub.mjs ui --cwd /path/to/project
  ```

---

# English Documentation

Cross-IDE AI Skills & Starter Prompt hub for **ZadLoop**, **VS Code / Cursor / Windsurf / Antigravity IDE**, **Claude Code**, and **Standalone CLI / Local Browser UI**. Licensed under **MIT**.

## 1.4.0 — safer, organized workspace

- Nine functional categories and subcategories without changing saved skill slugs or user-defined groups.
- Multi-term search, source/license filters, visible provenance and a curated source directory for selective importing.
- Recommendation-first onboarding, retained custom prompts when a starter pack is selected, and per-editor review of planned changes.
- Sync stops before any project mutations if a requested skill path already exists outside Skills Hub's managed manifest.
- New Git imports pin their source revision and record the commit/path. Source and license metadata are not a security audit.

## Try 1.4.0 (review build)

**To test the new editor workspace:** download the [1.4.0 review VSIX (83,821 bytes)](https://github.com/hossam2111/dsh-skills-hub/blob/61f6c45d08f96da8ebc51364b64195d9fc2f8088/dist/skills-hub-latest.vsix) using GitHub's Download raw file option, then use Extensions: Install from VSIX. The [matching source revision](https://github.com/hossam2111/dsh-skills-hub/tree/61f6c45d08f96da8ebc51364b64195d9fc2f8088) is also available for local testing.

**Note:** the VSIX installs the manager, not the 265-skill collection. A clean local library may be empty. Open My Library and import a reviewed skill, or use Skills Hub: Import Library Bundle (JSON) for a reviewed bundle. Import adds to your library; applying skills to a project requires a separate preview and confirmation.

This is a PR #2 review build, not a published release. As checked December 26, 2026, `releases/latest` points to **1.2.0**; the all-in-one kit below is not a 1.4.0 kit.

## Direct Downloads (previous public release — GitHub Releases)

For the public release, use [GitHub Releases](https://github.com/hossam2111/dsh-skills-hub/releases/latest):

- **All-in-One Kit (`zadloop-skills-kit.zip` — Windows `Setup.bat` + ZadLoop `dsh-skills-hub` & [`dsh-agy-link`](https://github.com/hossam2111/dsh-agy-link) + `.vsix` + 265 Starter Skills):** [Download `zadloop-skills-kit.zip`](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/zadloop-skills-kit.zip)
- **VS Code / Antigravity IDE / Cursor Extension (`.vsix`):** [Download `skills-hub-latest.vsix`](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/skills-hub-latest.vsix)
- **Standalone 265-Skill Portable Bundle (`starter-skills-265.json`):** [Download `starter-skills-265.json`](https://github.com/hossam2111/dsh-skills-hub/releases/latest/download/starter-skills-265.json)

## Key Features

- **Central Skills Library** (`$DSH_HOME/skills-hub/library/`, or `SKILLS_HUB_DIR`): keeps skills organized outside global auto-load folders so you activate only what each project needs.
- **265 Organized Starter Skills in 14 Categories + 6 Prompts + 10 Presets** (available in `starter-skills-265.json` & `zadloop-skills-kit.zip`):
  `marketing` (53), `devops` (28), `ui-design` (27), `database` (24), `workflow` (19), `testing` (19), `backend` (18), `frontend` (17), `brand-identity` (16), `superpowers` (15), `security` (15), `architecture` (12), `reverse-engineering` (1), `imported` (1).
- **Smart Project Skill Recommender** ([`lib/recommender.js`](lib/recommender.js)): read-only stack inspection (`Next.js`, `React`, `TypeScript`, `Tailwind`, `NestJS`, `Node API`, `Prisma`, `Supabase`, `MongoDB`, `Playwright`, `Python / FastAPI`, `Go`, `Docker`, `Terraform`, `GitHub Actions`, and marketing/brand docs) that recommends matching skills and presets automatically.
- **One-Click Skill Addition**: import directly from a GitHub URL or `owner/repo` shorthand, paste raw `SKILL.md` content, or import from a local folder / portable JSON bundle.
- **Per-Project Multi-IDE Sync**: copies selected skills into any combination of `.agents/skills` (ZadLoop / Antigravity / Codex), `.claude/skills` (Claude Code), `.github/skills` (VS Code Copilot), and `.cursor/skills` (Cursor), while preserving manual skills and updating `.git/info/exclude`.
- **Managed Root Rules Files**: optionally updates `AGENTS.md` and/or `CLAUDE.md` strictly inside `<!-- dsh-skills-hub:start -->` ... `<!-- dsh-skills-hub:end -->` markers without touching your own content.
- **Companion Plugin**: [`hossam2111/dsh-agy-link`](https://github.com/hossam2111/dsh-agy-link) — multi-account Google Antigravity (`agy` CLI) bridge for ZadLoop with 0-redundancy per-account models.

## Quick Setup (Any PC / IDE)

### 1. One-Command Installer (Windows)

```powershell
.\install.ps1
```

This builds `dist/skills-hub-latest.vsix`, links the plugin into ZadLoop (`web` profile if installed), and installs the **Skills Hub** extension into VS Code / Antigravity IDE / Cursor.

To import the 265-skill bundle at the same time:

```powershell
.\install.ps1 -ImportBundle C:\path\to\starter-skills-265.json
```

### 2. One-Command Installer (macOS / Linux)

```bash
chmod +x install.sh
./install.sh
```

### 3. VS Code / Antigravity IDE / Cursor Extension Only

For the new 1.4.0 workspace, install the [review VSIX](https://github.com/hossam2111/dsh-skills-hub/blob/61f6c45d08f96da8ebc51364b64195d9fc2f8088/dist/skills-hub-latest.vsix) or build from the [matching 1.4.0 source](https://github.com/hossam2111/dsh-skills-hub/tree/61f6c45d08f96da8ebc51364b64195d9fc2f8088). The public release asset is a different build. To build and install from a checkout of the review source:

```powershell
node scripts/build-vsix.mjs
code --install-extension dist/skills-hub-latest.vsix --force
& "$env:LOCALAPPDATA\Programs\Antigravity IDE\bin\antigravity-ide.cmd" --install-extension dist/skills-hub-latest.vsix --force
```

Then click **Skills** in VS Code / Antigravity IDE's bottom-right status bar or run **Skills Hub: Open Project Skills Manager** from the Command Palette (`Ctrl+Shift+P`).

### 4. Standalone Local Web UI & CLI (No ZadLoop Needed)

Run on any PC with Node.js >= 24:

```bash
node bin/skills-hub.mjs ui --cwd /path/to/project
```

Other CLI commands:

```bash
node bin/skills-hub.mjs list
node bin/skills-hub.mjs status --cwd /path/to/project
node bin/skills-hub.mjs apply --cwd /path/to/project --preset web-full --targets agents,github --rules AGENTS.md
node bin/skills-hub.mjs export my-skills-bundle.json
node bin/skills-hub.mjs import starter-skills-265.json
```

## License

[MIT](LICENSE)

### Skills Hub product workspace (1.4)
The standalone browser and VS Code Webview use the same workspace: Overview, Discover, My Library, Projects, Sync, Prompts and Settings. Select a project folder, choose skills, switch to Sync to select IDE targets and review the per-target changes, then confirm. The Overview lists previously saved projects. Local custom prompts and draft selections are retained while navigating and refreshing the library.

For an **interactive browser-only preview** using public starter metadata, run:
```sh
node scripts/build-browser-preview.mjs /path/to/starter-skills-265.json skills-hub-preview.html
```
Open the HTML file. The demo uses the actual interface with sample public skill metadata and a synthetic project (not a scan of your repository), but simulates sync in memory; it does not write to projects or IDEs, install skills, or fetch third-party repositories. For actual local operations run `node bin/skills-hub.mjs ui --cwd /path/to/project` or install the tracked VSIX. Import the starter bundle into the local library only after reviewing its contents; imported skills are not automatically applied.
