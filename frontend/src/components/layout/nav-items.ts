export interface NavLeaf {
  label: string
  to: string
}

export interface NavGroup {
  label: string
  sectionPath: string
  children: NavLeaf[]
}

export type NavItem = (NavLeaf | NavGroup) & { somenteAdmin?: boolean }

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'children' in item
}

// Só entram aqui rotas que existem em app/router.tsx.
export const navItems: NavItem[] = [
  { label: 'Início', to: '/' },
  {
    label: 'Estudantes',
    sectionPath: '/estudantes',
    children: [
      { label: 'Consultar estudantes', to: '/estudantes' },
      { label: 'Registrar estudante', to: '/estudantes/novo' },
    ],
  },
  {
    label: 'Estudos de caso',
    sectionPath: '/estudos-caso',
    children: [
      { label: 'Consultar estudos', to: '/estudos-caso' },
      { label: 'Abrir estudo de caso', to: '/estudos-caso/novo' },
    ],
  },
  {
    label: 'Planos de ação',
    sectionPath: '/planos-acao',
    children: [
      { label: 'Consultar planos', to: '/planos-acao' },
      { label: 'Novo plano', to: '/planos-acao/novo' },
    ],
  },
  { label: 'Administração', to: '/admin', somenteAdmin: true },
]
