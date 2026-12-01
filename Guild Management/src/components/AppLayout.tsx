import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/groups', label: 'Groups' },
  { to: '/adventurers', label: 'Adventurers' },
  { to: '/quests', label: 'Quest Board' },
  { to: '/settings', label: 'Settings' },
]

function navLinkClass({ isActive }: { isActive: boolean }) {
  return [
    'block rounded px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-parchment text-leather' : 'text-parchment hover:bg-leather/60',
  ].join(' ')
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen">
      <header className="bg-leather text-parchment shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/dashboard" className="font-heading text-xl font-bold">
            Guild Hall
          </Link>

          <nav className="hidden md:block" aria-label="Main">
            <ul className="flex gap-1">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} className={navLinkClass}>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {/* TODO (roadmap step 2): call logout from AuthContext */}
            <Link
              to="/login"
              className="rounded border border-parchment/60 px-3 py-1.5 text-sm hover:bg-parchment hover:text-leather"
            >
              Leave the Guild Hall
            </Link>
            <button
              type="button"
              className="rounded px-2 py-1.5 md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="sr-only">Toggle menu</span>☰
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-nav" className="border-t border-parchment/20 px-4 py-2 md:hidden" aria-label="Main">
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} className={navLinkClass} onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
