import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAllGames, getAllGamesBySession, type GameWithPlayers } from '@/lib/db/games'
import { getSession, getSessions } from '@/lib/db/sessions'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { IconChevronRight } from '@/components/ui/icons'
import { formatDate, statusLabel } from '@/lib/utils/trumpDisplay'
import type { Session } from '@/lib/supabase/types'

interface GamesByGroup {
  label: string
  sessionId: string | null
  games: GameWithPlayers[]
}

function GameCard({ game }: { game: GameWithPlayers }) {
  const teamALabel = game.teamA.join(' & ') || 'Wij'
  const teamBLabel = game.teamB.join(' & ') || 'Zij'
  const aWins = game.handCount > 0 && game.teamAScore > game.teamBScore
  const bWins = game.handCount > 0 && game.teamBScore > game.teamAScore

  const sides = [
    { label: teamALabel, score: game.teamAScore, wins: aWins },
    { label: teamBLabel, score: game.teamBScore, wins: bWins },
  ]

  return (
    <Link
      to={`/games/${game.id}`}
      className="block panel overflow-hidden hover:bg-gray-800/50 transition-colors"
    >
      <div className="flex items-center justify-between gap-3 px-4 h-10 border-b border-gray-800 text-[13px]">
        <span className="text-gray-400 truncate">
          {formatDate(game.played_at, true)}{game.name ? ` · ${game.name}` : ''}
        </span>
        <span className="shrink-0 text-gray-500 tabular-nums">
          {game.handCount}/16 · <span className={game.status === 'active' ? 'text-green-400' : ''}>{statusLabel(game.status)}</span>
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-gray-800">
        {sides.map((s, i) => (
          <div key={i} className="px-4 py-3 min-w-0">
            <p className={`text-2xl font-medium tabular-nums leading-none ${s.wins ? 'text-green-400' : 'text-gray-50'}`}>{s.score}</p>
            <p className="mt-2 text-[13px] text-gray-400 truncate">{s.label}</p>
          </div>
        ))}
      </div>
    </Link>
  )
}

// Session-specific history view, mounted at /sessions/:sessionId/history
export function SessionHistoryScreen() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession] = useState<Session | null>(null)
  const [games, setGames] = useState<GameWithPlayers[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getSession(sessionId!),
      getAllGames(sessionId!),
    ]).then(([s, g]) => {
      setSession(s)
      setGames(g)
      setLoading(false)
    })
  }, [sessionId])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  return (
    <div className="min-h-screen pb-24">
      <PageHeader
        title={session ? `Potjes · ${session.name}` : 'Potjes'}
        backHref={sessionId ? `/sessions/${sessionId}` : '/dashboard'}
      />
      <main className="px-4 py-6 max-w-lg mx-auto space-y-2">
        {games.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-500">Nog geen potjes in deze sessie</p>
        ) : (
          games.map(game => <GameCard key={game.id} game={game} />)
        )}
      </main>
      <BottomNav />
    </div>
  )
}

// Global history — all games grouped by session
export default function HistoryScreen() {
  const [groups, setGroups] = useState<GamesByGroup[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAllGamesBySession(), getSessions()]).then(([games, sessions]) => {
      const sessionMap = new Map(sessions.map(s => [s.id, s.name]))

      const groupMap = new Map<string, GamesByGroup>()

      for (const game of games) {
        const key = game.session_id ?? '__loose__'
        if (!groupMap.has(key)) {
          const label = game.session_id
            ? (sessionMap.get(game.session_id) ?? 'Sessie')
            : 'Losse potjes'
          groupMap.set(key, { label, sessionId: game.session_id, games: [] })
        }
        groupMap.get(key)!.games.push(game)
      }

      setGroups(Array.from(groupMap.values()))
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title="Geschiedenis" backHref="/dashboard" />
      <main className="px-4 py-6 max-w-lg mx-auto space-y-8">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center text-center py-16">
            <p className="font-medium text-gray-100">Nog geen potjes gespeeld</p>
            <p className="mt-1 text-sm text-gray-500">Gespeelde potjes komen hier, per sessie</p>
          </div>
        ) : (
          groups.map(group => (
            <section key={group.sessionId ?? '__loose__'}>
              <div className="flex items-center justify-between mb-2">
                <h2 className="label mb-0">{group.label}</h2>
                {group.sessionId && (
                  <Link
                    to={`/sessions/${group.sessionId}/history`}
                    className="-mr-2 h-8 px-2 flex items-center gap-1 text-[13px] text-gray-500 hover:text-gray-200 transition-colors"
                  >
                    Alles <IconChevronRight size={14} />
                  </Link>
                )}
              </div>
              <div className="space-y-2">
                {group.games.map(game => <GameCard key={game.id} game={game} />)}
              </div>
            </section>
          ))
        )}
      </main>
      <BottomNav />
    </div>
  )
}
