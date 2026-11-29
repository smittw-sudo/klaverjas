import type { ReactNode } from 'react'

// Eén lijnset: 24-grid, stroke 1.5, kleur volgt de tekst.
function Icon({ size = 18, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

type P = { size?: number }

export const IconHome = ({ size }: P) => (
  <Icon size={size}><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10z" /></Icon>
)
export const IconCards = ({ size }: P) => (
  <Icon size={size}>
    <rect x="3" y="6" width="12" height="16" rx="2" />
    <path d="M7 6V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4" />
  </Icon>
)
export const IconCalendar = ({ size }: P) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </Icon>
)
export const IconChart = ({ size }: P) => (
  <Icon size={size}><path d="M4 20h16M7 20v-7M12 20V6M17 20v-10" /></Icon>
)
export const IconPeople = ({ size }: P) => (
  <Icon size={size}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" />
    <path d="M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1" />
  </Icon>
)
export const IconHistory = ({ size }: P) => (
  <Icon size={size}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5M12 7v5l3 2" />
  </Icon>
)
export const IconChevronRight = ({ size }: P) => (
  <Icon size={size}><path d="M9 6l6 6-6 6" /></Icon>
)
export const IconChevronLeft = ({ size }: P) => (
  <Icon size={size}><path d="M15 6l-6 6 6 6" /></Icon>
)
export const IconPlus = ({ size }: P) => (
  <Icon size={size}><path d="M12 5v14M5 12h14" /></Icon>
)
export const IconMinus = ({ size }: P) => (
  <Icon size={size}><path d="M5 12h14" /></Icon>
)
export const IconX = ({ size }: P) => (
  <Icon size={size}><path d="M6 6l12 12M18 6L6 18" /></Icon>
)
export const IconTrash = ({ size }: P) => (
  <Icon size={size}>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </Icon>
)
