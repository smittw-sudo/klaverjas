import type { TrumpSuit } from '@/lib/supabase/types'
import { TRUMP_DISPLAY } from '@/lib/utils/trumpDisplay'
import { SuitPip } from '@/components/ui/SuitCard'

/** Vaste kop boven roem en score: welke troef, wie maakt hem, eventuele kraak. */
export default function TrumpSummary({ suit, maker, kraak }: { suit: TrumpSuit; maker: string; kraak?: number }) {
  return (
    <div className="panel flex items-center gap-3 px-4 py-3">
      <SuitPip suit={suit} size="lg" />
      <div className="min-w-0">
        <p className="text-[15px] font-medium">{TRUMP_DISPLAY[suit].name} is troef</p>
        <p className="text-[13px] text-gray-400 truncate">
          {maker} maakt troef
          {kraak && kraak > 1 ? <span className="text-brass tabular-nums"> · kraak ×{kraak}</span> : null}
        </p>
      </div>
    </div>
  )
}
