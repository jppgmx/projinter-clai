import { ChevronDown } from 'lucide-react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
  disabled?: boolean
}

export function FormSection({ title, children, className = '', contentClassName = 'space-y-3', disabled }: Props) {
  const panel = useRef<HTMLDetailsElement>(null)

  // Os formulários com noValidate sinalizam erros após renderizar a resposta da API.
  useLayoutEffect(() => {
    const element = panel.current
    if (element?.querySelector('[aria-invalid="true"]')) element.open = true
  })

  return (
    <details
      ref={panel}
      open
      className={`group/panel min-w-0 self-start rounded-lg border border-clai-divider ${className}`}
      onInvalidCapture={event => { event.currentTarget.open = true }}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg bg-clai-subtle px-3 py-2 text-base font-semibold group-open/panel:rounded-b-none [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 -rotate-90 group-open/panel:rotate-0" />
      </summary>
      <fieldset disabled={disabled} className={`min-w-0 p-3 ${contentClassName}`}>
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  )
}
