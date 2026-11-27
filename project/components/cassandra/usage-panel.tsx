import { Coins } from 'lucide-react'
import { formatTokens, type TokenUsage } from '@/lib/usage'

interface UsageCardProps {
  usage: TokenUsage
  cumulative?: TokenUsage
  model?: string
}

export function UsageCard({ usage, cumulative, model }: UsageCardProps) {
  return (
    <section
      aria-label="Consumo de tokens de esta respuesta"
      className="mt-4 rounded-lg border border-cassandra-gold/20 bg-black/25 px-4 py-3 font-mono text-xs"
    >
      <header className="mb-2 flex items-center justify-between gap-2 text-cassandra-gold">
        <span className="flex items-center gap-1.5 font-semibold">
          <Coins className="size-3.5" aria-hidden="true" />
          usage
        </span>
        {model && <span className="truncate text-cassandra-muted">{model}</span>}
      </header>
      <dl className="grid grid-cols-3 gap-3">
        <Stat label="prompt_tokens" value={usage.promptTokens} />
        <Stat label="completion_tokens" value={usage.completionTokens} />
        <Stat label="total_tokens" value={usage.totalTokens} highlight />
      </dl>
      {usage.totalTime != null && (
        <p className="mt-2 text-[10px] uppercase tracking-wide text-cassandra-muted">
          tiempo de conjuro: {usage.totalTime.toFixed(2)}s
        </p>
      )}
      {cumulative && (
        <p className="mt-3 border-t border-cassandra-gold/15 pt-2 text-cassandra-muted">
          {'Acumulado de la sesión: '}
          <span className="text-cassandra-cream">{formatTokens(cumulative.promptTokens)}</span>
          {' prompt · '}
          <span className="text-cassandra-cream">{formatTokens(cumulative.completionTokens)}</span>
          {' completado · '}
          <span className="font-semibold text-cassandra-mystic">{formatTokens(cumulative.totalTokens)}</span>
          {' total'}
        </p>
      )}
    </section>
  )
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[10px] uppercase tracking-wide text-cassandra-muted">{label}</dt>
      <dd className={`text-sm font-semibold ${highlight ? 'text-cassandra-mystic' : 'text-cassandra-cream'}`}>
        {formatTokens(value)}
      </dd>
    </div>
  )
}

export function SessionUsageBar({ total, responses }: { total: TokenUsage; responses: number }) {
  return (
    <div
      role="status"
      aria-label="Consumo total de tokens de la sesión"
      className="mb-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-full border border-cassandra-gold/20 bg-cassandra-surface/70 px-4 py-1.5 font-mono text-[11px] text-cassandra-muted"
    >
      <span className="flex items-center gap-1.5 text-cassandra-gold">
        <Coins className="size-3.5" aria-hidden="true" />
        Sesión
      </span>
      <span>
        prompt <span className="text-cassandra-cream">{formatTokens(total.promptTokens)}</span>
      </span>
      <span>
        completado <span className="text-cassandra-cream">{formatTokens(total.completionTokens)}</span>
      </span>
      <span>
        total <span className="font-semibold text-cassandra-mystic">{formatTokens(total.totalTokens)}</span>
      </span>
      <span>
        {responses} {responses === 1 ? 'respuesta' : 'respuestas'}
      </span>
    </div>
  )
}
