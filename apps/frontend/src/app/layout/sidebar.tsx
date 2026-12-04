import { useQueryClient } from '@tanstack/react-query'
import { Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { sessaoQueryKey, type Identidade } from '@/features/auth/auth-api'
import { LogoutButton } from '@/features/auth/logout-button'
import { Logo } from '@/shared/components/logo'
import { isNavGroup, navItems } from './nav-items'
import { SidebarGroup } from './sidebar-group'

export function Sidebar() {
  const sessao = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  const itensVisiveis = sessao?.role === 'ADMIN'
    ? [...navItems, { label: 'Administração', to: '/admin/contas', icon: ShieldCheck }]
    : navItems

  const [mobileOpen, setMobileOpen] = useState(false)
  const mobilePanelId = useId()
  const mobileButton = useRef<HTMLButtonElement>(null)

  function closeMobileMenu() {
    if (!mobileOpen) return

    setMobileOpen(false)
    mobileButton.current?.focus()
  }

  return (
    // Paleta T54: fundo #171717, texto #F5F5F5, secundário #D4D4D4, hover #262626,
    // ativo #3730A3 com #FFFFFF, indicador #A5B4FC, saída #FCA5A5 e foco #FDE68A.
    <aside
      className="flex w-full shrink-0 flex-col bg-neutral-900 text-neutral-100 md:fixed md:inset-y-0 md:left-0 md:w-(--sidebar-width) md:overflow-y-auto"
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMobileMenu()
      }}
    >
      <div className="flex shrink-0 items-center justify-between px-3 md:justify-center md:py-3">
        <Logo className="size-10 invert" />
        <button
          ref={mobileButton}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={mobilePanelId}
          onClick={() => {
            if (mobileOpen) closeMobileMenu()
            else setMobileOpen(true)
          }}
          className="my-3 flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] md:hidden"
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
          {mobileOpen ? 'Fechar menu' : 'Abrir menu'}
        </button>
      </div>
      <div id={mobilePanelId} className={mobileOpen ? 'md:contents' : 'hidden md:contents'}>
        {sessao?.matricula && (
          <NavLink
            to="/minha-conta"
            onClick={closeMobileMenu}
            className="m-3 flex shrink-0 items-center gap-3 rounded-lg bg-neutral-800 p-3 hover:bg-neutral-700 focus-visible:outline-[#FDE68A]"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900">
              <UserRound aria-hidden="true" className="size-5 text-neutral-300" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-neutral-300">Minha conta</p>
              <p className="truncate text-sm font-semibold" title={sessao.matricula}>
                {sessao.matricula}
              </p>
            </div>
          </NavLink>
        )}
        <nav aria-label="Navegação principal" className="flex-1 px-3 py-2 md:min-h-16 md:overflow-y-auto">
          <ul className="space-y-1">
            {itensVisiveis.map((item) =>
              isNavGroup(item) ? (
                <SidebarGroup key={item.label} group={item} onNavigate={closeMobileMenu} />
              ) : (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] ${
                        isActive
                          ? 'border-[#A5B4FC] bg-[#3730A3] font-semibold text-white'
                          : 'border-transparent hover:bg-neutral-800'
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
        <div className="flex shrink-0 items-center gap-2 border-t border-neutral-700 p-3">
          <LogoutButton />
          {sessao?.matricula && (
            <p className="min-w-0 truncate text-sm text-neutral-300" title={sessao.matricula}>
              {sessao.matricula}
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}
