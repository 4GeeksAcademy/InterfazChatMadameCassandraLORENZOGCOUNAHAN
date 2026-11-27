'use client'

import Image from 'next/image'
import { MessageSquare, PlusCircle, ScrollText, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SessionSummary {
  id: string
  title: string
}

export const SPELLS = [
  {
    title: 'React Webhook Debug',
    prompt:
      'Ayúdame a depurar un endpoint de webhook en Next.js (App Router) que recibe eventos de Stripe y falla la verificación de firma.',
  },
  {
    title: 'Python API Integration',
    prompt:
      'Escribe un cliente en Python con httpx para consumir una API REST con reintentos exponenciales, timeouts y tipado con Pydantic.',
  },
  {
    title: 'CSS Grid Layout Magic',
    prompt:
      'Crea un layout responsive tipo dashboard con CSS Grid y Tailwind: sidebar, header, área principal y tarjetas que se reacomodan.',
  },
  {
    title: 'Node.js REST API',
    prompt:
      'Escribe una API REST en Node.js con TypeScript y validación con Zod para un CRUD de tareas, con manejo de errores centralizado.',
  },
]

interface SidebarProps {
  sessions: SessionSummary[]
  activeId: string
  onNewSession: () => void
  onSelectSession: (id: string) => void
  onCastSpell: (prompt: string) => void
  onClearSession?: () => void
  className?: string
}

export function Sidebar({
  sessions,
  activeId,
  onNewSession,
  onSelectSession,
  onCastSpell,
  onClearSession,
  className,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-2xl border border-cassandra-gold/25 bg-cassandra-surface/90 p-5 shadow-gold-glow',
        className,
      )}
    >
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className="rounded-full bg-gradient-to-b from-cassandra-gold via-cassandra-gold/60 to-cassandra-gold/20 p-1 shadow-[0_0_30px_rgba(233,196,106,0.25)]">
            <Image
              src="/images/cassandra.jpg"
              alt="Madame Cassandra, adivina sosteniendo una bola de cristal"
              width={160}
              height={160}
              priority
              className="size-40 rounded-full object-cover object-[50%_25%]"
            />
          </div>
          <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-cassandra-gold/40 bg-cassandra-mystic px-3 py-0.5 text-[11px] font-semibold tracking-wider text-cassandra-cream uppercase shadow-mystic-glow">
            <span className="size-2 rounded-full bg-emerald-300" aria-hidden="true" />
            Online
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewSession}
        className="mt-8 flex items-center justify-center gap-2 rounded-lg border border-cassandra-gold/30 bg-cassandra-void/60 px-4 py-2 text-sm font-medium text-cassandra-cream transition-colors hover:border-cassandra-gold/60 hover:text-cassandra-gold"
      >
        <PlusCircle className="size-4" aria-hidden="true" />
        Nueva sesión
      </button>

      <div className="my-5 h-px bg-cassandra-gold/20" />

      <nav aria-label="Hechizos y sesiones" className="mystic-scroll -mr-2 flex-1 overflow-y-auto pr-2">
        <h2 className="font-display text-sm text-cassandra-gold">Saved Spells & Scripts</h2>
        <ul className="mt-3 space-y-1">
          {SPELLS.map((spell) => (
            <li key={spell.title}>
              <button
                type="button"
                onClick={() => onCastSpell(spell.prompt)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-cassandra-cream/85 transition-colors hover:bg-cassandra-void/60 hover:text-cassandra-gold"
              >
                <ScrollText className="size-3.5 shrink-0 text-cassandra-muted" aria-hidden="true" />
                <span className="truncate">{spell.title}</span>
              </button>
            </li>
          ))}
        </ul>

        {sessions.length > 0 && (
          <>
            <h2 className="mt-6 text-xs font-semibold tracking-wider text-cassandra-muted uppercase">
              Sesiones
            </h2>
            <ul className="mt-2 space-y-1">
              {sessions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSession(s.id)}
                    aria-current={s.id === activeId ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                      s.id === activeId
                        ? 'bg-cassandra-mystic/20 text-cassandra-cream'
                        : 'text-cassandra-cream/75 hover:bg-cassandra-void/60 hover:text-cassandra-cream',
                    )}
                  >
                    <MessageSquare className="size-3.5 shrink-0 text-cassandra-muted" aria-hidden="true" />
                    <span className="truncate">{s.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {onClearSession && (
        <button
          type="button"
          onClick={onClearSession}
          className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-cassandra-crimson/40 bg-cassandra-crimson/10 px-4 py-2 text-sm font-medium text-cassandra-cream transition-colors hover:border-cassandra-crimson/70 hover:bg-cassandra-crimson/20"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Borrar conversación
        </button>
      )}
    </aside>
  )
}
