'use client'

import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { CodeBlock } from './code-block'

const components: Components = {
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const match = /language-([\w+-]+)/.exec(className ?? '')
    const text = String(children ?? '')
    if (match || text.includes('\n')) {
      return <CodeBlock code={text.replace(/\n$/, '')} language={match?.[1] ?? ''} />
    }
    return (
      <code className="rounded bg-cassandra-code px-1.5 py-0.5 font-mono text-[0.85em] text-syntax-function">
        {children}
      </code>
    )
  },
  p: ({ children }) => <p className="my-2 leading-relaxed first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
  h1: ({ children }) => <h3 className="mt-4 mb-2 font-semibold text-cassandra-gold">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-4 mb-2 font-semibold text-cassandra-gold">{children}</h3>,
  h3: ({ children }) => <h4 className="mt-3 mb-1 font-semibold text-cassandra-gold">{children}</h4>,
  strong: ({ children }) => <strong className="font-semibold text-cassandra-cream">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-cassandra-mystic underline underline-offset-2">
      {children}
    </a>
  ),
}

export const Markdown = memo(function Markdown({ text }: { text: string }) {
  return <ReactMarkdown components={components}>{text}</ReactMarkdown>
})
