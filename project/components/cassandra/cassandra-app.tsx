'use client'

import { useCallback, useMemo, useState } from 'react'
import type { UIMessage } from 'ai'
import { ChatHeader } from './chat-header'
import { ChatSession } from './chat-session'
import { Ornaments } from './ornaments'
import { Sidebar } from './sidebar'

interface Session {
  id: string
  messages: UIMessage[]
}

function titleFor(messages: UIMessage[]) {
  const first = messages.find((m) => m.role === 'user')
  const part = first?.parts.find((p) => p.type === 'text')
  const text = part && 'text' in part ? part.text : ''
  return text.length > 34 ? `${text.slice(0, 34)}…` : text
}

export function CassandraApp() {
  const [sessions, setSessions] = useState<Session[]>([{ id: 'session-initial', messages: [] }])
  const [activeId, setActiveId] = useState('session-initial')
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null)

  const active = sessions.find((s) => s.id === activeId) ?? sessions[0]

  const summaries = useMemo(
    () =>
      sessions
        .filter((s) => s.messages.length > 0)
        .map((s) => ({ id: s.id, title: titleFor(s.messages) || 'Sesión sin título' })),
    [sessions],
  )

  const handleMessagesChange = useCallback((id: string, messages: UIMessage[]) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, messages } : s)))
  }, [])

  const handleNewSession = useCallback(() => {
    const id = crypto.randomUUID()
    setSessions((prev) => [{ id, messages: [] }, ...prev.filter((s) => s.messages.length > 0)])
    setActiveId(id)
  }, [])

  const clearPending = useCallback(() => setPendingPrompt(null), [])

  return (
    <div className="mystic-backdrop relative flex h-dvh gap-4 overflow-hidden bg-cassandra-void p-3 md:p-4">
      <Sidebar
        className="hidden md:flex"
        sessions={summaries}
        activeId={activeId}
        onNewSession={handleNewSession}
        onSelectSession={setActiveId}
        onCastSpell={setPendingPrompt}
      />
      <main className="relative flex min-w-0 flex-1 flex-col">
        <Ornaments />
        <ChatHeader />
        <ChatSession
          key={active.id}
          id={active.id}
          initialMessages={active.messages}
          pendingPrompt={pendingPrompt}
          onPromptConsumed={clearPending}
          onMessagesChange={handleMessagesChange}
        />
      </main>
    </div>
  )
}
