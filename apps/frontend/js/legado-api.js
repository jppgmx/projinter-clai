import { aoInvalidarSessao, removerToken, requisitarApi } from './auth-http.js'
import { criarLogout } from './auth-session.js'

const baseApi = import.meta.env?.VITE_API_URL ?? '/api'

export function requisitarLegado(url, init, formato) {
  return requisitarApi(baseApi, url.slice('/api'.length), init, formato)
}

let sessao
let main
let verificacao = 0
let redirecionando = false
let mensagem
let tentar
const inicializadores = new Set()
const executados = new Set()

function limparMensagem() {
  mensagem?.remove()
  tentar?.remove()
  mensagem = undefined
  tentar = undefined
}

function limparConteudo() {
  if (!main) return
  main.hidden = true
  main.replaceChildren()
}

function invalidar() {
  if (redirecionando) return
  redirecionando = true
  verificacao++
  removerToken()
  limparConteudo()
  limparMensagem()
  location.replace('/login')
}

async function verificarSessao() {
  const atual = ++verificacao
  main.hidden = true
  limparMensagem()
  const status = document.createElement('p')
  mensagem = status
  status.setAttribute('role', 'status')
  status.textContent = 'Verificando sessão…'
  main.before(status)

  try {
    const resposta = await requisitarLegado('/api/auth/me', { cache: 'no-store' })
    if (atual !== verificacao) return false
    if (resposta.status === 401) {
      invalidar()
      return false
    }
    if (!resposta.ok) {
      throw new Error(resposta.status === 403 ? 'Acesso negado.' : 'Não foi possível verificar a sessão. Tente novamente.')
    }
    const identidade = await resposta.json()
    if (!Number.isSafeInteger(identidade?.id) || typeof identidade.matricula !== 'string') {
      throw new Error('O servidor retornou uma resposta inesperada.')
    }
    if (atual !== verificacao) return false
    limparMensagem()
    main.hidden = false
    return true
  } catch (erro) {
    if (atual !== verificacao) return false
    status.setAttribute('role', 'alert')
    status.textContent = erro instanceof TypeError ? 'Sem conexão com o servidor. Tente novamente.' : erro.message
    tentar = document.createElement('button')
    tentar.type = 'button'
    tentar.textContent = 'Tentar novamente'
    tentar.addEventListener('click', revalidar)
    status.after(tentar)
    return false
  }
}

function executarInicializadores() {
  for (const iniciar of inicializadores) {
    if (executados.has(iniciar)) continue
    executados.add(iniciar)
    iniciar()
  }
}

function revalidar() {
  if (redirecionando) return
  sessao = verificarSessao()
  void sessao.then(valida => { if (valida) executarInicializadores() })
}

export async function iniciarPagina(iniciar) {
  inicializadores.add(iniciar)
  if (!sessao) {
    main = document.querySelector('main')
    aoInvalidarSessao(invalidar)
    window.addEventListener('pagehide', () => {
      verificacao++
      main.hidden = true
    })
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) revalidar()
    })
    window.addEventListener('focus', revalidar)
    revalidar()
  }
  if (await sessao) executarInicializadores()
}

export function criarBotaoSair() {
  const botao = document.createElement('button')
  botao.type = 'button'
  botao.className = 'nav-link logout-button'
  botao.textContent = 'Sair'
  const sair = criarLogout(baseApi, () => {
    verificacao++
    limparConteudo()
    limparMensagem()
  }, (url) => {
    redirecionando = true
    location.replace(url)
  })
  botao.addEventListener('click', () => {
    botao.disabled = true
    botao.textContent = 'Saindo…'
    void sair()
  })
  return botao
}
