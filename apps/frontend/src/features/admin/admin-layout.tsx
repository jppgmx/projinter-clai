import { NavLink, Outlet } from 'react-router-dom'

const paginas = [
  { caminho: '/admin', rotulo: 'Visão geral' },
  { caminho: '/admin/contas', rotulo: 'Contas' },
]

export function AdminLayout() {
  return (
    <div className="space-y-5 md:pt-8">
      <nav aria-label="Painel administrativo" className="flex gap-4 border-b border-border">
        {paginas.map(({ caminho, rotulo }) => (
          <NavLink key={caminho} to={caminho} end
            className={({ isActive }) => `rounded-t-md border-b-2 px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              isActive ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}>
            {rotulo}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
