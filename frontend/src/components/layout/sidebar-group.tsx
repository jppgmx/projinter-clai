import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { NavLink, useMatch } from 'react-router-dom'
import { menuItem, menuItemAtivo, menuItemInativo } from '@/styles/clai'
import type { NavGroup } from './nav-items'

export function SidebarGroup({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  const isInside = Boolean(useMatch({ path: group.sectionPath, end: false }))
  const [open, setOpen] = useState(isInside)
  const panelId = useId()

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`${menuItem} w-full gap-2 text-left font-semibold text-neutral-400 hover:bg-neutral-800`}
      >
        <span className="flex-1">{group.label}</span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul id={panelId} hidden={!open} className="mt-1 space-y-1">
        {group.children.map((child) => (
          <li key={child.to}>
            <NavLink
              to={child.to}
              end
              onClick={onNavigate}
              className={({ isActive }) => `${menuItem} pl-6 ${isActive ? menuItemAtivo : menuItemInativo}`}
            >
              {child.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  )
}