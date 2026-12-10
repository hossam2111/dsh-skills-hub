import { registerHttpRoutes } from './lib/http.js'
import { applyPreStepInjection } from './lib/pre-step.js'
import { SkillsHubService } from './lib/service.js'

export const name = 'dsh-skills-hub'

function defineSkillsHubTool(service, helpers) {
  return {
    name: 'skills_hub',
    description:
      'Inspect or manage the per-project Skills Hub library, active project skills (.agents/skills/), presets, and starter prompts. Use action="status" first to inspect available skills, active skills, and project root.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: [
            'status',
            'apply',
            'create_skill',
            'read_skill',
            'import_git',
            'import_local',
            'delete_skill',
            'save_prompt',
            'save_preset',
          ],
          description: 'Operation to run.',
        },
        cwd: { type: 'string', description: 'Project directory path (optional when running inside a session).' },
        slug: { type: 'string', description: 'Skill kebab-case name (e.g. my-skill).' },
        description: { type: 'string', description: 'Short skill description for create_skill.' },
        body: { type: 'string', description: 'Markdown instructions body for create_skill.' },
        rawMarkdown: { type: 'string', description: 'Complete raw SKILL.md content (with YAML frontmatter) for create_skill.' },
        group: { type: 'string', description: 'Skill group label (e.g. ui-design, testing, custom).' },
        note: { type: 'string', description: 'Optional user-facing note (e.g. requires Playwright).' },
        url: { type: 'string', description: 'HTTPS GitHub/Git URL or owner/repo shorthand for import_git.' },
        sourcePath: { type: 'string', description: 'Local folder path for import_local.' },
        skillFilter: { type: 'string', description: 'Optional comma-separated skill names to import.' },
        overwrite: { type: 'boolean', description: 'Overwrite existing skill when creating or importing.' },
        enabledSkills: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of skill slugs to enable for the project (action="apply").',
        },
        promptId: { type: 'string', description: 'Starter prompt id to select (action="apply" or "save_preset").' },
        customPrompt: { type: 'string', description: 'Per-project custom starter prompt text (action="apply").' },
        autoInject: { type: 'boolean', description: 'Auto-inject project starter prompt and skill list on turns (action="apply").' },
        gitExclude: { type: 'boolean', description: 'Exclude synced skill folders via .git/info/exclude (action="apply").' },
        syncTargets: {
          type: 'array',
          items: { type: 'string', enum: ['agents', 'claude', 'github', 'cursor'] },
          description: 'Target directories to sync (agents -> .agents/skills, claude -> .claude/skills, github -> .github/skills, cursor -> .cursor/skills).',
        },
        rulesFiles: {
          type: 'array',
          items: { type: 'string', enum: ['AGENTS.md', 'CLAUDE.md'] },
          description: 'Optional managed project rules files to update with active skills and starter prompt.',
        },
        id: { type: 'string', description: 'Prompt or preset id for save_prompt / save_preset.' },
        title: { type: 'string', description: 'Title for save_prompt / save_preset.' },
        text: { type: 'string', description: 'Starter prompt body for save_prompt.' },
        skills: {
          type: 'array',
          items: { type: 'string' },
          description: 'Skill slugs list for save_preset.',
        },
      },
      required: ['action'],
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    timeoutMs: 65_000,
    async execute(args, exec) {
      const a = args && typeof args === 'object' ? args : {}
      const sessionId = exec?.caller?.session?.id ?? exec?.sessionId ?? ''
      const fallbackCwd = typeof a.cwd === 'string' && a.cwd.trim() !== ''
        ? a.cwd.trim()
        : helpers.resolveSessionCwd(sessionId)

      switch (a.action) {
        case 'status':
          return service.getState({ cwd: fallbackCwd, workspaces: helpers.listWorkspaces() })
        case 'apply':
          return service.applyProject({
            projectRoot: fallbackCwd,
            enabledSkills: a.enabledSkills,
            promptId: a.promptId,
            customPrompt: a.customPrompt,
            autoInject: a.autoInject,
            gitExclude: a.gitExclude,
            syncTargets: a.syncTargets,
            rulesFiles: a.rulesFiles,
          })
        case 'create_skill':
          return service.createSkill({
            slug: a.slug,
            description: a.description,
            body: a.body,
            rawMarkdown: a.rawMarkdown,
            group: a.group,
            note: a.note,
            overwrite: a.overwrite,
          })
        case 'read_skill':
          return service.readSkill(a.slug)
        case 'import_git':
          return service.importFromGit({
            url: a.url,
            skillFilter: a.skillFilter,
            group: a.group,
            note: a.note,
            overwrite: a.overwrite,
          })
        case 'import_local':
          return service.importFromLocal({
            sourcePath: a.sourcePath,
            skillFilter: a.skillFilter,
            group: a.group,
            note: a.note,
            overwrite: a.overwrite,
          })
        case 'delete_skill':
          return service.deleteSkill(a.slug)
        case 'save_prompt':
          return service.savePrompt({ id: a.id, title: a.title, text: a.text })
        case 'save_preset':
          return service.savePreset({ id: a.id, title: a.title, skills: a.skills, promptId: a.promptId })
        default:
          throw new Error(`Unknown skills_hub action: ${String(a.action)}`)
      }
    },
  }
}

