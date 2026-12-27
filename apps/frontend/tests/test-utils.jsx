import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, } from '@testing-library/react'

import { createMemoryRouter, RouterProvider, } from 'react-router-dom'

export function criarQueryClientTeste() {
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
  routes,
  initialEntries = ['/'],
  queryClient = criarQueryClientTeste(),
) {
  const router = createMemoryRouter(routes, { initialEntries })
  const resultado = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { ...resultado, queryClient, router }
}

export function renderizarComponente(
  ui,
  initialEntries = ['/'],
  path = '/',
  queryClient = criarQueryClientTeste(),
) {
  return renderizarComRotas([{ path, element: ui }], initialEntries, queryClient)
}
