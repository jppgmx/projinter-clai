import { useQueryClient } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { sessaoQueryKey, type Identidade } from '@/features/auth/auth-api'
import { LogoutButton } from '@/features/auth/logout-button'
import { Logo } from '@/shared/components/logo'
import { isNavGroup, navItems } from './nav-items'
import { SidebarGroup } from './sidebar-group'

export function Sidebar() {
  const sessao = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  return (
    <aside className="flex w-full shrink-0 flex-col bg-neutral-950 text-neutral-200 md:w-64 lg:w-72">
      <div className="px-5 py-5 md:px-6 md:py-7">
        <Logo className="text-3xl text-white" />
      </div>
      <nav aria-label="Navegação principal" className="flex-1 px-3 pb-4 md:px-4">
        <ul className="space-y-1">
          {navItems.map((item) =>
            isNavGroup(item) ? (
              <SidebarGroup key={item.label} group={item} />
            ) : (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/' || item.to === '/estudantes' || item.to === '/estudos-caso'}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm focus-visible:outline-white ${
                      isActive
                        ? 'bg-white/15 font-semibold text-white'
                        : 'text-neutral-200 hover:bg-white/10'
                    }`
                  }
                >
                  <item.icon aria-hidden="true" className="size-5 shrink-0" />
                  {item.label}
                </NavLink>
              </li>
            ),
          )}
        </ul>
      </nav>
      <div className="space-y-2 border-t border-white/15 px-3 py-4 md:px-4 [&_button:focus-visible]:outline-white">
        {sessao?.matricula && (
          <div className="flex items-center gap-3 rounded-md bg-white/10 px-3 py-2">
            <UserRound aria-hidden="true" className="size-5 shrink-0 text-neutral-300" />
            <div className="min-w-0">
              <p className="text-xs text-neutral-300">Matrícula</p>
              <p className="text-sm font-medium break-all text-white">{sessao.matricula}</p>
            </div>
          </div>
        )}
        <LogoutButton />
      </div>
    </aside>
  )
}
