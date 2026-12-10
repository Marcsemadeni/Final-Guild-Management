import type { ReactNode } from 'react'

interface PageHeadingProps {
  children: ReactNode
  /** Extra classes for the <h1>, e.g. a larger size. */
  className?: string
  align?: 'start' | 'center'
}

/**
 * A standalone page title: the page's <h1> (RouteFocus focuses it after navigation) plus a
 * decorative gold flourish that assistive tech never sees. Detail pages keep their h1 inside
 * the header card instead (docs/superpowers/specs/2026-12-09-illuminated-ledger-design.md).
 */
export default function PageHeading({ children, className = 'text-3xl', align = 'start' }: PageHeadingProps) {
  const centered = align === 'center' ? 'text-center' : ''
  return (
    <>
      <h1 className={`font-bold text-leather ${className} ${centered}`}>{children}</h1>
      <div aria-hidden="true" className={`mt-0.5 text-sm tracking-[0.4em] text-gilt select-none ${centered}`}>
        ❦ ─── ✦ ─── ❦
      </div>
    </>
  )
}
