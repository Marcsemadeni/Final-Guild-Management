/**
 * The group's banner color as a hanging swallowtail pennant in a card's top-right corner.
 * Decorative only (the group name carries the meaning). The parent must be `relative`.
 * A dark drop-shadow edge keeps light banner colors visible on parchment.
 */
export default function Pennant({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-px right-4 drop-shadow-[0_0_1px_var(--color-ink)]"
    >
      <span
        className="block h-8 w-5"
        style={{ backgroundColor: color, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)' }}
      />
    </span>
  )
}
