import { Link } from 'react-router'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'

export default function NotFoundPage() {
  return (
    <section className="py-16 text-center">
      <PageTitle title="Page Not Found" />
      <PageHeading className="text-4xl" align="center">This path leads nowhere</PageHeading>
      <p className="mt-2 text-ink-muted">The page you're looking for doesn't exist.</p>
      <Link
        to="/dashboard"
        className="mt-6 inline-block rounded bg-leather px-4 py-2 font-medium text-parchment hover:bg-leather/90"
      >
        Return to the Dashboard
      </Link>
    </section>
  )
}
