import { requisitarApi } from './auth-http.js'

const baseApi = import.meta.env?.VITE_API_URL ?? '/api'

export function requisitarLegado(url, init, formato) {
  return requisitarApi(baseApi, url.slice('/api'.length), init, formato)
}

async function verificarSessao() {
  const main = document.querySelector('main')
  main.hidden = true

  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  status.textContent = 'Verificando sessão…'
  main.before(status)

  try {
    const resposta = await requisitarLegado('/api/auth/me', { cache: 'no-store' })
    if (resposta.status === 401) {
      location.replace('/login')
      return false
    }
    if (resposta.status === 403) throw new Error('Acesso negado.')
    if (!resposta.ok) throw new Error('Não foi possível verificar a sessão.')
    const identidade = await resposta.json()
    if (!Number.isSafeInteger(identidade?.id) || typeof identidade.matricula !== 'string') {
      throw new Error('O servidor retornou uma resposta inesperada.')
    }
    status.remove()
    main.hidden = false
    return true
  } catch (erro) {
    status.setAttribute('role', 'alert')
    status.textContent = erro instanceof TypeError ? 'Sem conexão com o servidor.' : erro.message
    const tentar = document.createElement('button')
    tentar.type = 'button'
    tentar.textContent = 'Tentar novamente'
    tentar.addEventListener('click', () => location.reload())
    status.after(tentar)
    return false
  }
}

let sessao

export async function iniciarPagina(iniciar) {
  sessao ??= verificarSessao()
  if (await sessao) iniciar()
}
