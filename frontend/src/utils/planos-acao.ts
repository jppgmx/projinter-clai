import type { DadosPlano, NovoPlanoAcao, PlanoAcao } from '@/types/planos-acao'
import { ApiError, apiClient } from '@/utils/api-client'

const caminho = '/planos-acao'

async function tratarEdicao<T>(operacao: Promise<T>, mensagem404: string): Promise<T> {
  try {
    return await operacao
  } catch (erro) {
    if (!(erro instanceof ApiError)) throw erro
    const campos = erro.campos && Object.fromEntries(
      Object.entries(erro.campos).map(([chave, mensagem]) => [chave.replace(/^dados\./, ''), mensagem]),
    )
    throw new ApiError(erro.status === 404 ? mensagem404 : erro.message, erro.status, campos)
  }
}

export const listarPlanos = () => apiClient.get<PlanoAcao[]>(caminho)
export const criarPlano = (novo: NovoPlanoAcao) =>
  tratarEdicao(apiClient.post<PlanoAcao>(caminho, novo), 'Estudo de caso não encontrado.')
export const atualizarPlano = (id: number, dados: DadosPlano) =>
  tratarEdicao(apiClient.put<PlanoAcao>(`${caminho}/${id}`, dados), 'Plano de ação não encontrado.')
export const excluirPlano = (id: number) =>
  tratarEdicao(apiClient.delete(`${caminho}/${id}`), 'Plano de ação não encontrado.')
