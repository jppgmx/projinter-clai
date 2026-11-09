import { removerToken, requisitarApi } from './auth-http.js'

const baseApi = import.meta.env?.VITE_API_URL ?? '/api'

export function requisitarLegado(url, init, formato) {
  return requisitarApi(baseApi, url.slice('/api'.length), init, formato)
}

let sessao
let verificacao = 0

async function verificarSessao(main) {
  const atual = ++verificacao
  main.hidden = true

  try {
    const resposta = await requisitarLegado('/api/auth/me', { cache: 'no-store' })
    if (resposta.status !== 200) throw new Error('Não foi possível verificar a sessão.')
    const identidade = await resposta.json()
    if (!Number.isSafeInteger(identidade?.id) || typeof identidade.matricula !== 'string') {
      throw new Error('O servidor retornou uma resposta inesperada.')
    }
    if (atual !== verificacao) return false
    main.hidden = false
    return true
  } catch {
    if (atual === verificacao) {
      removerToken()
      location.replace('/login')
    }
    return false
  }
}

export async function iniciarPagina(iniciar) {
  if (!sessao) {
    const main = document.querySelector('main')
    window.addEventListener('pagehide', () => {
      verificacao++
      main.hidden = true
    })
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) sessao = verificarSessao(main)
    })
    sessao = verificarSessao(main)
  }
  if (await sessao) iniciar()
}
