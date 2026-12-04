import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/api-client'

export type ResumoAdmin = {
  contas: { total: number; ativas: number; inativas: number; administradores: number }
  sessoesAtivas: number
  estudantes: { total: number }
  estudosCaso: { total: number; porSituacao: { situacao: string; total: number }[] }
  planosAcao: { total: number }
}

export const chaveResumo = ['admin', 'resumo'] as const

export function consultarResumo(signal?: AbortSignal) {
  return apiClient.get<ResumoAdmin>('/admin/resumo', { signal })
}

export function useResumoAdmin() {
  return useQuery({
    queryKey: chaveResumo,
    queryFn: ({ signal }) => consultarResumo(signal),
  })
}
