import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const variants: Record<Variant, string> = {
  primary:
    'bg-linear-to-b from-leather to-leather-dark text-parchment shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-gilt)_40%,transparent)] hover:from-leather/90 hover:to-leather-dark/90',
  secondary: 'border border-frame bg-parchment-light text-leather hover:bg-parchment-dark',
  danger: 'bg-at-risk text-white hover:bg-at-risk/90',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Disables the button and shows pendingText while a save is in progress. */
  pending?: boolean
  pendingText?: string
}

const buttonClass = (variant: Variant = 'primary') =>
  `inline-flex items-center justify-center gap-2 rounded-[3px] px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`

export default function Button({
  variant = 'primary',
  pending = false,
  pendingText = 'Saving…',
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`${buttonClass(variant)} ${className}`}
      {...rest}
    >
      {pending && (
        <span
          className="size-4 animate-spin rounded-full motion-reduce:animate-none border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {pending ? pendingText : children}
    </button>
  )
}
