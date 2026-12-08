import type { Conta, CriacaoConta, EdicaoConta, FiltrosContas, PaginaContas, SessaoConta } from '@/types/admin'
import { apiClient } from '@/utils/api-client'

const caminho = '/admin/contas'

export function listarContas({ busca, role, ativa, pagina = 0, tamanho = 20 }: FiltrosContas = {}, signal?: AbortSignal) {
  const params = new URLSearchParams({ pagina: String(pagina), tamanho: String(tamanho) })
  if (busca?.trim()) params.set('busca', busca.trim())
  if (role) params.set('role', role)
  if (ativa !== undefined) params.set('ativa', String(ativa))
  return apiClient.get<PaginaContas>(`${caminho}?${params}`, { signal })
}

export const criarConta = (dados: CriacaoConta) => apiClient.post<Conta>(caminho, dados)
export const editarConta = (id: number, dados: EdicaoConta) => apiClient.put<Conta>(`${caminho}/${id}`, dados)
export const alterarStatusConta = (id: number, ativa: boolean) =>
  apiClient.patch<Conta>(`${caminho}/${id}/${ativa ? 'ativar' : 'desativar'}`)
export const listarSessoes = (id: number, signal?: AbortSignal) =>
  apiClient.get<SessaoConta[]>(`${caminho}/${id}/sessoes`, { signal })
export const revogarSessoes = (id: number, sessaoId?: string) =>
  apiClient.delete(`${caminho}/${id}/sessoes${sessaoId === undefined ? '' : `/${encodeURIComponent(sessaoId)}`}`)
export const redefinirSenha = (id: number, novaSenha: string) =>
  apiClient.put<void>(`${caminho}/${id}/senha`, { novaSenha })
