import type { UIMessage } from 'ai'

export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

export interface CassandraMetadata {
  createdAt?: number
  model?: string
  usage?: TokenUsage
}

export type CassandraMessage = UIMessage<CassandraMetadata>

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
    if (m.metadata?.usage) {
      running = addUsage(running, m.metadata.usage)
      byId.set(m.id, running)
    }
  }
  return { byId, total: running }
}

export const formatTokens = (n: number) => n.toLocaleString('es-ES')
