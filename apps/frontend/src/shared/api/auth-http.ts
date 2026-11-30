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
