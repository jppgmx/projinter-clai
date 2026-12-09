/** URL base da API. Em dev, "/api" passa pelo proxy do Vite (sem CORS). */
export const API_URL: string = import.meta.env?.VITE_API_URL ?? '/api'

/** Tipo unico de erro do front. */
export class ApiError extends Error {
  readonly status: number | null
  /** Erros por campo devolvidos pelo Spring em 400: { campo: mensagem } */
  readonly campos?: Record<string, string>

  constructor(message: string, status: number | null, campos?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.campos = campos
  }
}

export function acessoNegado(erro: unknown): boolean {
  return erro instanceof ApiError && erro.status === 403
}

const TOKEN_KEY = 'clai.auth.token'
const EVENTO_SESSAO_INVALIDA = 'clai:sessao-invalida'

export function guardarToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function removerToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

export function possuiToken(): boolean {
  return Boolean(sessionStorage.getItem(TOKEN_KEY))
}

export function aoInvalidarSessao(ouvinte: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(EVENTO_SESSAO_INVALIDA, ouvinte)
  return () => window.removeEventListener(EVENTO_SESSAO_INVALIDA, ouvinte)
}

export class RespostaInesperada extends Error {}

export async function requisitarApi(
  base: string,
  caminho: string,
  init?: RequestInit,
  formato: 'json' | 'binario' = 'json',
  autenticado = true,
): Promise<Response> {
  const headers = new Headers(init?.headers)
  headers.delete('Authorization')
  const token = autenticado ? sessionStorage.getItem(TOKEN_KEY) : null
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (formato === 'json') headers.set('Accept', 'application/json, application/problem+json')

  const response = await fetch(`${base.replace(/\/$/, '')}${caminho}`, {
    ...init,
    headers,
    redirect: 'manual',
  })

  // Uma resposta antiga não deve encerrar uma sessão iniciada depois dela.
  if (
    autenticado &&
    caminho !== '/auth/logout' &&
    response.status === 401 &&
    token !== null &&
    sessionStorage.getItem(TOKEN_KEY) === token
  ) {
    removerToken()
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(EVENTO_SESSAO_INVALIDA))
    }
  }

  const tipo = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (
    response.type === 'opaqueredirect' ||
    (response.status >= 300 && response.status < 400) ||
    (response.ok &&
      response.status !== 204 &&
      (formato === 'json'
        ? tipo !== 'application/json' && !tipo?.endsWith('+json')
        : !tipo || tipo === 'text/html' || tipo === 'application/xhtml+xml'))
  ) {
    throw new RespostaInesperada('O servidor retornou uma resposta inesperada.')
  }

  return response
}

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