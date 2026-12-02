import { ArrowRight, FileText, Search, SquarePen, UserPlus, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { formatDate } from '@/shared/utils/format-date'

interface Shortcut {
  label: string
  to: string
  icon: LucideIcon
}

const shortcuts: Shortcut[] = [
  { label: 'Buscar estudante', to: '/estudantes', icon: Search },
  { label: 'Registrar estudante', to: '/estudantes/novo', icon: UserPlus },
  { label: 'Abrir estudo de caso', to: '/estudos-caso/novo', icon: SquarePen },
  { label: 'Consultar estudos', to: '/estudos-caso', icon: FileText },
]

export function QuickShortcuts() {
  const [today] = useState(() => new Date())

  return (
    <Card aria-labelledby="atalhos-titulo" className="@container min-w-0 p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-neutral-200 pb-3">
        <h2 id="atalhos-titulo" className="text-base font-semibold text-neutral-950">
          Atalhos rápidos
        </h2>
        <time dateTime={today.toISOString().slice(0, 10)} className="text-sm tabular-nums text-neutral-700">
          {formatDate(today)}
        </time>
      </div>
      <ul className="mt-4 grid gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        {shortcuts.map(({ label, to, icon: Icon }) => (
          <li key={to} className="min-w-0">
            <Link
              to={to}
              className="flex h-full min-h-14 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-950 hover:border-neutral-400 hover:bg-white"
            >
              <Icon aria-hidden="true" className="size-8 shrink-0 rounded-md bg-indigo-50 p-2 text-indigo-700" />
              <span className="min-w-0 flex-1">{label}</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-neutral-600" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
