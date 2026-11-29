import { useEffect, useState } from 'react'
import PageHeader from '@/components/ui/PageHeader'
import BottomNav from '@/components/ui/BottomNav'
import { createClient } from '@/lib/supabase/client'
import type { Player } from '@/lib/supabase/types'

export default function PlayersScreen() {
  const [players, setPlayers] = useState<Player[]>([])
  const [newName, setNewName] = useState('')
  const [isGuest, setIsGuest] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { loadPlayers() }, [])

  async function loadPlayers() {
    const supabase = createClient()
    const { data, error } = await supabase.from('players').select('*').order('display_name')
    if (error) setError('Laden mislukt: ' + error.message)
    if (data) setPlayers(data)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase
      .from('players')
      .insert({ display_name: newName.trim(), is_guest: isGuest })
    if (error) {
      setError(error.message)
    } else {
      setNewName('')
      await loadPlayers()
    }
    setLoading(false)
  }

  const regular = players.filter(p => !p.is_guest)
  const guests = players.filter(p => p.is_guest)

  const list = (items: Player[], guest: boolean) => (
    <ul className="panel overflow-hidden divide-y divide-gray-800">
      {items.map(p => (
        <li key={p.id} className="flex items-center gap-3 px-4 h-14">
          <span className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-medium text-gray-300">
            {p.display_name[0]?.toUpperCase()}
          </span>
          <span className="flex-1 truncate text-[15px]">{p.display_name}</span>
          {guest && <span className="text-[13px] text-gray-500">gast</span>}
        </li>
      ))}
    </ul>
  )

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title="Spelers" />

      <main className="px-4 py-6 max-w-lg mx-auto space-y-8">
        <form onSubmit={handleAdd}>
          <label htmlFor="nieuwe-speler" className="label">Speler toevoegen</label>
          <div className="flex gap-2">
            <input
              id="nieuwe-speler"
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Naam"
              className="field flex-1"
            />
            <button type="submit" disabled={loading || !newName.trim()} className="btn-secondary">
              {loading ? '…' : 'Toevoegen'}
            </button>
          </div>
          <label className="mt-3 inline-flex items-center gap-2 h-8 cursor-pointer text-sm text-gray-400">
            <input
              type="checkbox"
              checked={isGuest}
              onChange={e => setIsGuest(e.target.checked)}
              className="w-4 h-4 accent-green-600"
            />
            Gastspeler
          </label>
          {error && <p className="mt-2 text-sm text-alert">{error}</p>}
        </form>

        {regular.length > 0 && (
          <section>
            <h2 className="label">Vaste spelers</h2>
            {list(regular, false)}
          </section>
        )}

        {guests.length > 0 && (
          <section>
            <h2 className="label">Gastspelers</h2>
            {list(guests, true)}
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
