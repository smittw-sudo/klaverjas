import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import TrumpSelector from '@/components/game/TrumpSelector'
import PageHeader from '@/components/ui/PageHeader'
import { createClient } from '@/lib/supabase/client'
import { getDealerForMaker, getTrumpMakerSeat, SEAT_LABELS } from '@/lib/utils/trumpDisplay'
import type { TrumpSuit, KraakType, GameVariant } from '@/lib/supabase/types'

// Zelfde opstelling als de tafel bij een nieuw potje: noord boven, zuid onder
const MAKER_SEATS: Array<{ seat: 1 | 2 | 3 | 4; area: string }> = [
  { seat: 1, area: 'col-start-2 row-start-1' },
  { seat: 2, area: 'col-start-3 row-start-2' },
  { seat: 3, area: 'col-start-2 row-start-3' },
  { seat: 4, area: 'col-start-1 row-start-2' },
]

export default function TrumpScreen() {
  const { gameId, n } = useParams<{ gameId: string; n: string }>()
  const navigate = useNavigate()
  const handNumber = parseInt(n!)

  const [gamePlayers, setGamePlayers] = useState<Array<{ seat_position: number; player: { display_name: string } }>>([])
  const [gameVariant, setGameVariant] = useState<GameVariant>('amsterdams')
  const [selectedSuit, setSelectedSuit] = useState<TrumpSuit | null>(null)
  const [kraakType, setKraakType] = useState<KraakType>('geen')
  // Wie maakt: bij handje 1 kies je zelf, daarna schuift het door vanaf het vorige handje
  const [trumpMakerSeat, setTrumpMakerSeat] = useState<1 | 2 | 3 | 4 | null>(null)

  const dealerSeat = trumpMakerSeat ? getDealerForMaker(trumpMakerSeat) : null

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('game_players')
      .select('seat_position, player:players(display_name)')
      .eq('game_id', gameId!)
      .then(({ data }) => {
        if (data) setGamePlayers(data as unknown as typeof gamePlayers)
      })
    supabase
      .from('games')
      .select('variant')
      .eq('id', gameId!)
      .single()
      .then(({ data }) => {
        if (data) setGameVariant(data.variant as GameVariant)
      })
    supabase
      .from('hands')
      .select('hand_number, trump_maker_seat')
      .eq('game_id', gameId!)
      .order('hand_number', { ascending: false })
      .then(({ data }) => {
        const hands = (data ?? []) as Array<{ hand_number: number; trump_maker_seat: number }>
        const same = hands.find(h => h.hand_number === handNumber)
        const prev = hands.find(h => h.hand_number < handNumber)
        const seat = same
          ? same.trump_maker_seat
          : prev ? getTrumpMakerSeat(prev.trump_maker_seat as 1 | 2 | 3 | 4) : null
        setTrumpMakerSeat(prev => prev ?? (seat as 1 | 2 | 3 | 4 | null))
      })
  }, [gameId, handNumber])

  const nameOf = (seat: number) => gamePlayers.find(gp => gp.seat_position === seat)?.player?.display_name ?? SEAT_LABELS[seat]
  const isKraakVariant = gameVariant.startsWith('kraken')

  function handleContinue() {
    if (!selectedSuit || !trumpMakerSeat || !dealerSeat) return
    const params = new URLSearchParams({
      suit: selectedSuit,
      kraak: kraakType,
      dealer: String(dealerSeat),
      trumpMaker: String(trumpMakerSeat),
    })
    navigate(`/games/${gameId}/hand/${n}/roem?${params}`)
  }

  return (
    <div className="min-h-screen pb-32">
      <PageHeader title={`Handje ${handNumber} · troef`} backHref={`/games/${gameId}`} />

      <main className="px-4 py-6 max-w-lg mx-auto space-y-8">
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-medium">Wie maakt?</h2>
            <span className="text-[13px] text-gray-500 truncate ml-3">
              {dealerSeat ? <>Deler: {nameOf(dealerSeat)}</> : 'Tik op de speler die troef maakt'}
            </span>
          </div>
          <div className="grid grid-cols-3 grid-rows-3 gap-2">
            {MAKER_SEATS.map(({ seat, area }) => {
              const active = trumpMakerSeat === seat
              return (
                <button
                  key={seat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTrumpMakerSeat(seat)}
                  className={`${area} min-h-[52px] px-2 rounded-[12px] border text-[15px] leading-tight break-words transition-colors ${
                    active
                      ? 'bg-gray-800 border-green-600 text-green-400 font-medium'
                      : 'bg-gray-900 border-gray-800 text-gray-200'
                  }`}
                >
                  {nameOf(seat)}
                </button>
              )
            })}
          </div>
        </section>

        <TrumpSelector
          selectedSuit={selectedSuit}
          onSelect={setSelectedSuit}
          kraakType={kraakType}
          onKraakChange={setKraakType}
          showKraak={isKraakVariant}
        />
      </main>

      <div className="fixed bottom-0 left-0 right-0 px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-gray-950/95 backdrop-blur border-t border-gray-800">
        <button
          onClick={handleContinue}
          disabled={!selectedSuit || !trumpMakerSeat}
          className="btn-primary w-full max-w-lg mx-auto flex"
        >
          {!trumpMakerSeat ? 'Kies eerst wie maakt' : selectedSuit ? 'Verder naar roem' : 'Kies eerst troef'}
        </button>
      </div>
    </div>
  )
}
