import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  'aria-labelledby'?: string
}

export function Card({ children, className = '', 'aria-labelledby': labelledBy }: CardProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={`rounded-xl border border-border bg-card text-card-foreground ${className}`}
    >
      {children}
    </section>
  )
}
