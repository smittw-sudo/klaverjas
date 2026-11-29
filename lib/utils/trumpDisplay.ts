import type { TrumpSuit, GameVariant } from '@/lib/supabase/types'

export interface TrumpDisplay {
  symbol: string
  name: string
  /** Harten en ruiten zijn rood, schoppen en klaveren inkt: zoals op echte kaarten */
  red: boolean
  /** Tekstkleur van het symbool op de donkere ondergrond */
  textClass: string
}

export const TRUMP_DISPLAY: Record<TrumpSuit, TrumpDisplay> = {
  harten:   { symbol: '♥', name: 'Harten',   red: true,  textClass: 'text-alert' },
  schoppen: { symbol: '♠', name: 'Schoppen', red: false, textClass: 'text-gray-100' },
  klaveren: { symbol: '♣', name: 'Klaveren', red: false, textClass: 'text-gray-100' },
  ruiten:   { symbol: '♦', name: 'Ruiten',   red: true,  textClass: 'text-alert' },
}

export const VARIANT_LABELS: Record<GameVariant, string> = {
  amsterdams: 'Amsterdams',
  rotterdams: 'Rotterdams',
  kraken_amsterdams: 'Kraken, Amsterdams',
  kraken_rotterdams: 'Kraken, Rotterdams',
}

export const SEAT_LABELS: Record<number, string> = { 1: 'Noord', 2: 'Oost', 3: 'Zuid', 4: 'West' }

const STATUS_LABELS: Record<string, string> = { active: 'Actief', completed: 'Klaar', abandoned: 'Gestopt' }
export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? 'Gestopt'
}

export function formatDate(dateStr: string, withYear = false): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('nl-NL', withYear
    ? { day: 'numeric', month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'short' })
}

export function gameTitle(game: { name: string | null; played_at: string }): string {
  return game.name || `Potje van ${formatDate(game.played_at)}`
}

export const ROEM_VALUES = {
  stuk: 20,
  drie_op_rij: 20,
  vier_op_rij: 50,
  vijf_plus: 50,
  vier_boeren: 200,
  vier_tienen: 100,
  vier_azen: 100,
  pit: 100,
} as const

export const ROEM_LABELS = {
  stuk: 'Stuk',
  drie_op_rij: 'Drie op rij',
  vier_op_rij: 'Vier op rij',
  vijf_plus: '5+',
  vier_boeren: 'Vier boeren',
  vier_tienen: 'Vier tienen',
  vier_azen: 'Vier azen',
  pit: 'Pit',
} as const

export function getDealerSeat(handNumber: number): 1 | 2 | 3 | 4 {
  return (((handNumber - 1) % 4) + 1) as 1 | 2 | 3 | 4
}

export function getTrumpMakerSeat(dealerSeat: 1 | 2 | 3 | 4): 1 | 2 | 3 | 4 {
  return ((dealerSeat % 4) + 1) as 1 | 2 | 3 | 4
}

/** De deler zit vóór de troefmaker (de troefmaker zit links van de deler) */
export function getDealerForMaker(makerSeat: 1 | 2 | 3 | 4): 1 | 2 | 3 | 4 {
  return (((makerSeat + 2) % 4) + 1) as 1 | 2 | 3 | 4
}

export function isTeamA(seat: number): boolean {
  return seat === 1 || seat === 3
}
