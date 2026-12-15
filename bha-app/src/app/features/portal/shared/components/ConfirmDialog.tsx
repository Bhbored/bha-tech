import { useEffect, type ReactNode } from 'react'
import { buttonGhostClass, buttonPrimaryClass } from '@/app/features/portal/shared/components/PortalPrimitives'

type ConfirmDialogProps = {
  readonly open: boolean
  readonly title: string
  readonly description: ReactNode
  readonly confirmLabel?: string
  readonly cancelLabel?: string
  readonly tone?: 'danger' | 'default'
  readonly busy?: boolean
  readonly onConfirm: () => void
  readonly onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, busy, onCancel])

  if (!open) return null

  const confirmClass =
    tone === 'danger'
      ? 'inline-flex min-h-11 items-center justify-center rounded-sm bg-danger px-4 text-sm font-bold text-background disabled:cursor-not-allowed disabled:opacity-60'
      : buttonPrimaryClass

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4" role="presentation">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-background/80"
        disabled={busy}
        onClick={onCancel}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative w-full max-w-md rounded-sm border border-line bg-surface p-5 sm:p-6"
      >
        <h2 id="confirm-dialog-title" className="text-lg font-medium tracking-[-.04em]">
          {title}
        </h2>
        <div id="confirm-dialog-description" className="mt-3 text-sm leading-6 text-muted">
          {description}
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className={buttonGhostClass} disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={confirmClass} disabled={busy} onClick={onConfirm}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
