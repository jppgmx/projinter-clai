import { requisitarApi, RespostaInesperada } from './auth-http.ts'
import { API_URL } from './config.ts'
import { ApiError } from './api-error.ts'

const DEFAULT_ERROR_MESSAGE = 'Não foi possível concluir a operação. Tente novamente.'

async function extrairErro(response: Response, fallback = DEFAULT_ERROR_MESSAGE): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null)
  let message = fallback
  let campos: Record<string, string> | undefined
  if (typeof body === 'object' && body !== null) {
    if ('detail' in body && typeof body.detail === 'string' && body.detail.trim()) {
      message = body.detail
    } else if ('title' in body && typeof body.title === 'string' && body.title.trim()) {
      message = body.title
    }
    if ('campos' in body && typeof body.campos === 'object' && body.campos !== null) {
      campos = body.campos as Record<string, string>
    }
  }
  return new ApiError(message, response.status, campos)
}

async function request<T>(path: string, init?: RequestInit, autenticado = true): Promise<T> {
  let response: Response
  try {
    response = await requisitarApi(API_URL, path, init, 'json', autenticado)
  } catch (error) {
    if (error instanceof RespostaInesperada) throw new ApiError(error.message, null)
    throw new ApiError('Sem conexão com o servidor.', 0)
  }

  if (!response.ok) {
    throw await extrairErro(response)
  }

  if (response.status === 204) return undefined as T
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('O servidor retornou uma resposta inesperada.', null)
  }
}

async function requestBlob(path: string, init?: RequestInit): Promise<Blob> {
  let response: Response
  try {
    response = await requisitarApi(API_URL, path, init, 'binario', true)
  } catch (error) {
    if (error instanceof RespostaInesperada) throw new ApiError(error.message, null)
    throw new ApiError('Sem conexão com o servidor.', 0)
  }

  if (!response.ok || response.status === 204) {
    throw await extrairErro(response, 'Não foi possível abrir o documento.')
  }

  return await response.blob()
}

const jsonHeaders = { 'Content-Type': 'application/json' }

/** Cliente HTTP único dos componentes React (compatível com ProblemDetail RFC 9457). */
export const apiClient = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, init),
  post: <T>(path: string, body?: unknown, autenticado = true) =>
    request<T>(
      path,
      body === undefined
        ? { method: 'POST' }
        : { method: 'POST', headers: jsonHeaders, body: JSON.stringify(body) },
      autenticado,
    ),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(
      path,
      body === undefined
        ? { method: 'PATCH' }
        : { method: 'PATCH', headers: jsonHeaders, body: JSON.stringify(body) },
    ),
  delete: (path: string) => request<void>(path, { method: 'DELETE' }),
  postMultipart: <T>(path: string, formData: FormData) =>
    request<T>(path, { method: 'POST', body: formData }),
  getBlob: (path: string) => requestBlob(path),
}
