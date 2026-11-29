import type { TrumpSuit, KraakType } from '@/lib/supabase/types'
import { TRUMP_DISPLAY } from '@/lib/utils/trumpDisplay'
import { SuitCard } from '@/components/ui/SuitCard'

interface TrumpSelectorProps {
  selectedSuit: TrumpSuit | null
  onSelect: (suit: TrumpSuit) => void
  kraakType?: KraakType
  onKraakChange?: (type: KraakType) => void
  showKraak?: boolean
}

const KRAAK_OPTIONS: Array<{ type: KraakType; label: string; factor: string }> = [
  { type: 'geen',       label: 'Geen',       factor: '' },
  { type: 'kraak',      label: 'Kraak',      factor: '×2' },
  { type: 'rekraak',    label: 'Rekraak',    factor: '×4' },
  { type: 'superkraak', label: 'Superkraak', factor: '×8' },
]

const SUITS: TrumpSuit[] = ['harten', 'schoppen', 'klaveren', 'ruiten']

export default function TrumpSelector({
  selectedSuit,
  onSelect,
  kraakType = 'geen',
  onKraakChange,
  showKraak = false,
}: TrumpSelectorProps) {
  return (
    <div className="space-y-6">
      {/* Vier kaarten op tafel; de gekozen kaart komt een stukje omhoog */}
      <div className="grid grid-cols-4 gap-3 pt-2">
        {SUITS.map(suit => {
          const selected = selectedSuit === suit
          const dimmed = selectedSuit !== null && !selected
          return (
            <button
              key={suit}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(suit)}
              className="group flex flex-col items-center gap-2"
            >
              <span
                className={`block w-full rounded-[10px] p-[3px] transition-[transform,opacity,box-shadow] duration-200 ease-out ${
                  selected ? '-translate-y-2 shadow-[0_0_0_2px_var(--color-green-400)]' : ''
                } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
              >
                <SuitCard suit={suit} />
              </span>
              <span className={`text-[13px] transition-colors ${selected ? 'text-gray-50' : 'text-gray-400'}`}>
                {TRUMP_DISPLAY[suit].name}
              </span>
            </button>
          )
        })}
      </div>

      {showKraak && onKraakChange && (
        <div>
          <span className="label">Kraak</span>
          <div className="grid grid-cols-2 gap-2">
            {KRAAK_OPTIONS.map(k => (
              <button
                key={k.type}
                type="button"
                aria-pressed={kraakType === k.type}
                onClick={() => onKraakChange(k.type)}
                className="seg gap-1"
              >
                {k.label}
                {k.factor && <span className="tabular-nums text-brass">{k.factor}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
