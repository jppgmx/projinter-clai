import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/api-client'
import { chaveResumo } from './resumo-api'

export type Perfil = 'USER' | 'ADMIN'
export type EdicaoConta = { role: Perfil; papeisSetoriais: string[] }
export type CriacaoConta = EdicaoConta & { matricula: string; senha: string }
export type Conta = EdicaoConta & { id: number; matricula: string; ativa: boolean }

export type ContaListada = Conta & { ultimoAcessoEm: string | null }

export type SessaoConta = {
  id: string
  criadaEm: string
  ultimaAtividadeEm: string
  ativa: boolean
}

export type FiltrosContas = {
  busca: string
  role: Perfil | ''
  ativa: '' | 'true' | 'false'
  pagina: number
  tamanho: number
}

type PaginaContas = Pick<FiltrosContas, 'pagina' | 'tamanho'> & {
  conteudo: ContaListada[]
  total: number
}

const rota = '/admin/contas'
const chaveContas = ['admin', 'contas'] as const
const chaveSessoes = (id: number) => ['admin', 'sessoes', id] as const

export function listarContas(filtros: FiltrosContas, signal?: AbortSignal) {
  const params = new URLSearchParams({
    busca: filtros.busca,
    role: filtros.role,
    ativa: filtros.ativa,
    pagina: String(filtros.pagina),
    tamanho: String(filtros.tamanho),
  })
  return apiClient.get<PaginaContas>(`${rota}?${params}`, { signal })
}

export function criarConta(dados: CriacaoConta) {
  return apiClient.post<Conta>(rota, dados)
}

export function editarConta({ id, dados }: { id: number; dados: EdicaoConta }) {
  return apiClient.put<Conta>(`${rota}/${id}`, dados)
}

export function ativarConta(id: number) {
  return apiClient.patch<Conta>(`${rota}/${id}/ativar`)
}

export function desativarConta(id: number) {
  return apiClient.patch<Conta>(`${rota}/${id}/desativar`)
}

export function listarSessoes(id: number, signal?: AbortSignal) {
  return apiClient.get<SessaoConta[]>(`${rota}/${id}/sessoes`, { signal })
}

export function encerrarSessao(id: number, sessaoId: string) {
  return apiClient.delete(`${rota}/${id}/sessoes/${encodeURIComponent(sessaoId)}`)
}

export function encerrarTodasSessoes(id: number) {
  return apiClient.delete(`${rota}/${id}/sessoes`)
}

export function redefinirSenha(id: number, novaSenha: string) {
  return apiClient.put<void>(`${rota}/${id}/senha`, { novaSenha })
}

export function useSessoesConta(id: number) {
  return useQuery({
    queryKey: chaveSessoes(id),
    queryFn: ({ signal }) => listarSessoes(id, signal),
  })
}

export function useMutacoesSessoes(id: number) {
  const client = useQueryClient()
  const onSuccess = () => Promise.all([
    client.invalidateQueries({ queryKey: chaveSessoes(id) }),
    client.invalidateQueries({ queryKey: chaveResumo }),
  ])
  return {
    encerrar: useMutation({ mutationFn: (sessaoId: string) => encerrarSessao(id, sessaoId), onSuccess }),
    encerrarTodas: useMutation({ mutationFn: () => encerrarTodasSessoes(id), onSuccess }),
  }
}

export function useRedefinirSenha(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (novaSenha: string) => redefinirSenha(id, novaSenha),
    gcTime: 0,
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: chaveSessoes(id) }),
      client.invalidateQueries({ queryKey: chaveResumo }),
    ]),
  })
}

export function useContas(filtros: FiltrosContas) {
  return useQuery({
    queryKey: [...chaveContas, filtros],
    queryFn: ({ signal }) => listarContas(filtros, signal),
  })
}

export function useMutacoesContas() {
  const client = useQueryClient()
  const atualizarContas = () => Promise.all([
    client.invalidateQueries({ queryKey: chaveContas }),
    client.invalidateQueries({ queryKey: chaveResumo }),
  ])
  const atualizarContaESessoes = (id: number) => Promise.all([
    atualizarContas(),
    client.invalidateQueries({ queryKey: chaveSessoes(id) }),
  ])
  return {
    criar: useMutation({ mutationFn: criarConta, onSuccess: atualizarContas, gcTime: 0 }),
    editar: useMutation({ mutationFn: editarConta, onSuccess: (_, { id }) => atualizarContaESessoes(id) }),
    ativar: useMutation({ mutationFn: ativarConta, onSuccess: (_, id) => atualizarContaESessoes(id) }),
    desativar: useMutation({ mutationFn: desativarConta, onSuccess: (_, id) => atualizarContaESessoes(id) }),
  }
}
