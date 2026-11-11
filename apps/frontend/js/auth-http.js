const tokenKey = 'clai.auth.token'

export function guardarToken(token) {
  sessionStorage.setItem(tokenKey, token)
}

export function removerToken() {
  sessionStorage.removeItem(tokenKey)
}

export function aoInvalidarSessao(ouvinte) {
  window.addEventListener('clai:sessao-invalida', ouvinte)
  return () => window.removeEventListener('clai:sessao-invalida', ouvinte)
}

export class RespostaInesperada extends Error {}

export async function requisitarApi(base, caminho, init, formato = 'json', autenticado = true) {
  const headers = new Headers(init?.headers)
  headers.delete('Authorization')
  const token = autenticado ? sessionStorage.getItem(tokenKey) : null
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (formato === 'json') headers.set('Accept', 'application/json')

  const response = await fetch(`${base.replace(/\/$/, '')}${caminho}`, {
    ...init,
    headers,
    redirect: 'manual',
  })

  // Uma resposta antiga não deve encerrar uma sessão iniciada depois dela.
  if (autenticado && caminho !== '/auth/logout' && response.status === 401
    && sessionStorage.getItem(tokenKey) === token) {
    removerToken()
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('clai:sessao-invalida'))
  }

  const tipo = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (response.type === 'opaqueredirect' || (response.status >= 300 && response.status < 400)
    || (response.ok && response.status !== 204 && (
      formato === 'json'
        ? tipo !== 'application/json' && !tipo?.endsWith('+json')
        : !tipo || tipo === 'text/html' || tipo === 'application/xhtml+xml'
    ))) {
    throw new RespostaInesperada('O servidor retornou uma resposta inesperada.')
  }

  return response
}
