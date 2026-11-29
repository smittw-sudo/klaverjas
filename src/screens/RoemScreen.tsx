import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import RoemPanel, { type RoemEntry } from '@/components/game/RoemPanel'
import PageHeader from '@/components/ui/PageHeader'
import { createClient } from '@/lib/supabase/client'
import { SEAT_LABELS } from '@/lib/utils/trumpDisplay'
import TrumpSummary from '@/components/game/TrumpSummary'
import type { TrumpSuit } from '@/lib/supabase/types'

export default function RoemScreen() {
  const { gameId, n } = useParams<{ gameId: string; n: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const handNumber = parseInt(n!)

  const trumpSuit = searchParams.get('suit') as TrumpSuit
  const kraakType = searchParams.get('kraak') ?? 'geen'
  const dealerSeat = searchParams.get('dealer') ?? '1'
  const trumpMakerSeat = searchParams.get('trumpMaker') ?? '2'

  const [gamePlayers, setGamePlayers] = useState<Array<{ seat_position: number; player: { display_name: string } }>>([])
  const [entries, setEntries] = useState<RoemEntry[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('game_players')
      .select('seat_position, player:players(display_name)')
      .eq('game_id', gameId!)
      .then(({ data }) => {
        if (data) setGamePlayers(data as unknown as typeof gamePlayers)
      })
  }, [gameId])

  if (!trumpSuit) return <div className="p-4 text-alert">Geen troef gekozen</div>

  const kraakMultiplier = ({ geen: 1, kraak: 2, rekraak: 4, superkraak: 8 } as Record<string, number>)[kraakType] ?? 1
  const trumpMakerSeatNum = parseInt(trumpMakerSeat)
  const isTeamA = (seat: number) => seat === 1 || seat === 3
  const spelendIsTeamA = isTeamA(trumpMakerSeatNum)

  const spelendPlayers = gamePlayers
    .filter(gp => isTeamA(gp.seat_position) === spelendIsTeamA)
    .map(gp => gp.player?.display_name).join(' & ')

  const tegenPlayers = gamePlayers
    .filter(gp => isTeamA(gp.seat_position) !== spelendIsTeamA)
    .map(gp => gp.player?.display_name).join(' & ')

  const trumpMakerPlayer = gamePlayers.find(gp => gp.seat_position === trumpMakerSeatNum)

  function handleContinue() {
    const spelendRoem = entries.filter(e => e.team === 'spelend').reduce((s, e) => s + e.punten, 0)
    const tegenRoem = entries.filter(e => e.team === 'tegen').reduce((s, e) => s + e.punten, 0)
    const encoded = encodeURIComponent(JSON.stringify(entries))
    const params = new URLSearchParams({
      suit: trumpSuit,
      kraak: kraakType,
      dealer: dealerSeat,
      trumpMaker: trumpMakerSeat,
      spelendRoem: String(spelendRoem),
      tegenRoem: String(tegenRoem),
      roemEntries: encoded,
    })
    navigate(`/games/${gameId}/hand/${n}/score?${params}`)
  }

  return (
    <div className="min-h-screen pb-32">
      <PageHeader
        title={`Handje ${handNumber} · roem`}
        backHref={`/games/${gameId}/hand/${n}/trump`}
      />

      <main className="px-4 py-6 max-w-lg mx-auto space-y-6">
        <TrumpSummary
          suit={trumpSuit}
          maker={trumpMakerPlayer?.player?.display_name ?? SEAT_LABELS[trumpMakerSeatNum]}
          kraak={kraakMultiplier}
        />

        <RoemPanel
          trumpSuit={trumpSuit}
          spelendLabel={spelendPlayers || 'Wij'}
          tegenLabel={tegenPlayers || 'Zij'}
          entries={entries}
          onAdd={e => setEntries(prev => [...prev, e])}
          onRemove={i => setEntries(prev => prev.filter((_, idx) => idx !== i))}
        />
      </main>

      <div className="fixed bottom-0 left-0 right-0 px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-gray-950/95 backdrop-blur border-t border-gray-800">
        <button onClick={handleContinue} className="btn-primary w-full max-w-lg mx-auto flex">
          {entries.length === 0 ? 'Geen roem, verder naar score' : 'Verder naar score'}
        </button>
      </div>
    </div>
  )
}
