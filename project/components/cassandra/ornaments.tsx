import { Moon, Sparkle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Corner = 'tl' | 'tr' | 'bl' | 'br'

const POSITION: Record<Corner, string> = {
  tl: 'top-4 left-4',
  tr: 'top-4 right-4 -scale-x-100',
  bl: 'bottom-4 left-4 -scale-y-100',
  br: 'bottom-4 right-4 -scale-100',
}

function CornerOrnament({ corner }: { corner: Corner }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute hidden size-40 text-cassandra-gold/60 lg:block', POSITION[corner])}
    >
      <svg viewBox="0 0 160 160" fill="none" className="size-full">
        <path d="M4 156 V20 Q4 4 20 4 H156" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 140 V28 Q14 14 28 14 H140" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
        <circle cx="4" cy="156" r="3" fill="currentColor" />
        <circle cx="156" cy="4" r="3" fill="currentColor" />
      </svg>
      <Sparkle className="absolute top-6 left-6 size-6 fill-current" />
      <Sparkle className="absolute top-12 left-14 size-3 fill-current" />
      <Sparkle className="absolute top-4 left-24 size-2.5 fill-current" />
      <Moon className="absolute top-20 left-5 size-4" />
    </div>
  )
}

export function Ornaments() {
  return (
    <>
      <CornerOrnament corner="tl" />
      <CornerOrnament corner="tr" />
      <CornerOrnament corner="bl" />
      <CornerOrnament corner="br" />
    </>
  )
}
