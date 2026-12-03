/**
 * Red "At Risk" badge with an icon AND words, so meaning never depends on color alone
 * (docs/ui-guidelines.md). `reason` explains why, for the tooltip and screen readers.
 */
export default function AtRiskBadge({ reason }: { reason?: string }) {
  return (
    <span
      title={reason}
      className="inline-flex items-center gap-1 rounded-full bg-at-risk px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-white"
    >
      <span aria-hidden="true">⚠</span>
      At Risk
      {reason && <span className="sr-only">: {reason}</span>}
    </span>
  )
}
