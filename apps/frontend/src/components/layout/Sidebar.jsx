import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LogoutButton } from '@/components/shared/LogoutButton'
import { LogoSVG } from '@/components/shared/Logo'
import { isNavGroup, navItems } from '@/components/layout/navItems'
import { SidebarGroup } from '@/components/layout/SidebarGroup'
import { useMediaQuery } from '@/hooks/useMediaQuery'

export function Sidebar({ recolhida = false, onAlternar }) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const compacta = recolhida && desktop
  const [mobileOpen, setMobileOpen] = useState(false)
  const mobilePanelId = useId()
  const mobileButton = useRef(null)
  function closeMobileMenu() {
    if (!mobileOpen) return
    setMobileOpen(false)
    mobileButton.current?.focus()
  }
  return (
    <aside
      className="relative flex w-full shrink-0 flex-col bg-clai-sidebar text-neutral-300 duration-300 ease-in-out md:fixed md:inset-y-0 md:left-0 md:z-20 md:w-(--sidebar-width) md:border-r md:border-white/10 md:transition-[width] motion-reduce:transition-none"
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMobileMenu()
      }}
    >
      {}
      <button
        type="button"
        onClick={onAlternar}
        aria-expanded={!recolhida}
        aria-label={recolhida ? 'Expandir menu lateral' : 'Recolher menu lateral'}
        title={recolhida ? 'Expandir menu' : 'Recolher menu'}
        className="absolute -right-3.5 top-9 z-30 hidden size-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-neutral-100 text-neutral-900 shadow-md transition-all duration-300 ease-in-out hover:bg-white motion-reduce:transition-none md:flex"
      >
        {recolhida ? (
          <PanelLeftOpen aria-hidden="true" className="size-4" />
        ) : (
          <PanelLeftClose aria-hidden="true" className="size-4" />
        )}
      </button>

      <div
        className={`flex min-h-0 flex-1 flex-col md:overflow-y-auto md:overflow-x-hidden md:pt-8 ${
          compacta ? 'md:p-4' : 'md:p-5'
        }`}
      >
        {/* Logo e título */}
        <div className="flex shrink-0 items-center justify-between px-3 md:px-0">
          <div className={`flex items-center ${compacta ? 'w-full justify-center' : 'gap-x-3'}`}>
            <LogoSVG className="size-9 shrink-0 object-cover object-center invert" />
            <p
              className={`origin-left font-clai-title text-xl font-normal tracking-wide text-white transition-all duration-200 ease-in-out motion-reduce:transition-none ${
                compacta ? 'w-0 scale-0' : ''
              }`}
            >
              CLAI
            </p>
          </div>
          <button
            ref={mobileButton}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobilePanelId}
            onClick={() => {
              if (mobileOpen) closeMobileMenu()
              else setMobileOpen(true)
            }}
            className="my-3 flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:hidden"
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
          {/* Itens do menu */}
          <nav aria-label="Navegação principal" className="flex-1 px-3 pb-2 md:px-0">
            <ul className="space-y-1 pt-4 md:pt-8">
              {navItems.map((item) =>
                isNavGroup(item) ? (
                  <SidebarGroup
                    key={item.label}
                    group={item}
                    onNavigate={closeMobileMenu}
                    recolhida={compacta}
                    onExpandir={onAlternar}
                  />
                ) : (
                  <li
                    key={item.to}
                    className={item.gap ? 'mt-6 border-t border-white/10 pt-6' : ''}
                  >
                    <NavLink
                      to={item.to}
                      end
                      title={compacta ? item.label : undefined}
                      onClick={closeMobileMenu}
                      className={`clai-nav-item ${compacta ? 'justify-center px-0' : ''}`}
                    >
                      <item.icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
                      <span className={compacta ? 'sr-only' : ''}>{item.label}</span>
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>

          {/* saída */}
          <ul className="mt-4 space-y-1 border-t border-white/10 px-3 pt-4 md:px-0">
            <li>
              <LogoutButton recolhida={compacta} />
            </li>
          </ul>
        </div>
      </div>
    </aside>
  )
}