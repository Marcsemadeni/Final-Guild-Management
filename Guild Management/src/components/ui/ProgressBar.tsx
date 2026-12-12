interface ProgressBarProps {
  /** 0–100 */
  value: number
  label: string
  /** Visible text beside the bar, e.g. "2 of 4 stages". */
  caption?: string
  tone?: 'epic' | 'default'
}

/** A percentage shown visually. Used for epic stage progress and, later, completion rates. */
export default function ProgressBar({ value, label, caption, tone = 'default' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-valuetext={caption ? `${clamped}%, ${caption}` : `${clamped}%`}
        className="h-2.5 overflow-hidden rounded-full bg-frame-inner"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${tone === 'epic' ? 'bg-linear-to-r from-gilt to-gilt-light' : 'bg-leather'}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {caption && (
        <p className="mt-1 flex justify-between text-xs text-ink-muted">
          <span>{caption}</span>
          <span>{clamped}%</span>
        </p>
      )}
    </div>
  )
}
