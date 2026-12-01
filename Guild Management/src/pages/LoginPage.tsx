import { Link } from 'react-router'

// Placeholder. Real form + auth comes in roadmap step 2 (docs/features/auth.md).
export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-parchment-dark bg-white/60 p-8 text-center shadow">
        <h1 className="text-3xl font-bold text-leather">Guild Hall Entrance</h1>
        <p className="mt-2 text-ink-muted">Sign in to the guild.</p>

        <Link
          to="/dashboard"
          className="mt-6 block rounded bg-leather px-4 py-2 font-medium text-parchment hover:bg-leather/90"
        >
          Enter the Guild Hall
        </Link>

        <p className="mt-4 text-sm text-ink-muted">
          New here?{' '}
          <Link to="/register" className="font-medium text-leather underline">
            Register Your Guild
          </Link>
        </p>
      </div>
    </div>
  )
}
