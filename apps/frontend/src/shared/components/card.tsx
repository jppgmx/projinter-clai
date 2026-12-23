import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'clai'
  'aria-labelledby'?: string
}

export function Card({ children, className = '', variant = 'default', 'aria-labelledby': labelledBy }: CardProps) {
  const appearance = variant === 'clai'
    ? 'min-w-0 rounded-clai-panel border border-clai-divider bg-clai-panel shadow-xs'
    : 'min-w-0 rounded-clai-panel bg-white shadow-sm ring-1 ring-black/5'

  return (
    <section
      aria-labelledby={labelledBy}
      className={`${appearance} ${className}`}
    >
      {children}
    </section>
  )
}
