import { useQuery } from '@tanstack/react-query'

import {
  apiClient,
  ApiError,
  API_URL,
  guardarToken,
  removerToken,
  requisitarApi,
} from './api-client'
import type { Identidade } from '@/types/auth'

export type { Identidade } from '@/types/auth'

export const sessaoQueryKey = ['sessao'] as const

export const avisoLogout =
  'Não foi possível confirmar o encerramento no servidor. Sua sessão pode continuar válida até expirar.'

export const avisoSessaoExpirada =
  'Sua sessão expirou ou foi encerrada. Faça login novamente para continuar.'

export function encerrarSessaoLocal(limparCache: () => void = () => {}): void {
  removerToken()
  limparCache()
}

export function criarLogout(
  limparCache: () => void,
  substituirPagina: (url: string) => void,
): () => Promise<void> {
  let saindo = false

  return async function executarLogout() {
    if (saindo) return
    saindo = true
    let confirmado = false
    try {
      const resposta = await requisitarApi(API_URL, '/auth/logout', { method: 'POST' })
      confirmado = resposta.status === 204
    } catch {
      // A saída local não confirma a revogação no servidor.
    } finally {
      encerrarSessaoLocal(limparCache)
      saindo = false
      substituirPagina(confirmado ? '/login' : '/login?logout=incerto')
    }
  }
}

export async function consultarSessao(automatica = false) {
  const init: RequestInit | undefined = automatica
    ? { headers: { 'X-Session-Check': 'true' } }
    : undefined
  const identidade = await apiClient.get<Identidade>('/auth/me', init)
  if (
    !identidade ||
    !Number.isSafeInteger(identidade.id) ||
    typeof identidade.matricula !== 'string' ||
    !Array.isArray(identidade.papeisSetoriais) ||
    typeof identidade.role !== 'string'
  ) {
    throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  }
  return identidade
}

export async function entrar(matricula: string, senha: string) {
  const resposta = await apiClient.post<{ token: string; tipo: string }>(
    '/auth/login',
    { matricula, senha },
    false,
  )
  if (
    !resposta ||
    resposta.tipo !== 'Bearer' ||
    typeof resposta.token !== 'string' ||
    !resposta.token
  ) {
    throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  }

  guardarToken(resposta.token)
  try {
    return await consultarSessao()
  } catch (error) {
    removerToken()
    if (error instanceof ApiError && error.status === 401) {
      throw new ApiError('Não foi possível confirmar a sessão. Tente novamente.', null)
    }
    throw error
  }
}

export async function sair() {
  try {
    await apiClient.post<void>('/auth/logout')
  } finally {
    removerToken()
  }
}

/** Identidade da sessão atual, lida do cache. Retorna undefined se não houver sessão. */
export function useSessao(): Identidade | undefined {
  const { data } = useQuery<Identidade>({
    queryKey: sessaoQueryKey,
    queryFn: () => consultarSessao(),
    enabled: false,
    staleTime: Infinity,
  })
  return data
}