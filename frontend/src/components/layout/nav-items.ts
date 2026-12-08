export interface NavLeaf {
  label: string
  to: string
}

export interface NavGroup {
  label: string
  sectionPath: string
  children: NavLeaf[]
  somenteAdmin?: boolean
}

export type NavItem = NavLeaf | NavGroup

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'children' in item
}

export const itensAdmin: NavGroup = {
  label: 'Administração',
  sectionPath: '/admin',
  somenteAdmin: true,
  children: [
    { label: 'Visão geral', to: '/admin' },
    { label: 'Contas', to: '/admin/contas' },
  ],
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
  itensAdmin,
]
