import { queryOptions } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import { acessoNegado } from '@/services/apiError'
const caminho = '/planos-acao'
export const planosAcaoApi = {
  listar: () => apiClient.get(caminho),
  criar: (idEstudoCaso, dados) => apiClient.post(caminho, { idEstudoCaso, dados }),
  editar: (id, dados) => apiClient.put(`${caminho}/${id}`, dados),
  excluir: (id) => apiClient.delete(`${caminho}/${id}`),
}
export const planosAcaoQuery = queryOptions({
  queryKey: ['planos-acao'],
  queryFn: planosAcaoApi.listar,
  throwOnError: (erro) => acessoNegado(erro),
})
