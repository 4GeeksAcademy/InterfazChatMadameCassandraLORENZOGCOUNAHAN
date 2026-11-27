'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, FileCode2 } from 'lucide-react'
import { tokenize, type TokenKind } from '@/lib/highlight'

const TOKEN_CLASS: Record<TokenKind, string> = {
  keyword: 'text-syntax-keyword',
  string: 'text-syntax-string',
  comment: 'text-syntax-comment italic',
  function: 'text-syntax-function',
  number: 'text-syntax-keyword',
  plain: '',
}

const FILENAME_RE = /^\s*(?:\/\/|#|--|\/\*)\s*([\w./-]+\.[a-zA-Z]{1,6})\s*(?:\*\/)?\s*$/

export function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)

  const { filename, body } = useMemo(() => {
    const [first, ...rest] = code.split('\n')
    const match = first?.match(FILENAME_RE)
    if (match) return { filename: match[1], body: rest.join('\n') }
    return { filename: null, body: code }
  }, [code])

  const tokens = useMemo(() => tokenize(body, language), [body, language])

  async function handleCopy() {
    await navigator.clipboard.writeText(body)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-cassandra-gold/30 bg-cassandra-code">
      <div className="flex items-center justify-between gap-3 border-b border-cassandra-gold/15 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-cassandra-muted">
          <FileCode2 className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate font-mono text-cassandra-cream/90">
            {filename ?? (language || 'code')}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md border border-cassandra-gold/25 px-2 py-1 text-xs text-cassandra-muted transition-colors hover:border-cassandra-gold/60 hover:text-cassandra-gold"
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          {copied ? 'Copiado' : 'Copy Code'}
        </button>
      </div>
      <pre className="mystic-scroll overflow-x-auto p-4 text-[13px] leading-relaxed">
        <code className="font-mono text-cassandra-cream">
          {tokens.map((t, i) =>
            t.kind === 'plain' ? (
              t.value
            ) : (
              <span key={i} className={TOKEN_CLASS[t.kind]}>
                {t.value}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  )
}
