import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  open: boolean
  title: string
  /** Called on Escape, backdrop click, or the close button. */
  onClose: () => void
  children: ReactNode
}

/**
 * Accessible dialog built on the native <dialog> element (focus trapping, Escape,
 * and inert background come from the browser). Children only mount while open,
 * so forms start fresh every time.
 */
export default function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const openRef = useRef(open)

  // Layout effect: openRef must be current before the close handler's animation frame.
  useLayoutEffect(() => {
    openRef.current = open
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault() // let the owner decide (e.g. confirm discarding changes)
        onClose()
      }}
      onClose={() => {
        // Browsers may close the dialog without honoring preventDefault (e.g. pressing
        // Escape twice in a row). If the owner still wants it open after hearing about
        // it, reopen so React state and the DOM stay in sync.
        if (!openRef.current) return
        onClose()
        requestAnimationFrame(() => {
          const dialog = ref.current
          if (dialog && openRef.current && !dialog.open) dialog.showModal()
        })
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose() // backdrop click
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-parchment p-0 text-ink shadow-xl backdrop:bg-ink/60"
    >
      {open && (
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-2xl font-bold text-leather">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded px-2 text-2xl leading-none text-ink-muted hover:text-ink"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
