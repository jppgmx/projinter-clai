import { AlertTriangle, Clock } from 'lucide-react'
const styles = {
  alert: 'bg-status-alert text-status-alert-foreground',
  scheduled: 'bg-status-scheduled text-status-scheduled-foreground',
  progress: 'bg-clai-progress text-clai-progress-text',
  neutral: 'bg-clai-subtle text-clai-ink',
}
export function StatusBadge({ variant, label }) {
  const Icon = variant === 'alert' ? AlertTriangle : variant === 'scheduled' ? Clock : null
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {Icon && <Icon aria-hidden="true" className="size-3" />}
      {label}
    </span>
  )
}
