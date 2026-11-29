import { useState } from 'react'
import type { RoemType, TrumpSuit } from '@/lib/supabase/types'
import { ROEM_VALUES, ROEM_LABELS } from '@/lib/utils/trumpDisplay'
import { IconX } from '@/components/ui/icons'

export interface RoemEntry {
  type: RoemType
  team: 'spelend' | 'tegen'
  punten: number
}

interface Props {
  trumpSuit: TrumpSuit
  spelendLabel: string
  tegenLabel: string
  entries: RoemEntry[]
  onAdd: (entry: RoemEntry) => void
  onRemove: (index: number) => void
}

const ROEM_BUTTONS: RoemType[] = ['stuk', 'drie_op_rij', 'vier_op_rij', 'vijf_plus', 'vier_boeren', 'vier_tienen', 'vier_azen']

export default function RoemPanel({ spelendLabel, tegenLabel, entries, onAdd, onRemove }: Props) {
  const [selectedTeam, setSelectedTeam] = useState<'spelend' | 'tegen'>('spelend')

  const spelendTotal = entries.filter(e => e.team === 'spelend').reduce((s, e) => s + e.punten, 0)
  const tegenTotal = entries.filter(e => e.team === 'tegen').reduce((s, e) => s + e.punten, 0)

  const teams = [
    { key: 'spelend' as const, label: spelendLabel, sub: 'Spelend', total: spelendTotal },
    { key: 'tegen' as const, label: tegenLabel, sub: 'Tegen', total: tegenTotal },
  ]

  return (
    <div className="space-y-6">
      <div>
        <span className="label">Roem voor</span>
        <div className="grid grid-cols-2 gap-2">
          {teams.map(t => (
            <button
              key={t.key}
              type="button"
              aria-pressed={selectedTeam === t.key}
              onClick={() => setSelectedTeam(t.key)}
              className="seg flex-col !items-start gap-0.5 min-h-[56px] py-2 text-left"
            >
              <span className="text-xs text-gray-500">{t.sub}{t.total > 0 && <span className="tabular-nums"> · +{t.total}</span>}</span>
              <span className="truncate max-w-full">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="label">Melden</span>
        <div className="grid grid-cols-2 gap-2">
          {ROEM_BUTTONS.map(type => (
            <button
              key={type}
              type="button"
              onClick={() => onAdd({ type, team: selectedTeam, punten: ROEM_VALUES[type] })}
              className="seg justify-between min-h-[52px] px-4 text-gray-100 active:bg-gray-800"
            >
              <span>{ROEM_LABELS[type]}</span>
              <span className="tabular-nums text-gray-400">+{ROEM_VALUES[type]}</span>
            </button>
          ))}
        </div>
      </div>

      {entries.length > 0 && (
        <div className="panel overflow-hidden">
          <p className="px-4 h-10 flex items-center text-[13px] text-gray-400 border-b border-gray-800">Gemelde roem</p>
          <ul className="divide-y divide-gray-800">
            {entries.map((entry, i) => (
              <li key={i} className="flex items-center gap-3 pl-4 pr-1 h-11 text-sm">
                <span className="flex-1 min-w-0 truncate">
                  {ROEM_LABELS[entry.type]}
                  <span className="text-gray-500"> · {entry.team === 'spelend' ? spelendLabel : tegenLabel}</span>
                </span>
                <span className="tabular-nums text-gray-200">+{entry.punten}</span>
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  aria-label="Melding verwijderen"
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-alert transition-colors"
                >
                  <IconX size={16} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex justify-between px-4 h-10 items-center border-t border-gray-800 text-[13px] text-gray-400 tabular-nums">
            <span>Totaal</span>
            <span>{spelendTotal} spelend · {tegenTotal} tegen</span>
          </div>
        </div>
      )}
    </div>
  )
}
