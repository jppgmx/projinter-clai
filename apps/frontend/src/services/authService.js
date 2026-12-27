import { useQuery } from '@tanstack/react-query'
import { apiClient, guardarToken, removerToken } from '@/services/api'
import { ApiError } from '@/services/apiError'

export const sessaoQueryKey = ['sessao']
export const avisoLogout =
  'Não foi possível confirmar o encerramento no servidor. Sua sessão pode continuar válida até expirar.'
export const avisoSessaoExpirada =
  'Sua sessão expirou ou foi encerrada. Faça login novamente para continuar.'

/** automatica = true não renova o tempo de inatividade da sessão no servidor. */
export async function consultarSessao(automatica = false) {
  const identidade = await apiClient.get(
    '/auth/me',
    automatica ? { headers: { 'X-Session-Check': 'true' } } : undefined,
  )
  if (!identidade?.matricula) throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  return identidade
}

export async function entrar(matricula, senha) {
  const resposta = await apiClient.post('/auth/login', { matricula, senha }, false)
  if (!resposta?.token) throw new ApiError('O servidor retornou uma resposta inesperada.', null)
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

/** Devolve true quando o servidor confirmou o encerramento. */
export async function sair() {
  try {
    await apiClient.post('/auth/logout')
    return true
  } catch {
    return false
  } finally {
    removerToken()
  }
}

export function useSessao() {
  return useQuery({
    queryKey: sessaoQueryKey,
    queryFn: () => consultarSessao(),
    staleTime: Infinity,
  }).data
}
