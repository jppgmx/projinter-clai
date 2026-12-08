import { useQueryClient } from '@tanstack/react-query'
import { Menu, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Logo } from '@/components/logo'
import { LogoutButton } from '@/components/logout-button'
import { menuItem, menuItemAtivo, menuItemInativo } from '@/styles/clai'
import { sessaoQueryKey, type Identidade } from '@/utils/auth'
import { isNavGroup, navItems } from './nav-items'
import { SidebarGroup } from './sidebar-group'

export function Sidebar() {
  const sessao = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  const [mobileOpen, setMobileOpen] = useState(false)
  const mobilePanelId = useId()
  const mobileButton = useRef<HTMLButtonElement>(null)

  function closeMobileMenu() {
    if (!mobileOpen) return

    setMobileOpen(false)
    mobileButton.current?.focus()
  }

  return (
    // Figma: fundo preto, ativo roxo da marca, hover e cartão #262626, saída #FF383C, foco #FDE68A.
    <aside
      className="flex w-full shrink-0 flex-col bg-black text-neutral-100 md:fixed md:inset-y-0 md:left-0 md:w-(--sidebar-width) md:overflow-y-auto"
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMobileMenu()
      }}
    >
      <button
        ref={mobileButton}
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={mobilePanelId}
        onClick={() => {
          if (mobileOpen) closeMobileMenu()
          else setMobileOpen(true)
        }}
        className="m-3 flex min-h-11 items-center gap-3 self-start rounded-md px-3 text-sm font-semibold hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] md:hidden"
      >
        {mobileOpen ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <Menu aria-hidden="true" className="size-5" />
        )}
        {mobileOpen ? 'Fechar menu' : 'Abrir menu'}
      </button>
      <div id={mobilePanelId} className={mobileOpen ? 'md:contents' : 'hidden md:contents'}>
        <Logo className="block pb-3 pt-5 text-center text-4xl text-white" />
        <nav aria-label="Navegação principal" className="flex-1 px-4 py-2 md:min-h-16 md:overflow-y-auto">
          <ul className="space-y-1">
            {navItems.filter((item) => !isNavGroup(item) || !item.somenteAdmin || sessao?.role === 'ADMIN').map((item) =>
              isNavGroup(item) ? (
                <SidebarGroup key={item.label} group={item} onNavigate={closeMobileMenu} />
              ) : (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    onClick={closeMobileMenu}
                    className={({ isActive }) => `${menuItem} ${isActive ? menuItemAtivo : menuItemInativo}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="shrink-0 space-y-2 p-4">
          {sessao?.matricula && (
            <NavLink
              to="/minha-conta"
              onClick={closeMobileMenu}
              className="block rounded-[19px] bg-neutral-800 px-3 py-2.5 hover:bg-neutral-700 focus-visible:outline-[#FDE68A]"
            >
              <p className="text-xs text-neutral-400">Minha conta</p>
              <p className="truncate text-xs font-semibold text-neutral-100" title={sessao.matricula}>
                {sessao.matricula}
              </p>
            </NavLink>
          )}
          <LogoutButton />
        </div>
      </div>
    </aside>
  )
}