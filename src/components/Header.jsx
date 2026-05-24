import { Link, NavLink } from 'react-router-dom'

export default function Header() {
  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive
      ? 'text-brand-teal underline underline-offset-4'
      : 'text-neutral-text hover:text-brand-teal'
    }`

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌏</span>
          <span className="text-lg font-bold text-neutral-text">
            ASEAN <span className="text-brand-teal">Travel Hub</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-6">
          <NavLink to="/"      end className={navClass}>Destinations</NavLink>
          <NavLink to="/admin"     className={navClass}>Admin</NavLink>
        </nav>
      </div>
    </header>
  )
}
