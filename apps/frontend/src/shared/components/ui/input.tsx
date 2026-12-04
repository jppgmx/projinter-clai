import { cn } from 'cn'
import type { ComponentProps } from 'react'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'w-full rounded-md border border-field-border bg-background px-3 py-2 text-sm text-foreground aria-invalid:border-error-text disabled:bg-muted',
        className,
      )}
      {...props}
    />
  )
}
