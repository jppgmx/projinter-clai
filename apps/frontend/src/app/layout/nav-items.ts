import {
  Archive,
  ClipboardList,
  FileText,
  FolderOpen,
  Home,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavLeaf {
  label: string
  to: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  icon: LucideIcon
  children: { label: string; to: string }[]
}

export type NavItem = NavLeaf | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'children' in item
}

export const navItems: NavItem[] = [
  { label: 'Início', to: '/', icon: Home },
  { label: 'Consultar estudantes', to: '/estudantes', icon: Users },
  { label: 'Registrar estudante', to: '/estudantes/novo', icon: UserPlus },
  { label: 'Estudos de caso', to: '/estudos-caso', icon: FileText },
  { label: 'Abrir estudo de caso', to: '/estudos-caso/novo', icon: ClipboardList },
  { label: 'Laudos e documentos', to: '/estudos-caso/documentos', icon: FolderOpen },
  { label: 'Arquivamento e trancamento', to: '/estudos-caso/situacao', icon: Archive },
]
