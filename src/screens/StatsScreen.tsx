import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getIndividualStats, getDuoStats, getGroupStats } from '@/lib/db/stats'
import { getSessions } from '@/lib/db/sessions'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { SessionFilter, GroupSummary, PlayerRankCard, DuoCard, EmptyStats } from '@/components/stats/StatBlocks'
import type { Session } from '@/lib/supabase/types'
import type { IndividualStats, DuoStats } from '@/lib/db/stats'

export default function StatsScreen() {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? undefined
  const [stats, setStats] = useState<IndividualStats[]>([])
  const [duos, setDuos] = useState<DuoStats[]>([])
  const [groupStats, setGroupStats] = useState<any>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getIndividualStats(undefined, sessionId),
      getDuoStats(sessionId),
      getGroupStats(sessionId),
      getSessions(),
    ]).then(([st, ds, gs, ses]) => {
      setStats(st); setDuos(ds); setGroupStats(gs); setSessions(ses)
      setLoading(false)
    })
  }, [sessionId])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  const q = sessionId ? `?session=${sessionId}` : ''

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title="Statistieken" />

      <main className="px-4 py-6 space-y-8 max-w-lg mx-auto">
        <SessionFilter sessions={sessions} activeId={sessionId} hrefFor={id => id ? `/stats?session=${id}` : '/stats'} />

        {!groupStats && <EmptyStats text="Nog geen afgesloten potjes" />}

        {groupStats && (
          <>
            <GroupSummary group={groupStats} />

            <section>
              <h2 className="text-[15px] font-medium">Ranglijst</h2>
              <p className="mt-1 mb-3 text-[13px] text-gray-500">Alleen afgesloten potjes van 16 handjes</p>
              <div className="space-y-2">
                {stats.map((s, i) => (
                  <PlayerRankCard key={s.playerId} s={s} rank={i + 1} href={`/players/${s.playerId}${q}`} />
                ))}
              </div>
            </section>

            {duos.length > 0 && (
              <section>
                <h2 className="text-[15px] font-medium">Combinaties</h2>
                <p className="mt-1 mb-3 text-[13px] text-gray-500">Gemiddelde punten per handje samen, als spelend team</p>
                <div className="space-y-2">
                  {duos.map((duo, i) => (
                    <DuoCard
                      key={`${duo.playerAId}-${duo.playerBId}`}
                      duo={duo}
                      rank={i + 1}
                      nameSlot={
                        <>
                          <Link to={`/players/${duo.playerAId}${q}`} className="hover:text-green-400 transition-colors">{duo.playerAName}</Link>
                          <span className="text-gray-500"> & </span>
                          <Link to={`/players/${duo.playerBId}${q}`} className="hover:text-green-400 transition-colors">{duo.playerBName}</Link>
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
