import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-leather text-parchment hover:bg-leather/90',
  secondary: 'border border-leather/40 text-leather hover:bg-parchment-dark',
  danger: 'bg-at-risk text-white hover:bg-at-risk/90',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Disables the button and shows pendingText while a save is in progress. */
  pending?: boolean
  pendingText?: string
}

const buttonClass = (variant: Variant = 'primary') =>
  `inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`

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
