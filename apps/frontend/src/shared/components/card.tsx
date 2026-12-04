import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'clai'
  'aria-labelledby'?: string
}

export function Card({ children, className = '', variant = 'default', 'aria-labelledby': labelledBy }: CardProps) {
  const appearance = variant === 'clai'
    ? 'min-w-0 rounded-clai-panel border border-clai-divider bg-clai-panel'
    : 'rounded-xl border border-border bg-card text-card-foreground'

  return (
    <section
      aria-labelledby={labelledBy}
      className={`${appearance} ${className}`}
    >
      {children}
    </section>
  )
}
