import {
  Archive,
  BookOpen,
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
  sectionPath: string
  children: NavLeaf[]
}

export type NavItem = NavLeaf | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'children' in item
}

export const navItems: NavItem[] = [
  { label: 'Início', to: '/', icon: Home },
  {
    label: 'Estudantes',
    icon: Users,
    sectionPath: '/estudantes',
    children: [
      { label: 'Consultar estudantes', to: '/estudantes', icon: Users },
      { label: 'Registrar estudante', to: '/estudantes/novo', icon: UserPlus },
    ],
  },
  {
    label: 'Estudos de caso',
    icon: FileText,
    sectionPath: '/estudos-caso',
    children: [
      { label: 'Consultar estudos', to: '/estudos-caso', icon: FileText },
      { label: 'Abrir estudo de caso', to: '/estudos-caso/novo', icon: ClipboardList },
      { label: 'Laudos e documentos', to: '/estudos-caso/documentos', icon: FolderOpen },
      { label: 'Arquivamento e trancamento', to: '/estudos-caso/situacao', icon: Archive },
    ],
  },
  {
    label: 'Planos de ação',
    icon: ClipboardList,
    sectionPath: '/planos-acao',
    children: [
      { label: 'Consultar planos', to: '/planos-acao', icon: ClipboardList },
      { label: 'Criar plano', to: '/planos-acao/novo', icon: FileText },
    ],
  },
  {
    label: 'PEI',
    icon: BookOpen,
    sectionPath: '/peis',
    children: [
      { label: 'Consultar PEIs', to: '/peis', icon: BookOpen },
      { label: 'Novo PEI', to: '/peis/novo', icon: FileText },
    ],
  },
]
