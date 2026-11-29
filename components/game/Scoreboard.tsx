import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createClient } from '@/lib/supabase/client'
import HandRow, { HAND_GRID } from './HandRow'
import { IconPlus } from '@/components/ui/icons'
import { SEAT_LABELS } from '@/lib/utils/trumpDisplay'
import type { Hand, Game } from '@/lib/supabase/types'

interface Player {
  id: string
  display_name: string
  seat_position: number
}

interface Props {
  game: Game
  initialHands: Hand[]
  players: Player[]
}

export default function Scoreboard({ game, initialHands, players }: Props) {
  const [hands, setHands] = useState<Hand[]>(initialHands)

  useEffect(() => {
    const supabase = createClient() as any
    // De lokale versie (SQLite op de iMac) heeft geen live-updates; dan alleen de geladen handjes tonen
    if (typeof supabase.channel !== 'function') return
    const channel = supabase
      .channel(`game-${game.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hands', filter: `game_id=eq.${game.id}` }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          setHands(prev => [...prev.filter(h => h.id !== (payload.new as Hand).id), payload.new as Hand].sort((a, b) => a.hand_number - b.hand_number))
        } else if (payload.eventType === 'UPDATE') {
          setHands(prev => prev.map(h => h.id === (payload.new as Hand).id ? payload.new as Hand : h))
        } else if (payload.eventType === 'DELETE') {
          setHands(prev => prev.filter(h => h.id !== (payload.old as Hand).id))
        }
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [game.id])

  const teamATotal = hands.reduce((s, h) => s + h.team_a_eindpunten, 0)
  const teamBTotal = hands.reduce((s, h) => s + h.team_b_eindpunten, 0)
  const teamA = players.filter(p => p.seat_position === 1 || p.seat_position === 3)
  const teamB = players.filter(p => p.seat_position === 2 || p.seat_position === 4)
  const teamANames = teamA.map(p => p.display_name).join(' & ')
  const teamBNames = teamB.map(p => p.display_name).join(' & ')
  const isTeamA = (seat: number) => seat === 1 || seat === 3

  const individualTotals = players.map(p => ({
    ...p,
    total: hands.reduce((s, h) => s + (isTeamA(p.seat_position) ? Math.round(h.team_a_eindpunten / 2) : Math.round(h.team_b_eindpunten / 2)), 0),
  })).sort((a, b) => b.total - a.total)

  const nextHandNumber = hands.length + 1
  const isComplete = game.status === 'completed' || hands.length >= 16

  // Bereken per hand de kaartpunten en roem per team
  const handData = hands.map(h => {
    const spelendIsTeamA = isTeamA(h.spelend_team_seat)
    const teamAKaart = spelendIsTeamA ? h.spelend_team_kaartpunten : (162 - h.spelend_team_kaartpunten)
    const teamBKaart = 162 - teamAKaart
    const teamARoem = spelendIsTeamA ? h.spelend_team_roem : h.tegen_team_roem
    const teamBRoem = spelendIsTeamA ? h.tegen_team_roem : h.spelend_team_roem
    return { hand: h, spelendIsTeamA, teamAKaart, teamBKaart, teamARoem, teamBRoem }
  })

  // Lopende cumulatieve totalen
  let cumA = 0, cumB = 0
  const handDataWithCum = handData.map(d => {
    cumA += d.hand.team_a_eindpunten
    cumB += d.hand.team_b_eindpunten
    return { ...d, cumTeamA: cumA, cumTeamB: cumB }
  })

  // Groepeer in blokken van 4
  const blocks: typeof handDataWithCum[] = []
  for (let i = 0; i < handDataWithCum.length; i += 4) {
    blocks.push(handDataWithCum.slice(i, i + 4))
  }

  const diff = Math.abs(teamATotal - teamBTotal)
  const aLeads = teamATotal > teamBTotal
  const bLeads = teamBTotal > teamATotal
  const standLine =
    hands.length === 0 ? 'Nog geen handjes' :
    diff === 0 ? 'Gelijke stand' :
    `${aLeads ? 'Wij' : 'Zij'} ${diff} voor`

  const teams = [
    { label: 'Wij', total: teamATotal, names: teamANames, leads: aLeads },
    { label: 'Zij', total: teamBTotal, names: teamBNames, leads: bLeads },
  ]

  return (
    <div className="px-4 pt-4 max-w-lg mx-auto space-y-6">
      {/* Totaalstand als scoreblok: twee kolommen, alleen de leider in lakengroen */}
      <section className="panel overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-gray-800">
          {teams.map(t => (
            <div key={t.label} className="p-4 min-w-0">
              <p className="text-[13px] text-gray-400">{t.label}</p>
              <p className={`mt-2 text-5xl font-medium leading-none tracking-tight tabular-nums ${t.leads ? 'text-green-400' : 'text-gray-50'}`}>
                {t.total}
              </p>
              <p className="mt-2 text-[13px] text-gray-500 truncate">{t.names}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-800 text-[13px] text-gray-400">
          <span>{standLine}</span>
          <span className="tabular-nums">{hands.length} van 16 handjes</span>
        </div>
      </section>

      {!isComplete && game.status === 'active' && (
        <Link to={`/games/${game.id}/hand/${nextHandNumber}/trump`} className="btn-primary w-full">
          <IconPlus /> Handje {nextHandNumber} invoeren
        </Link>
      )}

      {/* Handjes per blok van 4 */}
      {hands.length > 0 && (
        <section className="panel overflow-hidden">
          <div className={`${HAND_GRID} px-4 h-9 border-b border-gray-800 text-xs text-gray-500`}>
            <span>#</span>
            <span>Troef</span>
            <span className="text-right">Kaart</span>
            <span className="text-right">Wij</span>
            <span className="text-right">Zij</span>
          </div>

          {blocks.map((block, bi) => {
            const prevCumA = bi > 0 ? blocks[bi - 1][blocks[bi - 1].length - 1].cumTeamA : 0
            const prevCumB = bi > 0 ? blocks[bi - 1][blocks[bi - 1].length - 1].cumTeamB : 0
            const last = block[block.length - 1]
            const blockSumA = last.cumTeamA - prevCumA
            const blockSumB = last.cumTeamB - prevCumB

            return (
              <div key={bi} className={bi > 0 ? 'border-t border-gray-800' : ''}>
                <div className="py-1">
                  {block.map(d => (
                    <HandRow
                      key={d.hand.id}
                      hand={d.hand}
                      isTeamASpelend={d.spelendIsTeamA}
                      teamAKaart={d.teamAKaart}
                      teamBKaart={d.teamBKaart}
                      teamARoem={d.teamARoem}
                      teamBRoem={d.teamBRoem}
                      cumTeamA={d.cumTeamA}
                      cumTeamB={d.cumTeamB}
                    />
                  ))}
                </div>
                <div className={`${HAND_GRID} px-4 h-9 bg-gray-950/40 border-t border-gray-800 text-[13px]`}>
                  <span className="col-span-3 text-gray-500">
                    Handjes {bi * 4 + 1}–{bi * 4 + block.length}
                  </span>
                  <span className={`text-right tabular-nums ${blockSumA > blockSumB ? 'text-gray-50 font-medium' : 'text-gray-500'}`}>{blockSumA}</span>
                  <span className={`text-right tabular-nums ${blockSumB > blockSumA ? 'text-gray-50 font-medium' : 'text-gray-500'}`}>{blockSumB}</span>
                </div>
              </div>
            )
          })}
        </section>
      )}

      {hands.length === 0 && (
        <p className="text-center text-sm text-gray-500 py-4">Nog geen handjes gespeeld</p>
      )}

      {/* Per speler */}
      {hands.length > 0 && (
        <section>
          <h3 className="label">Per speler</h3>
          <ol className="panel overflow-hidden divide-y divide-gray-800">
            {individualTotals.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-4 h-12">
                <span className="w-4 text-right text-sm tabular-nums text-gray-500">{i + 1}</span>
                <span className="flex-1 truncate text-[15px]">{p.display_name}</span>
                <span className="text-[13px] text-gray-500">{SEAT_LABELS[p.seat_position]}</span>
                <span className="w-12 text-right tabular-nums font-medium">{p.total}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {isComplete && (
        <section className="panel p-4">
          <p className="font-medium">Potje afgelopen</p>
          <p className="mt-1 text-sm text-gray-400">
            {diff === 0
              ? `Gelijkspel op ${teamATotal} punten`
              : `${aLeads ? teamANames || 'Wij' : teamBNames || 'Zij'} winnen met ${diff} punten verschil`}
          </p>
        </section>
      )}
    </div>
  )
}
