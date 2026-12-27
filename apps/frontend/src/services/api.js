import { ApiError } from '@/services/apiError'
import { API_URL } from '@/services/config'

const MENSAGEM_PADRAO = 'Não foi possível concluir a operação. Tente novamente.'
const MENSAGEM_INESPERADA = 'O servidor retornou uma resposta inesperada.'
const TOKEN_KEY = 'clai.auth.token'
const EVENTO_SESSAO_INVALIDA = 'clai:sessao-invalida'

export const guardarToken = (token) => sessionStorage.setItem(TOKEN_KEY, token)
export const removerToken = () => sessionStorage.removeItem(TOKEN_KEY)
export const possuiToken = () => Boolean(sessionStorage.getItem(TOKEN_KEY))

export function aoInvalidarSessao(ouvinte) {
  window.addEventListener(EVENTO_SESSAO_INVALIDA, ouvinte)
  return () => window.removeEventListener(EVENTO_SESSAO_INVALIDA, ouvinte)
}

async function extrairErro(response, fallback = MENSAGEM_PADRAO) {
  const body = await response.json().catch(() => null)
  let message = fallback
  let campos
  if (typeof body === 'object' && body !== null) {
    if (typeof body.detail === 'string' && body.detail.trim()) message = body.detail
    else if (typeof body.title === 'string' && body.title.trim()) message = body.title
    if (typeof body.campos === 'object' && body.campos !== null) campos = body.campos
  }
  return new ApiError(message, response.status, campos)
}

async function transportar(path, init, binario = false, autenticado = true) {
  const headers = new Headers(init?.headers)
  if (!binario) headers.set('Accept', 'application/json, application/problem+json')
  const token = autenticado ? sessionStorage.getItem(TOKEN_KEY) : null
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_URL.replace(/\/$/, '')}${path}`, {
      ...init,
      headers,
      redirect: 'manual',
    })
  } catch {
    throw new ApiError('Sem conexão com o servidor.', 0)
  }

  // Sessão expirada: uma resposta antiga não encerra uma sessão iniciada depois dela.
  if (
    response.status === 401 &&
    path !== '/auth/logout' &&
    token &&
    sessionStorage.getItem(TOKEN_KEY) === token
  ) {
    removerToken()
    window.dispatchEvent(new Event(EVENTO_SESSAO_INVALIDA))
  }

  const tipo = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  const tipoErrado = binario
    ? !tipo || tipo === 'text/html'
    : tipo !== 'application/json' && !tipo?.endsWith('+json')
  if (
    response.type === 'opaqueredirect' ||
    (response.status >= 300 && response.status < 400) ||
    (response.ok && response.status !== 204 && tipoErrado)
  ) {
    throw new ApiError(MENSAGEM_INESPERADA, null)
  }
  return response
}

async function request(path, init, autenticado = true) {
  const response = await transportar(path, init, false, autenticado)
  if (!response.ok) throw await extrairErro(response)
  if (response.status === 204) return undefined
  try {
    return await response.json()
  } catch {
    throw new ApiError(MENSAGEM_INESPERADA, null)
  }
}

async function requestBlob(path) {
  const response = await transportar(path, undefined, true)
  if (!response.ok || response.status === 204) {
    throw await extrairErro(response, 'Não foi possível abrir o documento.')
  }
  return response.blob()
}

const jsonHeaders = { 'Content-Type': 'application/json' }

/** Cliente HTTP único dos componentes React (compatível com ProblemDetail RFC 9457). */
export const apiClient = {
  get: (path, init) => request(path, init),
  post: (path, body, autenticado = true) =>
    request(
      path,
      body === undefined
        ? { method: 'POST' }
        : { method: 'POST', headers: jsonHeaders, body: JSON.stringify(body) },
      autenticado,
    ),
  put: (path, body) =>
    request(path, { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(body) }),
  patch: (path, body) =>
    request(
      path,
      body === undefined
        ? { method: 'PATCH' }
        : { method: 'PATCH', headers: jsonHeaders, body: JSON.stringify(body) },
    ),
  delete: (path) => request(path, { method: 'DELETE' }),
  postMultipart: (path, formData) => request(path, { method: 'POST', body: formData }),
  getBlob: (path) => requestBlob(path),
}