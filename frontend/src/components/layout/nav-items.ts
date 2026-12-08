export interface NavLeaf {
  label: string
  to: string
}

export interface NavGroup {
  label: string
  sectionPath: string
  children: NavLeaf[]
}

export type NavItem = NavLeaf | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'children' in item
}

// Só entram aqui rotas que existem em app/router.tsx. Planos de ação voltam ao menu
// quando as telas forem criadas (tests/roteamento.test.tsx vigia links mortos).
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
]