export function apply(ctx) {
  const service = new SkillsHubService()

  const resolveSessionCwd = (sessionId) => {
    try {
      const sessions = ctx.get('sessions')
      const session = sessionId ? sessions?.get?.(sessionId) : undefined
      if (session) {
        const wd = ctx.get('workingDirectory')
        if (wd && typeof wd.get === 'function') {
          return wd.get(session)
        }
        if (typeof session.header?.cwd === 'string' && session.header.cwd !== '') {
          return session.header.cwd
        }
      }
    } catch {
      // optional services may be unavailable
    }
    return ''
  }

  const listWorkspaces = () => {
    try {
      const registry = ctx.get('workspaceRegistry')
      const list = registry?.list?.()
      if (!Array.isArray(list)) return []
      return list
        .map((w) => ({
          id: String(w?.id ?? ''),
          title: String(w?.title ?? ''),
          path: String(w?.path ?? ''),
        }))
        .filter((w) => w.path !== '')
    } catch {
      return []
    }
  }

  const helpers = { resolveSessionCwd, listWorkspaces }

  ctx.inject(['webServer'], (sub) => {
    const webServer = sub.get('webServer')
    return registerHttpRoutes(webServer, service, helpers)
  })

  ctx.inject(['tools'], (sub) => {
    const tools = sub.get('tools')
    if (!tools || typeof tools.register !== 'function') return undefined
    const dispose = tools.register(defineSkillsHubTool(service, helpers))
    return () => {
      if (typeof dispose === 'function') dispose()
    }
  })

  ctx.effect(() => {
    const unlisten = ctx.on('agent/pre-step', async ({ agent, signal }, next) => {
      const decision = await next()
      if (!decision || decision.kind === 'reject') return decision
      try {
        let cwd = ''
        const wd = ctx.get('workingDirectory')
        if (wd && typeof wd.ensure === 'function' && agent) {
          cwd = await wd.ensure(agent, signal).catch(() => wd.get?.(agent.session) ?? '')
        } else if (wd && typeof wd.get === 'function' && agent?.session) {
          cwd = wd.get(agent.session)
        }
        if (!cwd && typeof agent?.session?.header?.cwd === 'string') {
          cwd = agent.session.header.cwd
        }
        return applyPreStepInjection(service, { agent, decision, cwd })
      } catch {
        // Never block a user's model turn if skills-hub context resolution fails.
        return decision
      }
    })
    return () => {
      if (typeof unlisten === 'function') unlisten()
    }
  }, 'dsh-skills-hub: pre-step context injection')
}
