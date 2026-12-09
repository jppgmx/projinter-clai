import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderResult } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router-dom'
import type { Identidade } from '@/types/auth'

export function criarQueryClientTeste(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

export function renderizarComRotas(
  routes: RouteObject[],
  initialEntries: string[] = ['/'],
  queryClient: QueryClient = criarQueryClientTeste(),
): RenderResult & { queryClient: QueryClient; router: ReturnType<typeof createMemoryRouter> } {
  const router = createMemoryRouter(routes, { initialEntries })
  const resultado = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { ...resultado, queryClient, router }
}

export function renderizarComponente(
  ui: ReactNode,
  initialEntries: string[] = ['/'],
  path = '/',
  queryClient: QueryClient = criarQueryClientTeste(),
) {
  return renderizarComRotas([{ path, element: ui }], initialEntries, queryClient)
}

/** Identidade usada nos testes. O valor de `role` é só um texto de teste: os valores reais do backend ainda não foram confirmados. */
export const identidadeTeste: Identidade = {
  id: 7,
  matricula: 'func.teste',
  papeisSetoriais: [],
  role: 'TESTE',
}
