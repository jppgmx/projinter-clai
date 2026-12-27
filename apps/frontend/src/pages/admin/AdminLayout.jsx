import { NavLink, Outlet } from 'react-router-dom'

const paginas = [
  { caminho: '/admin', rotulo: 'Visão geral' },
  { caminho: '/admin/contas', rotulo: 'Contas' },
  { caminho: '/admin/avisos', rotulo: 'Avisos' },
]

/** Moldura das telas de administração: abas no topo e o conteúdo da aba embaixo. */
export function AdminLayout() {
  return (
    <div className="clai-page">
      <nav
        aria-label="Painel administrativo"
        className="flex gap-4 border-b border-clai-card-border"
      >
        {paginas.map(({ caminho, rotulo }) => (
          <NavLink
            key={caminho}
            to={caminho}
            end
            className={({ isActive }) =>
              `rounded-t-md border-b-2 px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isActive
                  ? 'border-clai-active text-clai-active'
                  : 'border-transparent text-clai-text hover:text-clai-ink'
              }`
            }
          >
            {rotulo}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
