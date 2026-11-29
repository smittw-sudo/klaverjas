import type { TrumpSuit } from '@/lib/supabase/types'
import { TRUMP_DISPLAY } from '@/lib/utils/trumpDisplay'

/**
 * Het kenmerk van de app: een klein ivoren kaartje met het troefsymbool.
 * Overal waar een handje of troef terugkomt.
 */
export function SuitPip({ suit, size = 'md' }: { suit: TrumpSuit; size?: 'sm' | 'md' | 'lg' }) {
  const d = TRUMP_DISPLAY[suit]
  const dims = {
    sm: 'w-4 h-5 text-[11px] rounded-[3px]',
    md: 'w-5 h-7 text-sm rounded-[4px]',
    lg: 'w-7 h-9 text-lg rounded-[5px]',
  }[size]
  return (
    <span
      role="img"
      aria-label={d.name}
      className={`inline-flex items-center justify-center shrink-0 leading-none bg-card border border-card-edge ${dims} ${d.red ? 'text-suit-red' : 'text-ink'}`}
    >
      {d.symbol}
    </span>
  )
}

/** Een volledig kaartvlak, voor de troefkeuze en de lege staat. Schaalt mee met zijn breedte. */
export function SuitCard({ suit, className = '' }: { suit: TrumpSuit; className?: string }) {
  const d = TRUMP_DISPLAY[suit]
  const ink = d.red ? 'text-suit-red' : 'text-ink'
  return (
    <span
      className={`relative block aspect-[5/7] w-full rounded-[8px] bg-card border border-card-edge shadow-[0_1px_2px_rgba(0,0,0,0.35),0_8px_20px_rgba(0,0,0,0.28)] [container-type:inline-size] ${ink} ${className}`}
    >
      <span className="absolute left-[9%] top-[6%] leading-none" style={{ fontSize: '20cqw' }}>{d.symbol}</span>
      <span className="absolute inset-0 flex items-center justify-center leading-none" style={{ fontSize: '50cqw' }}>{d.symbol}</span>
      <span className="absolute right-[9%] bottom-[6%] rotate-180 leading-none" style={{ fontSize: '20cqw' }}>{d.symbol}</span>
    </span>
  )
}
