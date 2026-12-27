import { queryOptions } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/api-client'
import { acessoNegado } from '@/shared/api/api-error'
import type { CriacaoPei, DadosPei, PaginaPeis, Pei } from './types'

const caminho = (id: string) => `/peis/${encodeURIComponent(id)}`

export const peisApi = {
  listar: (filtros: URLSearchParams) => apiClient.get<PaginaPeis>(`/peis?${filtros}`),
  criar: (pedido: CriacaoPei) => apiClient.post<Pei>('/peis', pedido),
  consultar: (id: string) => apiClient.get<Pei>(caminho(id)),
  editar: (id: string, dados: Partial<DadosPei>) => apiClient.put<Pei>(caminho(id), dados),
  arquivar: (id: string) => apiClient.delete(caminho(id)),
  ativar: (id: string) => apiClient.patch<Pei>(`${caminho(id)}/ativar`),
}

export const consultaPei = (id: string) => queryOptions({
  queryKey: ['peis', 'detalhes', id],
  queryFn: () => peisApi.consultar(id),
  throwOnError: (erro: Error) => acessoNegado(erro),
  retry: false,
})
