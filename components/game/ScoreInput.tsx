import { useState } from 'react'
import type { TrumpSuit } from '@/lib/supabase/types'
import { ROEM_LABELS } from '@/lib/utils/trumpDisplay'
import { IconMinus, IconPlus } from '@/components/ui/icons'
import { calculateHandResult, isNatWarning } from '@/lib/game-logic/scoreCalculator'
import type { RoemEntry } from './RoemPanel'

interface Props {
  trumpSuit: TrumpSuit
  spelendLabel: string
  tegenLabel: string
  spelendRoem: number
  tegenRoem: number
  roemEntries: RoemEntry[]
  kraakMultiplier: 1 | 2 | 4 | 8
  kaartpunten: number
  onKaartpuntenChange: (v: number) => void
  nat: boolean
  onNatChange: (v: boolean) => void
  pit: boolean
  onPitChange: (v: boolean) => void
  verzaakt: boolean
  onVerzaaktChange: (v: boolean) => void
  verzaaktBySpeelTeam: boolean
  onVerzaaktBySpeelTeamChange: (v: boolean) => void
}

export default function ScoreInput({
  spelendLabel, tegenLabel,
  spelendRoem, tegenRoem, roemEntries, kraakMultiplier,
  kaartpunten, onKaartpuntenChange,
  nat, onNatChange,
  pit, onPitChange,
  verzaakt, onVerzaaktChange,
  verzaaktBySpeelTeam, onVerzaaktBySpeelTeamChange,
}: Props) {

  // PIT of NAT: kaartpunten invoer is niet relevant
  const scoreDisabled = pit || nat || verzaakt
  const effectiveKaartpunten = pit ? 162 : kaartpunten
  const tegenKaartpunten = 162 - effectiveKaartpunten

  const totalSpelendRoem = spelendRoem + (pit ? 100 : 0)
  const autoNat = !pit && !nat && !verzaakt && isNatWarning(kaartpunten, totalSpelendRoem, tegenRoem)

  const preview = calculateHandResult({
    spelendTeamKaartpunten: effectiveKaartpunten,
    spelendTeamRoem: spelendRoem,
    tegenTeamRoem: tegenRoem,
    kraakMultiplier,
    pit,
    forcedNat: nat,
    verzaakt,
    verzaaktBySpeelTeam,
  })

  // Wat je typt staat even los van de opgeslagen waarde, zodat je het veld leeg kunt maken
  const [draft, setDraft] = useState<string | null>(null)

  function handleTyped(raw: string) {
    const digits = raw.replace(/\D/g, '').slice(0, 3)
    if (digits === '') { setDraft(''); return }
    const value = Math.min(162, parseInt(digits, 10))
    setDraft(String(value))
    onKaartpuntenChange(value)
  }

  function adjust(delta: number) {
    const newVal = Math.max(0, Math.min(162, kaartpunten + delta))
    onKaartpuntenChange(newVal)
  }

  const flags = [
    {
      key: 'nat', label: 'Nat', on: nat, note: 'Score telt niet, roem wel',
      toggle: () => { onNatChange(!nat); if (!nat) { onPitChange(false); onVerzaaktChange(false) } },
    },
    {
      key: 'pit', label: 'Pit', on: pit, note: 'Alle acht slagen: 162 kaartpunten en 100 roem',
      toggle: () => { onPitChange(!pit); if (!pit) { onNatChange(false); onVerzaaktChange(false) } },
    },
    {
      key: 'verzaakt', label: 'Verzaakt', on: verzaakt, note: 'Alle punten en alle roem naar de andere partij',
      toggle: () => { onVerzaaktChange(!verzaakt); if (!verzaakt) { onNatChange(false); onPitChange(false) } },
    },
  ]
  const activeFlag = flags.find(f => f.on)

  return (
    <div className="space-y-8">
      {/* Kaartpunten */}
      <section>
        <span className="label">
          Kaartpunten {spelendLabel}
          {scoreDisabled && <span className="text-gray-600"> · telt niet bij {pit ? 'pit' : nat ? 'nat' : 'verzaken'}</span>}
        </span>

        <div className={`flex items-stretch gap-2 transition-opacity ${scoreDisabled ? 'opacity-40 pointer-events-none' : ''}`}>
          <button
            type="button"
            onClick={() => { setDraft(null); adjust(-1) }}
            aria-label="Eén punt minder"
            className="btn-secondary w-14 px-0 h-16"
          >
            <IconMinus size={20} />
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            enterKeyHint="done"
            autoComplete="off"
            aria-label={`Kaartpunten ${spelendLabel}`}
            value={pit ? '162' : draft ?? String(kaartpunten)}
            readOnly={scoreDisabled}
            tabIndex={scoreDisabled ? -1 : 0}
            onFocus={e => e.currentTarget.select()}
            onClick={e => e.currentTarget.select()}
            onChange={e => handleTyped(e.target.value)}
            onBlur={() => setDraft(null)}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
            className="panel flex-1 min-w-0 h-16 text-center text-4xl font-medium tabular-nums text-gray-50 outline-none focus:border-green-600 focus:ring-0 caret-green-400"
          />
          <button
            type="button"
            onClick={() => { setDraft(null); adjust(1) }}
            aria-label="Eén punt meer"
            className="btn-secondary w-14 px-0 h-16"
          >
            <IconPlus size={20} />
          </button>
        </div>

        {!scoreDisabled && (
          <>
            <div className="grid grid-cols-6 gap-2 mt-2">
              {[70, 82, 100, 120, 140, 162].map(v => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={kaartpunten === v}
                  onClick={() => { setDraft(null); onKaartpuntenChange(v) }}
                  className="seg min-h-9 px-0 text-[13px] tabular-nums"
                >
                  {v}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-gray-500">
              {tegenLabel} <span className="tabular-nums text-gray-300">{tegenKaartpunten}</span> kaartpunten · tik op het getal om te typen
            </p>
          </>
        )}

        {autoNat && (
          <p className="mt-3 text-[13px] text-alert">Spelend team haalt te weinig, dit wordt waarschijnlijk nat</p>
        )}
      </section>

      {/* Bijzonderheden */}
      <section>
        <span className="label">Bijzonderheden</span>
        <div className="grid grid-cols-3 gap-2">
          {flags.map(f => (
            <button key={f.key} type="button" aria-pressed={f.on} onClick={f.toggle} className="seg min-h-12">
              {f.label}
            </button>
          ))}
        </div>
        {activeFlag && <p className="mt-2 text-[13px] text-gray-400">{activeFlag.note}</p>}

        {verzaakt && (
          <div className="mt-4">
            <span className="label">Wie heeft verzaakt</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={verzaaktBySpeelTeam}
                onClick={() => onVerzaaktBySpeelTeamChange(true)}
                className="seg"
              >
                <span className="truncate">{spelendLabel}</span>
              </button>
              <button
                type="button"
                aria-pressed={!verzaaktBySpeelTeam}
                onClick={() => onVerzaaktBySpeelTeamChange(false)}
                className="seg"
              >
                <span className="truncate">{tegenLabel}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Roem uit de vorige stap */}
      {roemEntries.length > 0 && (
        <section className="panel overflow-hidden">
          <p className="px-4 h-10 flex items-center text-[13px] text-gray-400 border-b border-gray-800">
            Roem{verzaakt ? ', gaat bij verzaken naar de andere partij' : ''}
          </p>
          <ul className="px-4 py-2 space-y-1">
            {roemEntries.map((e, i) => (
              <li key={i} className="flex justify-between text-sm">
                <span className="truncate">
                  {ROEM_LABELS[e.type]}
                  <span className="text-gray-500"> · {e.team === 'spelend' ? spelendLabel : tegenLabel}</span>
                </span>
                <span className="tabular-nums text-gray-200">+{e.punten}</span>
              </li>
            ))}
          </ul>
          {!verzaakt && (
            <div className="flex justify-between px-4 h-10 items-center border-t border-gray-800 text-[13px] text-gray-400 tabular-nums">
              <span>Totaal</span>
              <span>{totalSpelendRoem} spelend · {tegenRoem} tegen</span>
            </div>
          )}
        </section>
      )}

      {/* Uitkomst */}
      <section className="panel overflow-hidden">
        <p className="px-4 h-10 flex items-center justify-between text-[13px] text-gray-400 border-b border-gray-800">
          <span>Eindpunten dit handje</span>
          {kraakMultiplier > 1 && <span className="text-brass tabular-nums">kraak ×{kraakMultiplier}</span>}
        </p>
        <div className="divide-y divide-gray-800">
          {[
            { label: spelendLabel, punten: preview.spelendTeamEindpunten, isNat: preview.nat },
            { label: tegenLabel, punten: preview.tegenTeamEindpunten, isNat: false },
          ].map(row => (
            <div key={row.label} className="flex items-center gap-3 px-4 h-12">
              <span className="flex-1 truncate text-[15px]">{row.label}</span>
              {row.isNat ? (
                <span className="text-alert">nat</span>
              ) : (
                <>
                  <span className="text-[13px] text-gray-500 tabular-nums">{Math.round(row.punten / 2)} p.p.</span>
                  <span className="w-12 text-right text-lg font-medium tabular-nums">{row.punten}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
