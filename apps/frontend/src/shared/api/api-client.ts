import { requisitarApi, RespostaInesperada } from '../../../js/auth-http.js'
import { API_URL } from './config.ts'
import { ApiError } from './api-error.ts'

const DEFAULT_ERROR_MESSAGE = 'Não foi possível concluir a operação. Tente novamente.'

async function request<T>(path: string, init?: RequestInit, autenticado = true): Promise<T> {
  let response: Response
  try {
    response = await requisitarApi(API_URL, path, init, 'json', autenticado)
  } catch (error) {
    if (error instanceof RespostaInesperada) throw new ApiError(error.message, null)
    throw new ApiError('Sem conexão com o servidor.', 0)
  }

  if (!response.ok) {
    // O Spring do CLAI responde { erro: string, campos?: { campo: mensagem } }
    const body: unknown = await response.json().catch(() => null)
    let message = DEFAULT_ERROR_MESSAGE
    let campos: Record<string, string> | undefined
    if (typeof body === 'object' && body !== null) {
      if ('erro' in body && typeof body.erro === 'string') message = body.erro
      if ('campos' in body && typeof body.campos === 'object' && body.campos !== null) {
        campos = body.campos as Record<string, string>
      }
    }
    throw new ApiError(message, response.status, campos)
  }

  if (response.status === 204) return undefined as T
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  }
}

const jsonHeaders = { 'Content-Type': 'application/json' }

/** Cliente HTTP dos componentes React. */
export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown, autenticado = true) =>
    request<T>(path, { method: 'POST', headers: jsonHeaders, body: JSON.stringify(body) }, autenticado),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(body) }),
}
