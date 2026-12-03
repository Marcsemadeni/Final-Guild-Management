import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  subtitle: string
  /** Form-level error (e.g. wrong password, server unreachable). */
  error?: string
  children: ReactNode
  footer: ReactNode
}

/** The "guild hall entrance" frame shared by Login and Register. */
export default function AuthCard({ title, subtitle, error, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-lg border-2 border-leather/40 bg-white/60 p-6 shadow-lg sm:p-8">
        <p className="text-center text-3xl" aria-hidden="true">
          🛡️
        </p>
        <h1 className="mt-2 text-center text-3xl font-bold text-leather">{title}</h1>
        <p className="mt-1 text-center text-ink-muted">{subtitle}</p>

        {error && (
          <p role="alert" className="mt-6 rounded border border-at-risk/40 bg-at-risk/10 px-3 py-2 text-sm text-at-risk">
            {error}
          </p>
        )}

        <div className="mt-6">{children}</div>

        <p className="mt-6 text-center text-sm text-ink-muted">{footer}</p>
      </div>
    </div>
  )
}
