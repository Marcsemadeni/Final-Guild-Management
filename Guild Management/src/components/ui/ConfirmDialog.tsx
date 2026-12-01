import type { ReactNode } from 'react'
import Button from './Button'
import Modal from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  pendingText?: string
  pending?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmation for destructive actions such as dismissing or disbanding. */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  pendingText,
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={() => !pending && onCancel()}>
      <div className="space-y-3 text-ink">{children}</div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} pending={pending} pendingText={pendingText}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
