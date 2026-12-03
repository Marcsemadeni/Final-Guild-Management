import { ErrorState, LoadingState } from './ui/States'

/** Full-page state shown while checking the session, or when the check couldn't reach the server. */
export function AuthCheckScreen({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {error ? (
          <ErrorState message={error.message} onRetry={onRetry} />
        ) : (
          <LoadingState label="Opening the guild hall doors…" />
        )}
      </div>
    </div>
  )
}
