import { useEffect, useRef, useState } from 'react'
import type { Player } from '@/lib/supabase/types'

interface TableProps {
  players: Player[]
  assignments: Record<number, string> // seat -> playerId
  onAssign: (seat: number, playerId: string) => void
}

const SEATS = [
  { seat: 1, label: 'Noord', team: 'Wij', area: 'col-start-2 row-start-1' },
  { seat: 2, label: 'Oost',  team: 'Zij', area: 'col-start-3 row-start-2' },
  { seat: 3, label: 'Zuid',  team: 'Wij', area: 'col-start-2 row-start-3' },
  { seat: 4, label: 'West',  team: 'Zij', area: 'col-start-1 row-start-2' },
]

export default function Table({ players, assignments, onAssign }: TableProps) {
  const [activeSeat, setActiveSeat] = useState<number | null>(null)
  const pickerRef = useRef<HTMLDivElement>(null)

  // De spelerslijst opent onder de tafel; schuif hem in beeld, boven de vaste startknop
  useEffect(() => {
    if (activeSeat !== null) pickerRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeSeat])

  const assignedIds = new Set(Object.values(assignments).filter(Boolean))
  const unassignedPlayers = players.filter(p => !assignedIds.has(p.id))
  const filled = Object.values(assignments).filter(Boolean).length

  function handleSeatPress(seat: number) {
    if (activeSeat === seat) {
      setActiveSeat(null)
    } else {
      setActiveSeat(seat)
    }
  }

  function handlePlayerPick(playerId: string) {
    if (activeSeat == null) return
    onAssign(activeSeat, playerId)
    // Move to next empty seat automatically
    const nextEmpty = SEATS.find(s => s.seat !== activeSeat && !assignments[s.seat])
    setActiveSeat(nextEmpty?.seat ?? null)
  }

  function handleUnassign(seat: number) {
    onAssign(seat, '')
    setActiveSeat(seat)
  }

  return (
    <div className="space-y-4">
      {/* De tafel van bovenaf: partners zitten tegenover elkaar */}
      <div className="grid grid-cols-[1fr_1.1fr_1fr] grid-rows-[auto_112px_auto] gap-2">
        <div
          aria-hidden="true"
          className="col-start-2 row-start-2 rounded-[14px] border border-green-900 bg-[radial-gradient(ellipse_at_center,var(--color-green-800),var(--color-green-900))] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] flex flex-col items-center justify-center gap-1 text-[11px] text-green-200/70"
        >
          <span>Wij: noord en zuid</span>
          <span>Zij: oost en west</span>
        </div>

        {SEATS.map(({ seat, label, team, area }) => {
          const player = players.find(p => p.id === assignments[seat])
          const isActive = activeSeat === seat
          return (
            <button
              key={seat}
              type="button"
              aria-pressed={isActive}
              onClick={() => player ? handleUnassign(seat) : handleSeatPress(seat)}
              className={`${area} self-center flex flex-col items-center justify-center gap-1 min-h-[72px] px-2 rounded-[12px] border transition-colors ${
                isActive
                  ? 'bg-gray-800 border-green-600'
                  : player
                    ? 'bg-gray-900 border-gray-700'
                    : 'bg-gray-900 border-gray-800 border-dashed'
              }`}
            >
              <span className="text-xs text-gray-500">{label} · {team}</span>
              {player ? (
                <span className="text-[15px] font-medium leading-tight text-center text-gray-50 break-words">{player.display_name}</span>
              ) : (
                <span className={`text-sm ${isActive ? 'text-gray-200' : 'text-gray-500'}`}>{isActive ? 'Kies speler' : 'Leeg'}</span>
              )}
            </button>
          )
        })}
      </div>

      {activeSeat !== null && (
        <div ref={pickerRef} className="panel overflow-hidden scroll-mb-28">
          <p className="px-4 h-10 flex items-center text-[13px] text-gray-400 border-b border-gray-800">
            Speler voor {SEATS.find(s => s.seat === activeSeat)?.label.toLowerCase()}
          </p>
          {unassignedPlayers.length === 0 ? (
            <p className="px-4 py-4 text-sm text-gray-500">Alle spelers zitten al aan tafel</p>
          ) : (
            <div className="divide-y divide-gray-800">
              {unassignedPlayers.map(player => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => handlePlayerPick(player.id)}
                  className="w-full h-12 px-4 text-left text-base text-gray-50 hover:bg-gray-800 active:bg-gray-700 transition-colors"
                >
                  {player.display_name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSeat === null && filled > 0 && filled < 4 && (
        <p className="text-center text-[13px] text-gray-500">Tik op een lege stoel om iemand te plaatsen</p>
      )}
      {activeSeat === null && filled === 4 && (
        <p className="text-center text-[13px] text-gray-500">Iedereen zit. Tik op een naam om te wisselen</p>
      )}
    </div>
  )
}
