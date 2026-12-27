import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
export const chaveResumo = ['admin', 'resumo']
export function consultarResumo(signal) {
  return apiClient.get('/admin/resumo', { signal })
}
export function useResumoAdmin() {
  return useQuery({
    queryKey: chaveResumo,
    queryFn: ({ signal }) => consultarResumo(signal),
  })
}
