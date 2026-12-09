import type { InputHTMLAttributes, ReactNode } from 'react'
import type { IconType } from 'react-icons'

const caixa =
  'group flex h-11 items-center overflow-hidden rounded-md border border-clai-control bg-transparent transition-all duration-200 focus-within:border-clai-active focus-within:ring-2 focus-within:ring-clai-active/30'

const caixaErro = 'border-red-500 ring-2 ring-red-500/30'

const campoInput =
  'h-full w-full bg-transparent pl-3 pr-2 tracking-wide text-clai-ink placeholder:text-clai-text/60 focus:outline-none [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_var(--card)] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]'

const icone =
  'ml-3 text-[18px] text-clai-text transition-colors group-focus-within:text-clai-active'

export const botaoClass =
  'min-h-11 w-full bg-neutral-950 font-semibold text-white transition-none hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 active:not-aria-[haspopup]:translate-y-0'

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  icon?: IconType
  erro?: string
  ajuda?: ReactNode
}

export function Campo({ id, label, icon: Icon, erro, ajuda, ...input }: CampoProps) {
  const erroId = `${id}-erro`
  const ajudaId = `${id}-ajuda`
  const descritoPor = [erro && erroId, ajuda && ajudaId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label className="mb-2 block text-sm font-medium" htmlFor={id}>
        {label}
      </label>

      <div className={erro ? `${caixa} ${caixaErro}` : caixa}>
        {Icon && <Icon className={icone} />}
        <input
          id={id}
          className={campoInput}
          aria-invalid={Boolean(erro)}
          aria-describedby={descritoPor}
          {...input}
        />
      </div>

      {erro && (
        <p id={erroId} className="mt-1.5 text-sm text-red-800">
          {erro}
        </p>
      )}
      {ajuda && (
        <p id={ajudaId} className="mt-2 text-right text-xs leading-relaxed text-neutral-700">
          {ajuda}
        </p>
      )}
    </div>
  )
}