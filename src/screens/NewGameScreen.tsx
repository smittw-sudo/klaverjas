import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/ui/PageHeader'
import Table from '@/components/game/Table'
import { IconPlus } from '@/components/ui/icons'
import { createClient } from '@/lib/supabase/client'
import type { Player, GameVariant } from '@/lib/supabase/types'

const VARIANTS: { value: GameVariant; label: string }[] = [
  { value: 'amsterdams',        label: 'Amsterdams' },
  { value: 'rotterdams',        label: 'Rotterdams' },
  { value: 'kraken_amsterdams', label: 'Kraken, Amsterdams' },
  { value: 'kraken_rotterdams', label: 'Kraken, Rotterdams' },
]

export default function NewGameScreen() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const presetSessionId = searchParams.get('session')

  const [players, setPlayers] = useState<Player[]>([])
  const [assignments, setAssignments] = useState<Record<number, string>>({})
  const [name, setName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [variant, setVariant] = useState<GameVariant>('amsterdams')
  const [sessionId, setSessionId] = useState(presetSessionId ?? '')
  const [sessions, setSessions] = useState<Array<{ id: string; name: string }>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [newPlayerName, setNewPlayerName] = useState('')
  const [addingPlayer, setAddingPlayer] = useState(false)
  const [showAddPlayer, setShowAddPlayer] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('players').select('*').order('display_name').then(({ data }) => {
      if (data) setPlayers(data)
    })
    supabase.from('sessions').select('id, name').is('end_date', null).order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setSessions(data)
    })
  }, [])

  async function handleAddPlayer() {
    if (!newPlayerName.trim()) return
    setAddingPlayer(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('players')
      .insert({ display_name: newPlayerName.trim(), is_guest: false })
      .select()
      .single()
    if (!error && data) {
      setPlayers(prev => [...prev, data].sort((a, b) => a.display_name.localeCompare(b.display_name)))
      setNewPlayerName('')
      setShowAddPlayer(false)
    }
    setAddingPlayer(false)
  }

  function handleAssign(seat: number, playerId: string) {
    setAssignments(prev => ({ ...prev, [seat]: playerId }))
  }

  const assignedCount = Object.values(assignments).filter(Boolean).length
  const allAssigned = assignedCount === 4 && new Set(Object.values(assignments)).size === 4

  async function handleSubmit() {
    if (!allAssigned) return
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Niet ingelogd')

      const { data: game, error: gameErr } = await supabase
        .from('games')
        .insert({
          created_by: user.id,
          session_id: sessionId || null,
          name: name.trim() || null,
          played_at: date,
          variant,
          status: 'active',
        })
        .select()
        .single()

      if (gameErr) throw gameErr

      const seatAssignments = Object.entries(assignments).map(([seat, playerId]) => ({
        game_id: game.id,
        player_id: playerId,
        seat_position: Number(seat) as 1 | 2 | 3 | 4,
      }))

      const { error: gpErr } = await supabase.from('game_players').insert(seatAssignments)
      if (gpErr) throw gpErr

      navigate(`/games/${game.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er is een fout opgetreden')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pb-32">
      <PageHeader title="Nieuw potje" backHref="/dashboard" />

      <main className="px-4 py-6 max-w-lg mx-auto space-y-8">
        {error && (
          <div className="panel px-4 py-3 text-sm text-alert">{error}</div>
        )}

        {/* Datum, variant, sessie, naam */}
        <section className="space-y-6">
          <div>
            <label htmlFor="datum" className="label">Datum</label>
            <input
              id="datum"
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="field"
            />
          </div>

          <div>
            <span className="label">Variant</span>
            <div className="grid grid-cols-2 gap-2">
              {VARIANTS.map(v => (
                <button
                  key={v.value}
                  type="button"
                  aria-pressed={variant === v.value}
                  onClick={() => setVariant(v.value)}
                  className="seg"
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {sessions.length > 0 && (
            <div>
              <span className="label">Sessie</span>
              <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1">
                <button
                  type="button"
                  aria-pressed={!sessionId}
                  onClick={() => setSessionId('')}
                  className="seg shrink-0"
                >
                  Geen
                </button>
                {sessions.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={sessionId === s.id}
                    onClick={() => setSessionId(s.id)}
                    className="seg shrink-0"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="naam" className="label">Naam, optioneel</label>
            <input
              id="naam"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="field"
              placeholder="Dag 3, ochtend"
            />
          </div>
        </section>

        {/* Spelers aan tafel */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <span className="label mb-0">Spelers aan tafel</span>
            <button
              type="button"
              onClick={() => setShowAddPlayer(v => !v)}
              className="-mr-2 h-9 px-2 flex items-center gap-1 text-sm text-gray-400 hover:text-gray-50 transition-colors"
            >
              {showAddPlayer ? 'Annuleren' : <><IconPlus size={16} /> Nieuwe speler</>}
            </button>
          </div>

          {showAddPlayer && (
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newPlayerName}
                onChange={e => setNewPlayerName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddPlayer()}
                placeholder="Naam"
                autoFocus
                className="field flex-1"
              />
              <button
                type="button"
                onClick={handleAddPlayer}
                disabled={addingPlayer || !newPlayerName.trim()}
                className="btn-secondary"
              >
                {addingPlayer ? '…' : 'Toevoegen'}
              </button>
            </div>
          )}

          <Table players={players} assignments={assignments} onAssign={handleAssign} />
        </section>

      </main>

      <div className="fixed bottom-0 left-0 right-0 px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-gray-950/95 backdrop-blur border-t border-gray-800">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !allAssigned}
          className="btn-primary w-full max-w-lg mx-auto flex"
        >
          {loading ? 'Aanmaken…' : allAssigned ? 'Potje starten' : `Nog ${4 - assignedCount} ${4 - assignedCount === 1 ? 'speler' : 'spelers'} plaatsen`}
        </button>
      </div>
    </div>
  )
}
