import type { Hand } from '@/lib/supabase/types'
import { SuitPip } from '@/components/ui/SuitCard'

interface Props {
  hand: Hand
  isTeamASpelend: boolean
  teamAKaart: number
  teamBKaart: number
  teamARoem: number
  teamBRoem: number
  cumTeamA: number
  cumTeamB: number
}

/** Kolommen gedeeld met de kop in Scoreboard: # · troef · kaartpunten · stand Wij · stand Zij */
export const HAND_GRID = 'grid grid-cols-[20px_1fr_76px_52px_52px] items-center gap-2'

export default function HandRow({
  hand,
  isTeamASpelend,
  teamAKaart,
  teamBKaart,
  teamARoem,
  teamBRoem,
  cumTeamA,
  cumTeamB,
}: Props) {
  const showRoem = (teamARoem > 0 || teamBRoem > 0) && !hand.verzaakt

  return (
    <div className="px-4 py-2">
      <div className={`${HAND_GRID} min-h-8`}>
        <span className="text-[13px] tabular-nums text-gray-500">{hand.hand_number}</span>

        <span className="flex items-center gap-2 min-w-0">
          <SuitPip suit={hand.trump_suit} size="sm" />
          <span className="flex items-center gap-1.5 text-xs text-gray-400 truncate">
            {hand.nat && <span className="text-alert">nat</span>}
            {hand.pit && <span className="text-brass">pit</span>}
            {hand.verzaakt && <span>verzaakt</span>}
            {hand.kraak_multiplier > 1 && <span className="text-brass tabular-nums">×{hand.kraak_multiplier}</span>}
          </span>
        </span>

        <span className="text-right text-sm tabular-nums">
          {hand.nat ? (
            <span className="text-gray-600">–</span>
          ) : (
            <>
              <span className={isTeamASpelend ? 'text-gray-50' : 'text-gray-500'}>{teamAKaart}</span>
              <span className="text-gray-600"> · </span>
              <span className={!isTeamASpelend ? 'text-gray-50' : 'text-gray-500'}>{teamBKaart}</span>
            </>
          )}
        </span>

        <span className="text-right text-sm tabular-nums text-gray-200">{cumTeamA}</span>
        <span className="text-right text-sm tabular-nums text-gray-200">{cumTeamB}</span>
      </div>

      {showRoem && (
        <div className={`${HAND_GRID} text-xs text-gray-500`}>
          <span />
          <span className="col-span-2 tabular-nums">
            roem{' '}
            {teamARoem > 0 && <span className="text-gray-300">+{teamARoem} wij</span>}
            {teamARoem > 0 && teamBRoem > 0 && <span> · </span>}
            {teamBRoem > 0 && <span className="text-gray-300">+{teamBRoem} zij</span>}
          </span>
        </div>
      )}
    </div>
  )
}
