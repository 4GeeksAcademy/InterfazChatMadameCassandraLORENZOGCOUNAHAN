import { Moon, Sparkle } from 'lucide-react'

export function ChatHeader() {
  return (
    <header className="relative flex flex-col items-center px-4 pt-6 pb-4 text-center">
      <Moon className="mb-1 size-5 fill-cassandra-gold text-cassandra-gold" aria-hidden="true" />
      <div className="flex items-center gap-3 md:gap-5">
        <Sparkle className="hidden size-4 fill-cassandra-gold text-cassandra-gold sm:block" aria-hidden="true" />
        <span aria-hidden="true" className="hidden h-px w-10 bg-gradient-to-r from-transparent to-cassandra-gold sm:block md:w-16" />
        <h1 className="font-display text-2xl tracking-wide text-cassandra-gold drop-shadow-[0_0_12px_rgba(233,196,106,0.35)] md:text-4xl">
          Madame Cassandra
        </h1>
        <span aria-hidden="true" className="hidden h-px w-10 bg-gradient-to-l from-transparent to-cassandra-gold sm:block md:w-16" />
        <Sparkle className="hidden size-4 fill-cassandra-gold text-cassandra-gold sm:block" aria-hidden="true" />
      </div>
      <p className="mt-2 border-y border-cassandra-gold/40 px-4 py-0.5 text-[11px] font-semibold tracking-[0.2em] text-cassandra-gold/90 uppercase md:text-xs">
        Tu asistente mística de IA · Adivinación de código
      </p>
      <Sparkle className="mt-2 size-4 fill-cassandra-gold text-cassandra-gold" aria-hidden="true" />
    </header>
  )
}
