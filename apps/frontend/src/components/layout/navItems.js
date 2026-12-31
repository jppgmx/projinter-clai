import { Archive, BookOpen, ClipboardList, FileText, FolderOpen, Home, NotebookPen, UserPlus, Users } from 'lucide-react'
export function isNavGroup(item){return 'children' in item}
export const navItems = [
  { label: 'Início', to: '/', icon: Home },
  {
    label: 'Estudantes',
    gap: true,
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
    label: 'Recursos',
    icon: BookOpen,
    sectionPath: ['/peis', '/peas', '/rais'],
    children: [
      { label: 'Consultar PEIs', to: '/peis', icon: BookOpen },
      { label: 'Novo PEI', to: '/peis/novo', icon: FileText },
      { label: 'Consultar PEAs', to: '/peas', icon: NotebookPen },
      { label: 'Consultar RAIs', to: '/rais', icon: ClipboardList },
    ],
  },
]
