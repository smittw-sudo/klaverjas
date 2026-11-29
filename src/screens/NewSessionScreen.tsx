import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/ui/PageHeader'
import { createClient } from '@/lib/supabase/client'

export default function NewSessionScreen() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Niet ingelogd')
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          name: name.trim(),
          description: description.trim() || null,
          start_date: startDate,
          end_date: endDate || null,
          is_private: isPrivate,
          created_by: user.id,
        })
        .select()
        .single()
      if (error) throw error
      navigate(`/sessions/${data.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er is een fout opgetreden')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pb-12">
      <PageHeader title="Nieuwe sessie" backHref="/sessions" />

      <main className="px-4 py-6 max-w-lg mx-auto">
        {error && (
          <div className="panel px-4 py-3 mb-6 text-sm text-alert">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="sessie-naam" className="label">Naam</label>
            <input
              id="sessie-naam"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="field"
              placeholder="Ibiza, april 2026"
            />
          </div>

          <div>
            <label htmlFor="sessie-omschrijving" className="label">Omschrijving, optioneel</label>
            <input
              id="sessie-omschrijving"
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sessie-start" className="label">Van</label>
              <input
                id="sessie-start"
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                required
                className="field"
              />
            </div>
            <div>
              <label htmlFor="sessie-eind" className="label">Tot, optioneel</label>
              <input
                id="sessie-eind"
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="field"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 h-8 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={e => setIsPrivate(e.target.checked)}
              className="w-4 h-4 accent-green-600"
            />
            <span className="text-sm text-gray-300">Privésessie</span>
          </label>

          <button type="submit" disabled={loading || !name.trim()} className="btn-primary w-full">
            {loading ? 'Aanmaken…' : 'Sessie aanmaken'}
          </button>
        </form>
      </main>
    </div>
  )
}
