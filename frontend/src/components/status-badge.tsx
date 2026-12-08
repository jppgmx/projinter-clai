import { AlertTriangle, Clock } from 'lucide-react'

interface StatusBadgeProps {
  variant: 'alert' | 'scheduled' | 'progress' | 'neutral'
  label: string
}

const styles = {
  alert: 'bg-amber-100 text-amber-900',
  scheduled: 'bg-admin-azul-suave text-admin-azul',
  progress: 'bg-admin-azul-suave text-admin-azul',
  neutral: 'bg-admin-azul-suave text-admin-azul',
} as const

/** Badge com icone + texto: o status nunca depende so da cor. */
export function StatusBadge({ variant, label }: StatusBadgeProps) {
  const Icon = variant === 'alert' ? AlertTriangle : variant === 'scheduled' ? Clock : null
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}>
      {Icon && <Icon aria-hidden="true" className="size-3" />}
      {label}
    </span>
  )
}
