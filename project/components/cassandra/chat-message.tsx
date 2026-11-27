'use client'

import type { UIMessage } from 'ai'
import { Sparkle, User } from 'lucide-react'
import { Markdown } from './markdown'
import { UsageCard } from './usage-panel'
import type { CassandraMessage, TokenUsage } from '@/lib/usage'

export const QUICK_ACTIONS = [
  { label: 'Refactor', prompt: 'Refactoriza el código anterior para que sea más limpio y mantenible.' },
  { label: 'TypeScript Conversion', prompt: 'Convierte el código anterior a TypeScript con tipos estrictos.' },
  { label: 'Add Tests', prompt: 'Escribe tests unitarios para el código anterior.' },
  { label: 'Explain', prompt: 'Explícame paso a paso cómo funciona el código anterior.' },
]

function getText(message: UIMessage) {
  return message.parts
    .filter((p): p is Extract<typeof p, { type: 'text' }> => p.type === 'text')
    .map((p) => p.text)
    .join('')
}

interface ChatMessageProps {
  message: CassandraMessage
  cumulativeUsage?: TokenUsage
  showActions: boolean
  onAction: (prompt: string) => void
}

export function ChatMessage({ message, cumulativeUsage, showActions, onAction }: ChatMessageProps) {
  const text = getText(message)

  if (message.role === 'user') {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="max-w-2xl rounded-2xl rounded-tr-sm bg-cassandra-crimson px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-cassandra-cream shadow-lg shadow-black/20">
          {text}
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-cassandra-gold/30 bg-cassandra-surface">
          <User className="size-5 text-cassandra-muted" aria-hidden="true" />
          <span className="sr-only">Tú</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-cassandra-gold/50 bg-cassandra-surface shadow-gold-glow">
        <Sparkle className="size-5 fill-cassandra-mystic text-cassandra-mystic" aria-hidden="true" />
        <span className="sr-only">Madame Cassandra</span>
      </div>
      <div className="min-w-0 max-w-3xl flex-1 rounded-2xl rounded-tl-sm border border-cassandra-gold/20 bg-cassandra-surface px-5 py-4 text-[15px] text-cassandra-cream">
        <Markdown text={text} />
        {message.metadata?.usage && (
          <UsageCard usage={message.metadata.usage} cumulative={cumulativeUsage} model={message.metadata.model} />
        )}
        {showActions && (
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => onAction(a.prompt)}
                className="rounded-full border border-cassandra-gold/30 px-3 py-1 text-xs text-cassandra-muted transition-colors hover:border-cassandra-gold/60 hover:text-cassandra-cream"
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ThinkingMessage() {
  return (
    <div className="flex items-start gap-3" role="status">
      <div className="flex size-10 shrink-0 animate-pulse items-center justify-center rounded-full border border-cassandra-gold/50 bg-cassandra-surface shadow-gold-glow">
        <Sparkle className="size-5 fill-cassandra-mystic text-cassandra-mystic" aria-hidden="true" />
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-cassandra-gold/20 bg-cassandra-surface px-5 py-4 text-sm text-cassandra-muted italic">
        Consultando la bola de cristal…
      </div>
    </div>
  )
}
