'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { BookOpen, Code2, SendHorizontal, Square } from 'lucide-react'

interface PromptInputProps {
  isBusy: boolean
  onSubmit: (text: string) => void
  onStop: () => void
}

const SNIPPET_TEMPLATE = '\n```\n\n```'
const DOCS_TEMPLATE = 'Explícame con documentación y ejemplos: '

export function PromptInput({ isBusy, onSubmit, onStop }: PromptInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function submit() {
    const text = value.trim()
    if (!text || isBusy) return
    onSubmit(text)
    setValue('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      submit()
    }
  }

  function insert(template: string, prepend = false) {
    setValue((v) => (prepend ? template + v : v + template))
    textareaRef.current?.focus()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="rounded-xl border border-cassandra-gold/40 bg-cassandra-surface p-3 shadow-gold-glow transition-all focus-within:border-cassandra-mystic focus-within:shadow-mystic-glow"
    >
      <label htmlFor="prompt" className="sr-only">
        Escribe tu prompt para Madame Cassandra
      </label>
      <textarea
        id="prompt"
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={2}
        placeholder="Pregunta a Madame Cassandra… (ej. 'Arregla mi layout de Tailwind', 'Escribe una API en Node.js')"
        className="mystic-scroll max-h-48 w-full resize-none rounded-lg border border-cassandra-gold/15 bg-cassandra-void/50 px-3 py-2.5 text-[15px] text-cassandra-cream placeholder:text-cassandra-muted/80 focus:outline-none field-sizing-content"
      />
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => insert(SNIPPET_TEMPLATE)}
            className="rounded-md p-2 text-cassandra-muted transition-colors hover:bg-cassandra-void/60 hover:text-cassandra-gold"
            aria-label="Insertar bloque de código"
            title="Insertar bloque de código"
          >
            <Code2 className="size-4.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => insert(DOCS_TEMPLATE, true)}
            className="rounded-md p-2 text-cassandra-muted transition-colors hover:bg-cassandra-void/60 hover:text-cassandra-gold"
            aria-label="Pedir explicación con documentación"
            title="Pedir explicación con documentación"
          >
            <BookOpen className="size-4.5" aria-hidden="true" />
          </button>
          <span className="ml-2 hidden text-xs text-cassandra-muted/70 sm:inline">
            Enter para enviar · Shift + Enter para nueva línea
          </span>
        </div>
        {isBusy ? (
          <button
            type="button"
            onClick={onStop}
            className="rounded-lg border border-cassandra-gold/40 p-2 text-cassandra-cream transition-colors hover:text-cassandra-gold"
            aria-label="Detener respuesta"
          >
            <Square className="size-4 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="rounded-lg bg-cassandra-mystic p-2 text-cassandra-cream shadow-mystic-glow transition hover:brightness-110 disabled:opacity-40 disabled:shadow-none"
            aria-label="Enviar prompt"
          >
            <SendHorizontal className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  )
}
