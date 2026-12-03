import { queryOptions } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/api-client'
import { acessoNegado } from '@/shared/api/api-error'
import type { DadosPlanoAcao, PlanoAcao } from './types'

const caminho = '/planos-acao'

export const planosAcaoApi = {
  listar: () => apiClient.get<PlanoAcao[]>(caminho),
  criar: (idEstudoCaso: number, dados: DadosPlanoAcao) =>
    apiClient.post<PlanoAcao>(caminho, { idEstudoCaso, dados }),
  editar: (id: number, dados: DadosPlanoAcao) =>
    apiClient.put<PlanoAcao>(`${caminho}/${id}`, dados),
  excluir: (id: number) => apiClient.delete(`${caminho}/${id}`),
}

export const planosAcaoQuery = queryOptions({
  queryKey: ['planos-acao'],
  queryFn: planosAcaoApi.listar,
  throwOnError: (erro: Error) => acessoNegado(erro),
})
