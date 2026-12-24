import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import { chaveResumo } from '@/services/resumoService'
const rota = '/admin/contas'
const chaveContas = ['admin', 'contas']
const chaveSessoes = (id) => ['admin', 'sessoes', id]
export function listarContas(filtros, signal) {
  const params = new URLSearchParams({
    busca: filtros.busca,
    role: filtros.role,
    ativa: filtros.ativa,
    pagina: String(filtros.pagina),
    tamanho: String(filtros.tamanho),
  })
  return apiClient.get(`${rota}?${params}`, { signal })
}
export function criarConta(dados) {
  return apiClient.post(rota, dados)
}
export function editarConta({ id, dados }) {
  return apiClient.put(`${rota}/${id}`, dados)
}
export function ativarConta(id) {
  return apiClient.patch(`${rota}/${id}/ativar`)
}
export function desativarConta(id) {
  return apiClient.patch(`${rota}/${id}/desativar`)
}
export function listarSessoes(id, signal) {
  return apiClient.get(`${rota}/${id}/sessoes`, { signal })
}
export function encerrarSessao(id, sessaoId) {
  return apiClient.delete(`${rota}/${id}/sessoes/${encodeURIComponent(sessaoId)}`)
}
export function encerrarTodasSessoes(id) {
  return apiClient.delete(`${rota}/${id}/sessoes`)
}
export function redefinirSenha(id, novaSenha) {
  return apiClient.put(`${rota}/${id}/senha`, { novaSenha })
}
export function useSessoesConta(id) {
  return useQuery({
    queryKey: chaveSessoes(id),
    queryFn: ({ signal }) => listarSessoes(id, signal),
  })
}
export function useMutacoesSessoes(id) {
  const client = useQueryClient()
  const onSuccess = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: chaveSessoes(id) }),
      client.invalidateQueries({ queryKey: chaveResumo }),
    ])
  return {
    encerrar: useMutation({ mutationFn: (sessaoId) => encerrarSessao(id, sessaoId), onSuccess }),
    encerrarTodas: useMutation({ mutationFn: () => encerrarTodasSessoes(id), onSuccess }),
  }
}
export function useRedefinirSenha(id) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (novaSenha) => redefinirSenha(id, novaSenha),
    gcTime: 0,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: chaveSessoes(id) }),
        client.invalidateQueries({ queryKey: chaveResumo }),
      ]),
  })
}
export function useContas(filtros) {
  return useQuery({
    queryKey: [...chaveContas, filtros],
    queryFn: ({ signal }) => listarContas(filtros, signal),
  })
}
export function useMutacoesContas() {
  const client = useQueryClient()
  const atualizarContas = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: chaveContas }),
      client.invalidateQueries({ queryKey: chaveResumo }),
    ])
  const atualizarContaESessoes = (id) =>
    Promise.all([atualizarContas(), client.invalidateQueries({ queryKey: chaveSessoes(id) })])
  return {
    criar: useMutation({ mutationFn: criarConta, onSuccess: atualizarContas, gcTime: 0 }),
    editar: useMutation({
      mutationFn: editarConta,
      onSuccess: (_, { id }) => atualizarContaESessoes(id),
    }),
    ativar: useMutation({
      mutationFn: ativarConta,
      onSuccess: (_, id) => atualizarContaESessoes(id),
    }),
    desativar: useMutation({
      mutationFn: desativarConta,
      onSuccess: (_, id) => atualizarContaESessoes(id),
    }),
  }
}
