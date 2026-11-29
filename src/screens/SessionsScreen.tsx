import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSessions } from '@/lib/db/sessions'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { IconPlus, IconChevronRight } from '@/components/ui/icons'
import { formatDate } from '@/lib/utils/trumpDisplay'
import type { Session } from '@/lib/supabase/types'

export default function SessionsScreen() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSessions().then(data => { setSessions(data); setLoading(false) })
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Laden…</div>

  const active = sessions.filter(s => !s.end_date)
  const closed = sessions.filter(s => s.end_date)

  const row = (session: Session, isActive: boolean) => (
    <Link
      key={session.id}
      to={`/sessions/${session.id}`}
      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <p className={`text-[15px] font-medium truncate ${isActive ? '' : 'text-gray-300'}`}>{session.name}</p>
        <p className="mt-0.5 text-[13px] text-gray-500 truncate">
          {isActive
            ? `Sinds ${formatDate(session.start_date, true)}`
            : `${formatDate(session.start_date)} – ${formatDate(session.end_date!, true)}`}
          {isActive && session.description ? ` · ${session.description}` : ''}
        </p>
      </div>
      <span className="text-gray-600"><IconChevronRight size={16} /></span>
    </Link>
  )

  return (
    <div className="min-h-screen pb-24">
      <PageHeader
        title="Sessies"
        action={
          <Link to="/sessions/new" className="-mr-2 h-9 px-2 flex items-center gap-1 text-sm text-gray-300 hover:text-gray-50 transition-colors">
            <IconPlus size={16} /> Nieuw
          </Link>
        }
      />

      <main className="px-4 py-6 space-y-8 max-w-lg mx-auto">
        {active.length > 0 && (
          <section>
            <h2 className="label">Lopend</h2>
            <div className="panel overflow-hidden divide-y divide-gray-800">
              {active.map(s => row(s, true))}
            </div>
          </section>
        )}

        {closed.length > 0 && (
          <section>
            <h2 className="label">Afgelopen</h2>
            <div className="panel overflow-hidden divide-y divide-gray-800">
              {closed.map(s => row(s, false))}
            </div>
          </section>
        )}

        {sessions.length === 0 && (
          <div className="flex flex-col items-center text-center py-12">
            <p className="font-medium text-gray-100">Nog geen sessies</p>
            <p className="mt-1 text-sm text-gray-500">Een sessie bundelt de potjes van een weekend of een avond</p>
            <Link to="/sessions/new" className="btn-secondary mt-6">
              <IconPlus /> Sessie aanmaken
            </Link>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
