const APP_NAME = 'Guild Management'

/**
 * Sets the browser tab / document title for the current page (WCAG 2.4.2).
 * React 19 hoists <title> into <head> from anywhere in the tree.
 */
export default function PageTitle({ title }: { title: string }) {
  return <title>{`${title} · ${APP_NAME}`}</title>
}
