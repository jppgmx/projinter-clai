import { cn } from '@/lib/utils'
export function Input({ className, ...props }){return(<input className={cn('w-full rounded-md border border-field-border bg-background px-3 py-2 text-sm text-foreground aria-invalid:border-error-text disabled:bg-muted',className,)}{...props}/>)}
