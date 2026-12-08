import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'

/**
 * Root route. After each client-side page change, moves focus to the new page's <h1>
 * so keyboard and screen-reader users land on (and hear) the new page instead of
 * staying on the link they clicked (WCAG 2.4.3).
 *
 * Only pathname changes count: filters and tabs live in the query string and must not
 * steal focus. A full page load is left alone. Comparing with the previous pathname
 * (rather than a "first render" flag) keeps this correct under StrictMode's double effects.
 */
export default function RouteFocus() {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    return focusPageHeading()
  }, [pathname])

  return <Outlet />
}

/** Focuses the page's <h1>, waiting briefly for pages that show a loading state first. */
function focusPageHeading() {
  const tryFocus = () => {
    const heading = document.querySelector<HTMLElement>('h1')
    if (!heading) return false
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
    heading.focus()
    return true
  }
  if (tryFocus()) return

  const observer = new MutationObserver(() => {
    if (tryFocus()) stop()
  })
  const timer = window.setTimeout(stop, 5000)
  function stop() {
    observer.disconnect()
    window.clearTimeout(timer)
  }
  observer.observe(document.body, { childList: true, subtree: true })
  return stop
}
