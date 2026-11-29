import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSession, closeSession } from '@/lib/db/sessions'
import { getGamesBySession } from '@/lib/db/games'
import { getIndividualStats } from '@/lib/db/stats'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { IconPlus, IconChevronRight } from '@/components/ui/icons'
import { formatDate, gameTitle, statusLabel } from '@/lib/utils/trumpDisplay'
import type { Session, Game } from '@/lib/supabase/types'

export default function SessionDetailScreen() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession] = useState<Session | null>(null)
  const [games, setGames] = useState<Game[]>([])
  const [stats, setStats] = useState<Array<{ playerId: string; displayName: string; totalPoints: number }>>([])
  const [loading, setLoading] = useState(true)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    async function load() {
      const [s, g, st] = await Promise.all([
        getSession(sessionId!),
        getGamesBySession(sessionId!),
        getIndividualStats(undefined, sessionId!),
      ])
      setSession(s)
      setGames(g)
      setStats(st)
      setLoading(false)
    }
    load()
  }, [sessionId])

  async function handleClose() {
    if (!confirm('Sessie afsluiten?')) return
    setClosing(true)
    await closeSession(sessionId!, new Date().toISOString().slice(0, 10))
    setSession(prev => prev ? { ...prev, end_date: new Date().toISOString().slice(0, 10) } : prev)
    setClosing(false)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>
  if (!session) return <div className="min-h-screen flex items-center justify-center text-gray-500">Sessie niet gevonden</div>

  const isActive = !session.end_date

  return (
    <div className="min-h-screen pb-24">
      <PageHeader
        title={session.name}
        backHref="/sessions"
        action={
          <div className="flex items-center -mr-2">
            <Link to={`/sessions/${sessionId}/history`} className="h-9 px-2 flex items-center text-sm text-gray-400 hover:text-gray-50 transition-colors">
              Potjes
            </Link>
            <Link to={`/sessions/${sessionId}/stats`} className="h-9 px-2 flex items-center text-sm text-gray-400 hover:text-gray-50 transition-colors">
              Stats
            </Link>
          </div>
        }
      />

      <main className="px-4 py-6 space-y-8 max-w-lg mx-auto">
        <div>
          <p className="text-[13px] text-gray-400">
            {formatDate(session.start_date, true)}
            {session.end_date ? ` – ${formatDate(session.end_date, true)}` : ', loopt nog'}
          </p>
          {session.description && <p className="mt-1 text-[15px] text-gray-200">{session.description}</p>}
        </div>

        {stats.length > 0 && (
          <section>
            <h2 className="label">Ranglijst</h2>
            <ol className="panel overflow-hidden divide-y divide-gray-800">
              {stats.map((s, i) => (
                <li key={s.playerId} className="flex items-center gap-3 px-4 h-12">
                  <span className="w-4 text-right text-sm tabular-nums text-gray-500">{i + 1}</span>
                  <span className="flex-1 truncate text-[15px]">{s.displayName}</span>
                  <span className={`tabular-nums font-medium ${i === 0 ? 'text-green-400' : 'text-gray-50'}`}>{s.totalPoints}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <Link to={`/games/new?session=${sessionId}`} className="btn-primary w-full">
          <IconPlus /> Nieuw potje in deze sessie
        </Link>

        {games.length > 0 && (
          <section>
            <h2 className="label">Potjes <span className="tabular-nums text-gray-600">{games.length}</span></h2>
            <div className="panel overflow-hidden divide-y divide-gray-800">
              {games.map(game => (
                <Link
                  key={game.id}
                  to={`/games/${game.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium truncate">{gameTitle(game)}</p>
                    <p className="mt-0.5 text-[13px] text-gray-500">{formatDate(game.played_at)}</p>
                  </div>
                  <span className={`text-[13px] ${game.status === 'active' ? 'text-green-400' : 'text-gray-500'}`}>
                    {statusLabel(game.status)}
                  </span>
                  <span className="text-gray-600"><IconChevronRight size={16} /></span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {isActive && (
          <button onClick={handleClose} disabled={closing} className="btn-secondary w-full text-gray-400">
            {closing ? 'Afsluiten…' : 'Sessie afsluiten'}
          </button>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
