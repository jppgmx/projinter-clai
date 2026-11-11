import { removerToken, requisitarApi } from './auth-http.js'

export const avisoLogout = 'Não foi possível confirmar o encerramento no servidor. Sua sessão pode continuar válida até expirar.'

export function encerrarSessaoLocal(limparCache = () => {}) {
  removerToken()
  limparCache()
}

export function criarLogout(baseApi, limparCache, substituirPagina) {
  let saindo = false

  return async function sair() {
    if (saindo) return
    saindo = true
    let confirmado = false
    try {
      const resposta = await requisitarApi(baseApi, '/auth/logout', { method: 'POST' })
      confirmado = resposta.status === 204
    } catch {
      // A saída local não confirma a revogação no servidor.
    } finally {
      encerrarSessaoLocal(limparCache)
      substituirPagina(confirmado ? '/login' : '/login?logout=incerto')
    }
  }
}
