import { ChevronDown, ChevronRight } from 'lucide-react'
import { useId, useState } from 'react'
import { matchPath, NavLink, useLocation } from 'react-router-dom'

export function SidebarGroup({ group, onNavigate, recolhida = false, onExpandir }) {
  const { pathname } = useLocation()
  const caminhos = [group.sectionPath].flat()
  const isInside = caminhos.some((path) => Boolean(matchPath({ path, end: false }, pathname)))
  const [open, setOpen] = useState(isInside)
  const panelId = useId()
  const Icon = group.icon
  const mostrarFilhos = open && !recolhida

  function alternar() {
    if (recolhida) {
      onExpandir?.()
      setOpen(true)
      return
    }
    setOpen((value) => !value)
  }

  return (
    <li className={group.gap ? 'mt-6 border-t border-white/10 pt-6' : ''}>
      <button
        type="button"
        aria-expanded={mostrarFilhos}
        aria-controls={panelId}
        title={recolhida ? group.label : undefined}
        onClick={alternar}
        className={`clai-nav-item ${isInside ? 'text-white' : ''} ${recolhida ? 'justify-center px-0' : ''}`}
      >
        <Icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
        <span className={recolhida ? 'sr-only' : 'flex-1 text-left'}>{group.label}</span>
        {!recolhida &&
          (open ? (
            <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-neutral-400" />
          ) : (
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-neutral-400" />
          ))}
      </button>

      {}
      <ul
        id={panelId}
        hidden={!mostrarFilhos}
        className="ml-[1.3rem] mt-1 space-y-0.5 border-l border-white/10 pl-3"
      >
        {group.children.map((child) => (
          <li key={child.to}>
            <NavLink
              to={child.to}
              end
              onClick={onNavigate}
              className="block rounded-md px-2.5 py-2 text-sm text-neutral-400 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current=page]:bg-white/10 aria-[current=page]:text-white motion-reduce:transition-none"
            >
              {child.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  )
}