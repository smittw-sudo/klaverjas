import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSession } from '@/lib/db/sessions'
import { getIndividualStats, getDuoStats, getGroupStats } from '@/lib/db/stats'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { GroupSummary, PlayerRankCard, DuoCard, EmptyStats } from '@/components/stats/StatBlocks'
import type { Session } from '@/lib/supabase/types'
import type { IndividualStats, DuoStats } from '@/lib/db/stats'

export default function SessionStatsScreen() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession] = useState<Session | null>(null)
  const [stats, setStats] = useState<IndividualStats[]>([])
  const [duos, setDuos] = useState<DuoStats[]>([])
  const [groupStats, setGroupStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getSession(sessionId!),
      getIndividualStats(undefined, sessionId!),
      getDuoStats(sessionId!),
      getGroupStats(sessionId!),
    ]).then(([s, st, ds, gs]) => {
      setSession(s); setStats(st); setDuos(ds); setGroupStats(gs)
      setLoading(false)
    })
  }, [sessionId])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>
  if (!session) return <div className="min-h-screen flex items-center justify-center text-gray-500">Sessie niet gevonden</div>

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title={`Statistieken · ${session.name}`} backHref={`/sessions/${sessionId}`} />

      <main className="px-4 py-6 space-y-8 max-w-lg mx-auto">
        {!groupStats && <EmptyStats text="Nog geen afgesloten potjes in deze sessie" />}

        {groupStats && (
          <>
            <GroupSummary group={groupStats} />

            <section>
              <h2 className="mb-3 text-[15px] font-medium">Ranglijst</h2>
              <div className="space-y-2">
                {stats.map((s, i) => (
                  <PlayerRankCard key={s.playerId} s={s} rank={i + 1} href={`/players/${s.playerId}?session=${sessionId}`} />
                ))}
              </div>
            </section>

            {duos.length > 0 && (
              <section>
                <h2 className="mb-3 text-[15px] font-medium">Combinaties</h2>
                <div className="space-y-2">
                  {duos.map((duo, i) => (
                    <DuoCard
                      key={`${duo.playerAId}-${duo.playerBId}`}
                      duo={duo}
                      rank={i + 1}
                      nameSlot={
                        <>
                          <Link to={`/players/${duo.playerAId}?session=${sessionId}`} className="hover:text-green-400 transition-colors">{duo.playerAName}</Link>
                          <span className="text-gray-500"> & </span>
                          <Link to={`/players/${duo.playerBId}?session=${sessionId}`} className="hover:text-green-400 transition-colors">{duo.playerBName}</Link>
                        </>
                      }
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
