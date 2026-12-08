import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

import { acessoNegado } from '@/utils/api-client'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: {
      queries: { retry: (falhas, erro) => falhas < 1 && !acessoNegado(erro), refetchOnWindowFocus: false, throwOnError: acessoNegado },
      mutations: { throwOnError: acessoNegado },
    } }),
  )
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
