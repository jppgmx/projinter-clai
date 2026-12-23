import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { NavLink, useMatch } from 'react-router-dom'
import type { NavGroup } from './nav-items'

export function SidebarGroup({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  const isInside = Boolean(useMatch({ path: group.sectionPath, end: false }))
  const [open, setOpen] = useState(isInside)
  const panelId = useId()
  const Icon = group.icon

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`flex min-h-11 w-full items-center gap-3 rounded-md border-l-2 px-3 py-2 text-left text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] ${
          isInside
            ? 'border-[#A5B4FC] bg-[#3730A3] font-semibold text-white'
            : 'border-transparent hover:bg-neutral-800'
        }`}
      >
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        <span className="flex-1">{group.label}</span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul id={panelId} hidden={!open} className="my-1 ml-5 space-y-1 border-l border-neutral-700 pl-2">
        {group.children.map((child) => (
          <li key={child.to}>
            <NavLink
              to={child.to}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-2 rounded-md border-l-2 px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] ${
                  isActive
                    ? 'border-[#A5B4FC] bg-[#3730A3] font-semibold text-white'
                    : 'border-transparent hover:bg-neutral-800'
                }`
              }
            >
              <child.icon aria-hidden="true" className="size-4 shrink-0" />
              {child.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  )
}
