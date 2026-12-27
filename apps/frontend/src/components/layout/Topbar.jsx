import { ChevronRight, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { isNavGroup, navItems } from '@/components/layout/navItems'
import { useSessao } from '@/services/authService'
const rotasExtras = {
  '/minha-conta': ['Minha conta'],
}
function caminhoAtual(pathname) {
  if (rotasExtras[pathname]) return rotasExtras[pathname]

  for (const item of navItems) {
    if (!isNavGroup(item)) {
      if (item.to === pathname) return [item.label]
      continue
    }
    const filho = item.children.find((child) => child.to === pathname)
    if (filho) return [item.label, filho.label]
    // Páginas de detalhe (ex.: /estudantes/2024101001) ficam dentro da seção.
    if (pathname.startsWith(`${item.sectionPath}/`)) return [item.label]
  }
  return []
}
export function Topbar() {
  const { pathname } = useLocation()
  const trilha = caminhoAtual(pathname)
  const sessao = useSessao()
  const papel = sessao?.role === 'ADMIN' ? 'Administrador' : 'Usuário'

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <nav aria-label="Você está em" className="min-w-0">
        <ol className="flex min-w-0 items-center gap-1.5 text-sm text-neutral-700">
          {trilha.map((nome, indice) => {
            const ultima = indice === trilha.length - 1
            return (
              <li key={nome} className="flex min-w-0 items-center gap-1.5">
                {indice > 0 && (
                  <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-neutral-400" />
                )}
                <span
                  aria-current={ultima ? 'page' : undefined}
                  className={`truncate ${ultima ? 'font-semibold text-neutral-950' : ''}`}
                >
                  {nome}
                </span>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {sessao && (
          <Link
            to="/minha-conta"
            aria-label={`Minha conta ${sessao.matricula}`}
            className="flex min-w-0 items-center gap-2.5 border-l border-neutral-200 pl-3 sm:pl-4"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <div className="hidden min-w-0 leading-tight sm:block">
              <p
                className="truncate text-sm font-semibold text-neutral-950"
                title={sessao.matricula}
              >
                {sessao.matricula}
              </p>
              <p className="text-xs text-neutral-700">{papel}</p>
            </div>
          </Link>
        )}
      </div>
    </header>
  )
}