import { Link } from 'react-router'

// Placeholder. Real form + auth comes in roadmap step 2 (docs/features/auth.md).
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-parchment-dark bg-white/60 p-8 text-center shadow">
        <h1 className="text-3xl font-bold text-leather">Register Your Guild</h1>
        <p className="mt-2 text-ink-muted">Create a new guild and account.</p>

        <p className="mt-6 text-sm text-ink-muted">
          Already a guild master?{' '}
          <Link to="/login" className="font-medium text-leather underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
