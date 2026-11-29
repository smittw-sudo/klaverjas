import { Link, useLocation } from 'react-router-dom'
import { IconHome, IconCards, IconCalendar, IconChart, IconPeople } from './icons'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home',    Icon: IconHome },
  { to: '/games/new', label: 'Potje',   Icon: IconCards },
  { to: '/sessions',  label: 'Sessies', Icon: IconCalendar },
  { to: '/stats',     label: 'Stats',   Icon: IconChart },
  { to: '/players',   label: 'Spelers', Icon: IconPeople },
]

export default function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur border-t border-gray-800 pb-[env(safe-area-inset-bottom)]">
      <div className="flex max-w-lg mx-auto">
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const active = pathname === to || (to !== '/games/new' && pathname.startsWith(to + '/'))
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`flex-1 flex flex-col items-center justify-center gap-1 h-14 transition-colors ${
                active ? 'text-green-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon size={22} />
              <span className="text-[11px] font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
