import { useState } from 'react'
import { deleteGame } from '@/lib/db/games'
import { IconTrash } from '@/components/ui/icons'

interface Props {
  gameId: string
  onDeleted?: () => void
}

export default function DeleteGameButton({ gameId, onDeleted }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm('Potje verwijderen? Dit kan niet ongedaan worden gemaakt.')) return
    setLoading(true)
    try {
      await deleteGame(gameId)
      onDeleted?.()
    } catch {
      alert('Verwijderen mislukt')
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      aria-label="Potje verwijderen"
      title="Verwijderen"
      className="w-11 h-11 shrink-0 flex items-center justify-center text-gray-600 hover:text-alert disabled:opacity-40 transition-colors"
    >
      <IconTrash />
    </button>
  )
}
