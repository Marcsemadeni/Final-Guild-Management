import { useState, type ReactNode } from 'react'
import Button from './Button'
import Modal from './Modal'

export interface FormDialogControls {
  /** Forms report react-hook-form's isDirty here. */
  onDirtyChange: (dirty: boolean) => void
  /** Cancel button: asks before discarding unsaved changes. */
  requestClose: () => void
  /** Close immediately, e.g. after a successful save. */
  close: () => void
}

interface FormDialogProps {
  open: boolean
  title: string
  onClose: () => void
  children: (controls: FormDialogControls) => ReactNode
}

/** A Modal for forms that confirms before throwing away unsaved input. */
export default function FormDialog({ open, title, onClose, children }: FormDialogProps) {
  // Forms report this from a layout effect, so it's current before the next key press
  // (e.g. a fast Escape right after typing) is handled.
  const [dirty, setDirty] = useState(false)
  const [confirmingDiscard, setConfirmingDiscard] = useState(false)

  const close = () => {
    setDirty(false)
    setConfirmingDiscard(false)
    onClose()
  }
  const requestClose = () => (dirty ? setConfirmingDiscard(true) : close())

  return (
    <Modal open={open} title={title} onClose={requestClose}>
      {confirmingDiscard && (
        <div role="alert" className="mb-4 rounded border border-epic-gold bg-epic-gold/15 p-3">
          <p className="font-medium">Discard your unsaved changes?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setConfirmingDiscard(false)}>
              Keep editing
            </Button>
            <Button variant="danger" onClick={close}>
              Discard
            </Button>
          </div>
        </div>
      )}
      {children({ onDirtyChange: setDirty, requestClose, close })}
    </Modal>
  )
}
