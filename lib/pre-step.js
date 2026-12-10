import { randomUUID } from 'node:crypto'

export const CONTEXT_SOURCE_KIND = 'skills-hub-context'

function deepFreeze(obj) {
  if (obj === null || typeof obj !== 'object' || Object.isFrozen(obj)) return obj
  Object.freeze(obj)
  for (const value of Object.values(obj)) {
    deepFreeze(value)
  }
  return obj
}

export function createSkillsHubContextMessage(text, digest) {
  return deepFreeze({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: {
      kind: CONTEXT_SOURCE_KIND,
      form: 'instructions',
      digest,
    },
  })
}

export function readLatestVisibleContextDigest(agent, decisionMessages) {
  if (Array.isArray(decisionMessages)) {
    for (let i = decisionMessages.length - 1; i >= 0; i--) {
      const msg = decisionMessages[i]
      if (msg?.source?.kind === CONTEXT_SOURCE_KIND && typeof msg.source.digest === 'string') {
        return { digest: msg.source.digest, inDecisionId: msg.id }
      }
    }
  }

  const session = agent?.session
  if (!session) return { digest: null, inDecisionId: null }

  const surface = session.surface
  const visible = Array.isArray(surface?.nodes) ? new Set(surface.nodes) : null
  const activeHistory = surface?.activeHistory

  if (typeof session.seq === 'number' && typeof session.eventAt === 'function') {
    for (let index = session.seq - 1; index >= 0; index--) {
      const event = session.eventAt(index)
      if (!event || event.type !== 'user/message') continue
      if (activeHistory && typeof activeHistory.isActive === 'function' && !activeHistory.isActive(event.seq)) {
        continue
      }
      if (visible && !visible.has(event.seq)) continue
      const src = event.data?.source
      if (src?.kind === CONTEXT_SOURCE_KIND && typeof src.digest === 'string') {
        return { digest: src.digest, inDecisionId: null }
      }
    }
    return { digest: null, inDecisionId: null }
  }

  const events = Array.isArray(session.events) ? session.events : []
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i]
    if (!event || event.type !== 'user/message') continue
    if (visible && !visible.has(event.seq)) continue
    const src = event.data?.source
    if (src?.kind === CONTEXT_SOURCE_KIND && typeof src.digest === 'string') {
      return { digest: src.digest, inDecisionId: null }
    }
  }

  return { digest: null, inDecisionId: null }
}

export function applyPreStepInjection(service, { agent, decision, cwd }) {
  if (!decision || decision.kind === 'reject') return decision
  if (!Array.isArray(decision.messages) || decision.messages.length === 0) return decision
  if (typeof cwd !== 'string' || cwd.trim() === '') return decision

  const injection = service.getInjectionForCwd(cwd)
  if (!injection) return decision

  const existing = readLatestVisibleContextDigest(agent, decision.messages)
  if (existing.digest === injection.digest) {
    return decision
  }

  const nextMsg = createSkillsHubContextMessage(injection.text, injection.digest)
  if (existing.inDecisionId !== null) {
    return {
      ...decision,
      messages: decision.messages.map((m) => (m?.id === existing.inDecisionId ? nextMsg : m)),
    }
  }

  // Insert BEFORE the first claimed human user message so the live user prompt
  // remains last (compatible with both DSH native adapters and dsh-agy-link).
  const firstHumanIdx = decision.messages.findIndex((m) => m?.source?.kind === 'user')
  const insertAt = firstHumanIdx >= 0 ? firstHumanIdx : 0
  const nextMessages = [
    ...decision.messages.slice(0, insertAt),
    nextMsg,
    ...decision.messages.slice(insertAt),
  ]
  return {
    ...decision,
    messages: nextMessages,
  }
}
