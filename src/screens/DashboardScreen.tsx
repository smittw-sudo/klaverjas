import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createClient } from '@/lib/supabase/client'
import { getActiveSession } from '@/lib/db/sessions'
import { getActiveGame, getRecentGames } from '@/lib/db/games'
import { getIndividualStats } from '@/lib/db/stats'
import BottomNav from '@/components/ui/BottomNav'
import DeleteGameButton from '@/components/game/DeleteGameButton'
import { SuitPip, SuitCard } from '@/components/ui/SuitCard'
import { IconPlus, IconCalendar, IconHistory, IconChevronRight } from '@/components/ui/icons'
import { VARIANT_LABELS, formatDate, gameTitle, statusLabel } from '@/lib/utils/trumpDisplay'
import type { Session, Game, TrumpSuit } from '@/lib/supabase/types'

const FAN: TrumpSuit[] = ['harten', 'schoppen', 'ruiten', 'klaveren']

export default function DashboardScreen() {
  const navigate = useNavigate()
  const [activeSession, setActiveSession] = useState<Session | null>(null)
  const [activeGame, setActiveGame] = useState<Game | null>(null)
  const [recentGames, setRecentGames] = useState<Game[]>([])
  const [sessionStats, setSessionStats] = useState<Array<{ playerId: string; displayName: string; totalPoints: number }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [session, game, games] = await Promise.all([
        getActiveSession(),
        getActiveGame(),
        getRecentGames(5),
      ])
      setActiveSession(session)
      setActiveGame(game)
      setRecentGames(games)
      if (session) {
        const stats = await getIndividualStats(undefined, session.id)
        setSessionStats(stats)
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    navigate('/auth/login')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  const canContinue = Boolean(activeSession && activeGame)

  return (
    <div className="min-h-screen pb-24">
      <header className="flex items-center justify-between h-16 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <SuitPip suit="klaveren" />
          <h1 className="text-xl font-medium">Klaverjas</h1>
        </div>
        <button
          onClick={handleSignOut}
          className="h-11 -mr-3 px-3 text-sm text-gray-500 hover:text-gray-200 transition-colors"
        >
          Uitloggen
        </button>
      </header>

      <main className="px-4 max-w-lg mx-auto space-y-6">
        {activeSession && (
          <section className="panel p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] text-gray-400">Actieve sessie</p>
                <h2 className="mt-1 text-lg font-medium leading-tight truncate">{activeSession.name}</h2>
              </div>
              <Link
                to={`/sessions/${activeSession.id}`}
                className="-mr-2 flex items-center gap-1 h-8 px-2 text-sm text-gray-400 hover:text-gray-50 transition-colors shrink-0"
              >
                Details <IconChevronRight size={16} />
              </Link>
            </div>

            {sessionStats.length > 0 && (
              <ol className="mt-4 space-y-2">
                {sessionStats.slice(0, 4).map((s, i) => (
                  <li key={s.playerId} className="flex items-center gap-3 text-sm">
                    <span className="w-4 text-right tabular-nums text-gray-500">{i + 1}</span>
                    <span className="flex-1 truncate text-gray-100">{s.displayName}</span>
                    <span className={`tabular-nums font-medium ${i === 0 ? 'text-green-400' : 'text-gray-200'}`}>
                      {s.totalPoints}
                    </span>
                  </li>
                ))}
              </ol>
            )}

            {activeGame && (
              <Link to={`/games/${activeGame.id}`} className="btn-primary w-full mt-4">
                Doorgaan met potje
              </Link>
            )}
          </section>
        )}

        <section className="space-y-3">
          <Link to="/games/new" className={`${canContinue ? 'btn-secondary' : 'btn-primary'} w-full`}>
            <IconPlus /> Nieuw potje
          </Link>
          <div className="grid grid-cols-2 gap-3 text-[15px]">
            <Link to="/sessions/new" className="btn-secondary !text-[15px]">
              <IconCalendar /> Nieuwe sessie
            </Link>
            <Link to="/history" className="btn-secondary !text-[15px]">
              <IconHistory /> Geschiedenis
            </Link>
          </div>
        </section>

        {recentGames.length > 0 && (
          <section>
            <h3 className="label">Recente potjes</h3>
            <div className="panel overflow-hidden divide-y divide-gray-800">
              {recentGames.map(game => (
                <div key={game.id} className="flex items-center">
                  <Link
                    to={`/games/${game.id}`}
                    className="flex flex-1 min-w-0 items-center gap-3 pl-4 pr-1 py-3 hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-medium truncate">{gameTitle(game)}</p>
                      <p className="mt-0.5 text-[13px] text-gray-500 truncate">
                        {formatDate(game.played_at)} · {VARIANT_LABELS[game.variant] ?? game.variant}
                      </p>
                    </div>
                    <span className={`text-[13px] ${game.status === 'active' ? 'text-green-400' : 'text-gray-500'}`}>
                      {statusLabel(game.status)}
                    </span>
                    <span className="text-gray-600"><IconChevronRight size={16} /></span>
                  </Link>
                  <DeleteGameButton
                    gameId={game.id}
                    onDeleted={() => setRecentGames(prev => prev.filter(g => g.id !== game.id))}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {recentGames.length === 0 && !activeSession && (
          <div className="flex flex-col items-center text-center pt-10 pb-8">
            <div className="relative w-48 h-32 mb-8" aria-hidden="true">
              {FAN.map((suit, i) => (
                <div
                  key={suit}
                  className="absolute left-1/2 bottom-0 w-[68px] origin-bottom"
                  style={{ transform: `translateX(-50%) rotate(${(i - 1.5) * 13}deg)` }}
                >
                  <SuitCard suit={suit} />
                </div>
              ))}
            </div>
            <p className="font-medium text-gray-100">Nog geen potjes gespeeld</p>
            <p className="mt-1 text-sm text-gray-500">Start een potje, dan staat de stand hier</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
