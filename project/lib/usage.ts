export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  totalTime?: number
}

export interface CassandraMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt?: number
  model?: string
  usage?: TokenUsage
}

export interface Session {
  id: string
  title: string
  messages: CassandraMessage[]
  createdAt: number
  updatedAt: number
}

export const EMPTY_USAGE: TokenUsage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 }

export function addUsage(a: TokenUsage, b: TokenUsage): TokenUsage {
  return {
    promptTokens: a.promptTokens + b.promptTokens,
    completionTokens: a.completionTokens + b.completionTokens,
    totalTokens: a.totalTokens + b.totalTokens,
  }
}

export function cumulativeUsageById(messages: CassandraMessage[]) {
  const byId = new Map<string, TokenUsage>()
  let running = EMPTY_USAGE
  for (const m of messages) {
    if (m.usage) {
      running = addUsage(running, m.usage)
      byId.set(m.id, running)
    }
  }
  return { byId, total: running }
}

export const formatTokens = (n: number) => n.toLocaleString('es-ES')
