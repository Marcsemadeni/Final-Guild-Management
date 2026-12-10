import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '../context/authContext'
import { useToast } from '../context/toastContext'
import { useLogout } from '../hooks/useAuthMutations'
import { errorMessage } from '../lib/formErrors'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/groups', label: 'Groups' },
  { to: '/adventurers', label: 'Adventurers' },
  { to: '/quests', label: 'Quest Board' },
  { to: '/settings', label: 'Settings' },
]

function navLinkClass({ isActive }: { isActive: boolean }) {
  return [
    'block border-b-2 px-3 py-2 font-heading text-xs font-bold tracking-widest uppercase transition-colors motion-reduce:transition-none',
    isActive
      ? 'border-gilt text-parchment'
      : 'border-transparent text-parchment/85 hover:bg-leather-dark/60 hover:text-parchment',
  ].join(' ')
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const logout = useLogout()
  const toast = useToast()

  // On success the session is cleared and ProtectedRoute redirects to Login.
  const leave = () => logout.mutate(undefined, { onError: (error) => toast.error(errorMessage(error)) })

  return (
    <div className="min-h-screen">
      {/* Lets keyboard users jump past the header; visible only when focused. */}
      <a
        href="#main"
        className="sr-only rounded bg-parchment px-4 py-2 font-medium text-leather shadow-md focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to main content
      </a>
      <header className="gilt-rule bg-linear-to-b from-leather to-leather-dark text-parchment shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/dashboard" className="min-w-0 font-heading">
            <span className="block truncate text-xl font-bold tracking-wider">{user?.guild.name ?? 'Guild Hall'}</span>
            {user && (
              <span className="hidden truncate font-sans text-xs text-parchment/80 sm:block">
                Guild master: {user.guildMaster.displayName}
              </span>
            )}
          </Link>

          <nav className="hidden lg:block" aria-label="Main">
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
            <button
              type="button"
              onClick={leave}
              disabled={logout.isPending}
              className="shrink-0 rounded-[3px] border border-gilt/70 px-3 py-1.5 text-sm hover:bg-parchment hover:text-leather disabled:opacity-60"
            >
              {logout.isPending ? (
                'Leaving…'
              ) : (
                <>
                  {/* Full label from sm up; phones get the short one so the menu button fits. */}
                  <span className="hidden sm:inline">Leave the Guild Hall</span>
                  <span className="sm:hidden" aria-hidden="true">
                    Leave
                  </span>
                  <span className="sr-only sm:hidden">Leave the Guild Hall</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="rounded px-2 py-1.5 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
              <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-nav" className="border-t border-parchment/20 px-4 py-2 lg:hidden" aria-label="Main">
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

      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
