'use client'

import { useEffect, useRef } from 'react'
import { useChat } from '@ai-sdk/react'
import type { UIMessage } from 'ai'
import { ChatMessage, ThinkingMessage } from './chat-message'
import { PromptInput } from './prompt-input'
import { SPELLS } from './sidebar'
import { SessionUsageBar } from './usage-panel'
import { cumulativeUsageById, type CassandraMessage } from '@/lib/usage'

interface ChatSessionProps {
  id: string
  initialMessages: UIMessage[]
  pendingPrompt: string | null
  onPromptConsumed: () => void
  onMessagesChange: (id: string, messages: UIMessage[]) => void
}

export function ChatSession({
  id,
  initialMessages,
  pendingPrompt,
  onPromptConsumed,
  onMessagesChange,
}: ChatSessionProps) {
  const { messages, sendMessage, status, stop, error, regenerate } = useChat<CassandraMessage>({
    id,
    messages: initialMessages as CassandraMessage[],
  })
  const usage = cumulativeUsageById(messages)
  const bottomRef = useRef<HTMLDivElement>(null)
  const isBusy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    onMessagesChange(id, messages)
  }, [id, messages, onMessagesChange])

  useEffect(() => {
    if (pendingPrompt && status === 'ready') {
      sendMessage({ text: pendingPrompt })
      onPromptConsumed()
    }
  }, [pendingPrompt, status, sendMessage, onPromptConsumed])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, status])

  const send = (text: string) => sendMessage({ text })
  const lastMessage = messages.at(-1)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mystic-scroll min-h-0 flex-1 overflow-y-auto px-4 md:px-8" aria-live="polite">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 pb-6">
          {messages.length === 0 && <EmptyState onPick={send} />}
          {messages.map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              cumulativeUsage={usage.byId.get(m.id)}
              showActions={m.role === 'assistant' && m.id === lastMessage?.id && status === 'ready'}
              onAction={send}
            />
          ))}
          {status === 'submitted' && <ThinkingMessage />}
          {error && (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-cassandra-crimson/60 bg-cassandra-crimson/15 px-4 py-3 text-sm text-cassandra-cream">
              <span>Los espíritus se han nublado. No pude completar la respuesta.</span>
              <button
                type="button"
                onClick={() => regenerate()}
                className="rounded-md border border-cassandra-gold/40 px-3 py-1 text-xs hover:text-cassandra-gold"
              >
                Reintentar
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
      <div className="px-4 pt-2 pb-4 md:px-8 md:pb-6">
        <div className="mx-auto max-w-3xl">
          {usage.byId.size > 0 && <SessionUsageBar total={usage.total} responses={usage.byId.size} />}
          <PromptInput isBusy={isBusy} onSubmit={send} onStop={stop} />
        </div>
      </div>
    </div>
  )
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center py-8 text-center">
      <p className="text-balance text-lg text-cassandra-cream">
        Bienvenido, buscador de código. Describe tu hechizo y lo conjuraré ante tus ojos.
      </p>
      <p className="mt-2 text-sm text-cassandra-muted">
        Pídeme componentes, APIs, depuración, refactorizaciones o explicaciones en cualquier lenguaje.
      </p>
      <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">
        {SPELLS.map((s) => (
          <button
            key={s.title}
            type="button"
            onClick={() => onPick(s.prompt)}
            className="rounded-xl border border-cassandra-gold/25 bg-cassandra-surface/70 p-4 text-left transition-colors hover:border-cassandra-gold/60"
          >
            <span className="block text-sm font-semibold text-cassandra-gold">{s.title}</span>
            <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-cassandra-muted">{s.prompt}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
