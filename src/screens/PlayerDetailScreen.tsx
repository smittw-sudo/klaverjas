import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { SessionFilter, FigureStrip, DuoCard, EmptyStats, natClass } from '@/components/stats/StatBlocks'
import { SuitPip } from '@/components/ui/SuitCard'
import { TRUMP_DISPLAY } from '@/lib/utils/trumpDisplay'
import { getIndividualStats, getDuoStats } from '@/lib/db/stats'
import { getSessions } from '@/lib/db/sessions'
import type { IndividualStats, DuoStats } from '@/lib/db/stats'
import type { Session, TrumpSuit } from '@/lib/supabase/types'

export default function PlayerDetailScreen() {
  const { playerId } = useParams<{ playerId: string }>()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? undefined

  const [stats, setStats] = useState<IndividualStats | null>(null)
  const [duos, setDuos] = useState<DuoStats[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getIndividualStats(playerId, sessionId),
      getDuoStats(sessionId),
      getSessions(),
    ]).then(([all, allDuos, ses]) => {
      setStats(all[0] ?? null)
      setDuos(allDuos.filter(d => d.playerAId === playerId || d.playerBId === playerId).sort((a, b) => b.avgPoints - a.avgPoints))
      setSessions(ses)
      setLoading(false)
    })
  }, [playerId, sessionId])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  const backHref = sessionId ? `/sessions/${sessionId}/stats` : '/stats'
  const q = sessionId ? `?session=${sessionId}` : ''

  if (!stats) return (
    <div className="min-h-screen pb-24">
      <PageHeader title="Speler" backHref={backHref} />
      <main className="px-4 max-w-lg mx-auto pt-8">
        <EmptyStats text="Nog geen afgesloten potjes" />
      </main>
      <BottomNav />
    </div>
  )

  const favorite = stats.favoriteTrump && stats.favoriteTrump in TRUMP_DISPLAY
    ? stats.favoriteTrump as TrumpSuit
    : null

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title={stats.displayName} backHref={backHref} />

      <main className="px-4 py-6 max-w-lg mx-auto space-y-8">
        {sessions.length > 0 && (
          <SessionFilter
            sessions={sessions}
            activeId={sessionId}
            hrefFor={id => id ? `/players/${playerId}?session=${id}` : `/players/${playerId}`}
          />
        )}

        {/* Hoofdcijfer en troef */}
        <section className="panel overflow-hidden">
          <div className="p-4">
            <p className="text-[13px] text-gray-400">Totaal punten</p>
            <p className="mt-2 text-5xl font-medium leading-none tracking-tight tabular-nums">{stats.totalPoints}</p>
            <p className="mt-2 text-[13px] text-gray-500 tabular-nums">
              {stats.gamesCompleted} afgesloten {stats.gamesCompleted === 1 ? 'potje' : 'potjes'} · gem. {stats.avgPointsPerGame} per potje
            </p>
          </div>
          <FigureStrip
            className="py-4 border-t border-gray-800"
            items={[
              { label: 'Troef gemaakt', value: stats.troefMade },
              { label: 'Gewonnen', value: stats.troefMade - stats.troefNat },
              { label: 'Nat', value: `${stats.troefNat} · ${stats.natPct}%`, className: natClass(stats.natPct) },
            ]}
          />
          <FigureStrip
            className="py-4 border-t border-gray-800"
            items={[
              { label: 'Pits', value: stats.pitsTotal },
              { label: 'Pit per potje', value: stats.avgPitsPerGame },
              { label: 'Nat per potje', value: stats.avgNatsPerGame },
            ]}
          />
          {favorite && (
            <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-800">
              <SuitPip suit={favorite} />
              <span className="flex-1 text-[15px]">{TRUMP_DISPLAY[favorite].name}</span>
              <span className="text-[13px] text-gray-500">Favoriete troef</span>
            </div>
          )}
        </section>

        {duos.length > 0 && (
          <section>
            <h2 className="mb-3 text-[15px] font-medium">Als koppel</h2>
            <div className="space-y-2">
              {duos.map(duo => {
                const partnerName = duo.playerAId === playerId ? duo.playerBName : duo.playerAName
                const partnerId = duo.playerAId === playerId ? duo.playerBId : duo.playerAId
                return (
                  <DuoCard
                    key={`${duo.playerAId}-${duo.playerBId}`}
                    duo={duo}
                    unit="per handje"
                    nameSlot={
                      <>
                        <span className="text-gray-500">Met </span>
                        <Link to={`/players/${partnerId}${q}`} className="hover:text-green-400 transition-colors">{partnerName}</Link>
                      </>
                    }
                  />
                )
              })}
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
