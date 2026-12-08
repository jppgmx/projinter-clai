import { NavLink } from 'react-router-dom'
import { botaoPrimario, botaoSecundario } from '@/styles/clai'
import { itensAdmin } from '@/components/layout/nav-items'

export function AdminNavegacao() {
  return (
    <nav aria-label="Administração" className="flex flex-wrap gap-3">
      {itensAdmin.children.map(({ to, label }) => (
        <NavLink key={to} to={to} end className={({ isActive }) => isActive ? botaoPrimario : botaoSecundario}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
