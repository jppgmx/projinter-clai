import { guardarToken, removerToken, requisitarApi } from '../../../auth-http.js'
import { apiClient } from '../../shared/api/api-client.ts'
import { ApiError } from '../../shared/api/api-error.ts'
import { API_URL } from '../../shared/api/config.ts'

interface Identidade {
  id: number
  matricula: string
  papeisSetoriais: string[]
  role: string
}

export const sessaoQueryKey = ['sessao'] as const

export async function consultarSessao() {
  const identidade = await apiClient.get<Identidade>('/auth/me')
  if (!identidade || !Number.isSafeInteger(identidade.id) || typeof identidade.matricula !== 'string'
    || !Array.isArray(identidade.papeisSetoriais) || typeof identidade.role !== 'string') {
    throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  }
  return identidade
}

export async function entrar(matricula: string, senha: string) {
  const resposta = await apiClient.post<{ token: string; tipo: string }>('/auth/login', { matricula, senha }, false)
  if (!resposta || resposta.tipo !== 'Bearer' || typeof resposta.token !== 'string' || !resposta.token) {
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

export const avisoLogout = 'Não foi possível confirmar o encerramento no servidor. Sua sessão pode continuar válida até expirar.'

export function criarLogout(
  limparCache: () => void,
  substituirPagina: (url: string) => void,
) {
  let saindo = false

  return async function sair() {
    if (saindo) return
    saindo = true

    let confirmado = false
    try {
      const resposta = await requisitarApi(API_URL, '/auth/logout', { method: 'POST' })
      confirmado = resposta.status === 204
    } catch {
      // Uma falha no transporte também exige encerrar a sessão local.
    } finally {
      encerrarSessaoLocal(limparCache)
      substituirPagina(confirmado ? '/login' : '/login?logout=incerto')
    }
  }
}

export function encerrarSessaoLocal(limparCache: () => void) {
  removerToken()
  limparCache()
}
