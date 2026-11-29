import { Link } from 'react-router-dom'
import { IconChevronLeft } from './icons'

interface Props {
  title: string
  backHref?: string
  action?: React.ReactNode
}

export default function PageHeader({ title, backHref, action }: Props) {
  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 h-14 px-4 border-b border-gray-800 bg-gray-950/90 backdrop-blur">
      {backHref && (
        <Link
          to={backHref}
          aria-label="Terug"
          className="-ml-3 w-11 h-11 flex items-center justify-center rounded-[10px] text-gray-400 hover:text-gray-50 hover:bg-gray-900 transition-colors"
        >
          <IconChevronLeft size={22} />
        </Link>
      )}
      <h1 className="flex-1 truncate text-[17px] font-medium">{title}</h1>
      {action}
    </header>
  )
}
