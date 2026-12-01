import { useParams } from 'react-router'

interface PlaceholderPageProps {
  title: string
  /** Name of the URL param to display, for detail routes like /groups/:groupId */
  param?: string
}

// Temporary stand-in so every route in docs/routes.md is navigable (roadmap step 3).
export default function PlaceholderPage({ title, param }: PlaceholderPageProps) {
  const params = useParams()

  return (
    <section>
      <h1 className="text-3xl font-bold text-leather">{title}</h1>
      {param && (
        <p className="mt-1 text-ink-muted">
          {param}: <code>{params[param]}</code>
        </p>
      )}
      <p className="mt-4 text-ink-muted">Not built yet.</p>
    </section>
  )
}
