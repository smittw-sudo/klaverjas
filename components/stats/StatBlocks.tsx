import { Link } from 'react-router-dom'
import type { IndividualStats, DuoStats } from '@/lib/db/stats'
import type { TrumpSuit } from '@/lib/supabase/types'
import { SuitPip } from '@/components/ui/SuitCard'
import { IconChevronRight } from '@/components/ui/icons'

/** Nat-percentage krijgt alleen kleur als het echt hoog is. */
export function natClass(pct: number) {
  return pct > 30 ? 'text-alert' : 'text-gray-100'
}

/** Filterrij: alle tijd of één sessie. */
export function SessionFilter({
  sessions, activeId, hrefFor,
}: { sessions: Array<{ id: string; name: string }>; activeId?: string; hrefFor: (id?: string) => string }) {
  return (
    <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1">
      <Link to={hrefFor()} aria-pressed={!activeId} className="seg shrink-0">Alle tijd</Link>
      {sessions.map(s => (
        <Link key={s.id} to={hrefFor(s.id)} aria-pressed={activeId === s.id} className="seg shrink-0">
          {s.name}
        </Link>
      ))}
    </div>
  )
}

/** Eén rij cijfers met een label eronder, gescheiden door haarlijnen. */
export function FigureStrip({ items, className = '' }: { items: Array<{ label: string; value: React.ReactNode; className?: string }>; className?: string }) {
  return (
    <div className={`grid divide-x divide-gray-800 ${className}`} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(it => (
        <div key={it.label} className="px-1 text-center">
          <p className={`text-[15px] font-medium tabular-nums ${it.className ?? 'text-gray-100'}`}>{it.value}</p>
          <p className="mt-0.5 text-xs text-gray-500 truncate">{it.label}</p>
        </div>
      ))}
    </div>
  )
}

export function GroupSummary({ group }: { group: { totalGames: number; totalHands: number; avgNatsPerGame: number; avgPitsPerGame: number } }) {
  return (
    <section className="panel py-4">
      <FigureStrip
        items={[
          { label: 'Potjes', value: group.totalGames },
          { label: 'Handjes', value: group.totalHands },
          { label: 'Nat/potje', value: group.avgNatsPerGame },
          { label: 'Pit/potje', value: group.avgPitsPerGame },
        ]}
      />
    </section>
  )
}

export function PlayerRankCard({ s, rank, href, showChevron = true }: { s: IndividualStats; rank: number; href: string; showChevron?: boolean }) {
  return (
    <Link to={href} className="block panel p-4 hover:bg-gray-800/50 transition-colors">
      <div className="flex items-center gap-3">
        <span className="w-4 text-right text-sm tabular-nums text-gray-500">{rank}</span>
        <span className="flex-1 min-w-0 truncate text-[15px] font-medium">{s.displayName}</span>
        <div className="text-right">
          <p className={`text-xl font-medium tabular-nums leading-none ${rank === 1 ? 'text-green-400' : 'text-gray-50'}`}>{s.totalPoints}</p>
          <p className="mt-1 text-xs text-gray-500 tabular-nums">{s.avgPointsPerGame} per potje</p>
        </div>
        {showChevron && <span className="text-gray-600"><IconChevronRight size={16} /></span>}
      </div>
      <FigureStrip
        className="mt-4 pt-3 border-t border-gray-800"
        items={[
          { label: 'Potjes', value: s.gamesCompleted },
          { label: 'Troef', value: s.troefMade },
          { label: 'Nat', value: `${s.natPct}%`, className: natClass(s.natPct) },
          { label: 'Pit/potje', value: s.avgPitsPerGame },
        ]}
      />
    </Link>
  )
}

export function DuoCard({
  duo, rank, nameSlot, unit = 'gem.',
}: { duo: DuoStats; rank?: number; nameSlot: React.ReactNode; unit?: string }) {
  return (
    <div className="panel p-4">
      <div className="flex items-center gap-3">
        {rank !== undefined && <span className="w-4 text-right text-sm tabular-nums text-gray-500">{rank}</span>}
        <span className="flex-1 min-w-0 truncate text-[15px] font-medium">{nameSlot}</span>
        <span className="text-[15px] font-medium tabular-nums">
          {duo.avgPoints} <span className="text-xs font-normal text-gray-500">{unit}</span>
        </span>
      </div>
      <FigureStrip
        className="mt-4 pt-3 border-t border-gray-800"
        items={[
          { label: 'Potjes', value: duo.gamesCompleted },
          { label: 'Spelend', value: duo.asSpelend },
          { label: 'Gewonnen', value: duo.winsAsSpelend },
          { label: 'Nat', value: `${duo.natPct}%`, className: natClass(duo.natPct) },
          { label: 'Pit', value: duo.pitsAsSpelend },
        ]}
      />
    </div>
  )
}

export function EmptyStats({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center text-center py-12">
      <div className="flex gap-1 mb-4" aria-hidden="true">
        {(['harten', 'schoppen', 'ruiten', 'klaveren'] as TrumpSuit[]).map(s => <SuitPip key={s} suit={s} />)}
      </div>
      <p className="font-medium text-gray-100">{text}</p>
      <p className="mt-1 text-sm text-gray-500">Statistieken verschijnen na het eerste volledige potje van 16 handjes</p>
    </div>
  )
}
