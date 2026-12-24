import { LoaderCircle } from 'lucide-react'

type LoadingHintProps = {
  label?: string
  className?: string
  /** `light` es para fondos claros. `onDark` es para un video en negro. */
  tone?: 'app' | 'light' | 'onDark'
}

export function LoadingHint({
  label = 'Cargando…',
  className = '',
  tone = 'app',
}: LoadingHintProps) {
  const text =
    tone === 'light' ? 'text-neutral-500' : tone === 'onDark' ? 'text-white/70' : 'text-app-muted'
  const spin =
    tone === 'light' ? 'text-neutral-800' : tone === 'onDark' ? 'text-white' : 'text-app-accent'
  return (
    <p
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex items-center gap-2 text-sm ${text} ${className}`}
    >
      <LoaderCircle className={`h-4 w-4 shrink-0 animate-spin ${spin}`} aria-hidden="true" />
      {label}
    </p>
  )
}
