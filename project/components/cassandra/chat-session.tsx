'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatMessage, ThinkingMessage } from './chat-message'
import { PromptInput } from './prompt-input'
import { SPELLS } from './sidebar'
import { SessionUsageBar } from './usage-panel'
import { cumulativeUsageById, type CassandraMessage } from '@/lib/usage'

interface ChatSessionProps {
  id: string
  initialMessages: CassandraMessage[]
  pendingPrompt: string | null
  onPromptConsumed: () => void
  onMessagesChange: (id: string, messages: CassandraMessage[]) => void
}

function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

function getErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Solicitud inválida. Verifica el mensaje e inténtalo de nuevo.'
    case 401:
      return 'No estás autorizado. La llave de invocación no es válida.'
    case 429:
      return 'Has alcanzado el límite de tasa. Espera un momento y vuelve a intentar.'
    case 500:
    case 502:
    case 503:
      return 'Los servidores de los espíritus están caídos. Intenta más tarde.'
    default:
      return 'Error desconocido al conjurar la respuesta.'
  }
}

export function ChatSession({
  id,
  initialMessages,
  pendingPrompt,
  onPromptConsumed,
  onMessagesChange,
}: ChatSessionProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const [messages, setMessages] = useState<CassandraMessage[]>(initialMessages)
  const [hydrated, setHydrated] = useState(false)

  // Load from localStorage only on client after hydration
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`chat_messages_${id}`)
      if (stored) {
        const parsed: CassandraMessage[] = JSON.parse(stored)
        if (parsed.length > 0) {
          setMessages(parsed)
        }
      }
    } catch { /* ignore */ }
    setHydrated(true)
  }, [id])

  const usage = cumulativeUsageById(messages)

  // Notify parent of changes
  useEffect(() => {
    onMessagesChange(id, messages)
  }, [id, messages, onMessagesChange])

  // Save messages to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(`chat_messages_${id}`, JSON.stringify(messages))
    } catch { /* ignore */ }
  }, [id, messages])

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading])

  // Handle pending prompt from sidebar (only after hydration)
  useEffect(() => {
    if (pendingPrompt && !isLoading && hydrated) {
      sendMessage(pendingPrompt)
      onPromptConsumed()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt, hydrated])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return

    setError(null)

    const userMessage: CassandraMessage = {
      id: generateId(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setIsLoading(true)

    // Build API payload
    const apiMessages = updatedMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    const abortController = new AbortController()
    abortRef.current = abortController

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          messages: apiMessages,
        }),
        signal: abortController.signal,
      })

      if (!response.ok) {
        throw new Error(getErrorMessage(response.status))
      }

      const data = await response.json()

      const assistantMessage: CassandraMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.choices?.[0]?.message?.content ?? '',
        createdAt: Date.now(),
        model: data.model ?? 'qwen/qwen3.8-27b',
        usage: data.usage
          ? {
              promptTokens: data.usage.prompt_tokens ?? 0,
              completionTokens: data.usage.completion_tokens ?? 0,
              totalTokens: data.usage.total_tokens ?? 0,
              totalTime: data.usage.total_time ?? data.usage.totalTime ?? undefined,
            }
          : undefined,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setIsLoading(false)
      abortRef.current = null
    }
  }, [messages, isLoading])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const retry = useCallback(() => {
    if (error) {
      setError(null)
      // Re-send last user message
      const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
      if (lastUserMsg) {
        sendMessage(lastUserMsg.content)
      }
    }
  }, [error, messages, sendMessage])

  const lastMessage = messages.at(-1)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mystic-scroll min-h-0 flex-1 overflow-y-auto px-4 md:px-8" aria-live="polite">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 pb-6">
          {messages.length === 0 && <EmptyState onPick={sendMessage} />}
          {messages.map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              cumulativeUsage={usage.byId.get(m.id)}
              showActions={m.role === 'assistant' && m.id === lastMessage?.id && !isLoading && !error}
              onAction={sendMessage}
            />
          ))}
          {isLoading && <ThinkingMessage />}
          {error && (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-cassandra-crimson/60 bg-cassandra-crimson/15 px-4 py-3 text-sm text-cassandra-cream">
              <span>{error}</span>
              <button
                type="button"
                onClick={retry}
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
          <PromptInput isBusy={isLoading} onSubmit={sendMessage} onStop={stop} />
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
