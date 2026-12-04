import { AlertTriangle, Clock } from 'lucide-react'

interface StatusBadgeProps {
  variant: 'alert' | 'scheduled' | 'progress' | 'neutral'
  label: string
}

const styles = {
<<<<<<< HEAD
  alert: 'bg-amber-100 text-amber-900',
  scheduled: 'bg-violet-100 text-violet-900',
  progress: 'rounded-full bg-clai-progress text-clai-progress-text',
  neutral: 'rounded-full bg-clai-subtle text-clai-ink',
=======
  alert: 'bg-status-alert text-status-alert-foreground',
  scheduled: 'bg-status-scheduled text-status-scheduled-foreground',
>>>>>>> feature/task-94-tokens-e-componentes
} as const

/** Badge com icone + texto: o status nunca depende so da cor. */
export function StatusBadge({ variant, label }: StatusBadgeProps) {
  const Icon = variant === 'alert' ? AlertTriangle : variant === 'scheduled' ? Clock : null
  return (
<<<<<<< HEAD
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${styles[variant]}`}>
      {Icon && <Icon aria-hidden="true" className="size-3" />}
=======
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${styles[variant]}`}>
      <Icon aria-hidden="true" className="size-3" />
>>>>>>> feature/task-94-tokens-e-componentes
      {label}
    </span>
  )
}
