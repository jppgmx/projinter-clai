import assert from 'node:assert/strict'
import { beforeEach, describe, test } from 'node:test'
import { QueryClient } from '@tanstack/react-query'
import { guardarToken } from '../js/auth-http.js'
import { avisoLogout, criarLogout, sessaoQueryKey } from '../js/src/features/auth/auth-api.ts'

const armazenamento = new Map()
const token = 'jwt-ficticio'
const identidade = { id: 7, matricula: 'FUNC-TESTE', papeisSetoriais: [], role: 'USER' }

describe("logout", () => {
  beforeEach(() => {
    armazenamento.clear()
    globalThis.sessionStorage = {
      getItem: (chave) => armazenamento.get(chave) ?? null,
      setItem: (chave, valor) => armazenamento.set(chave, valor),
      removeItem: (chave) => armazenamento.delete(chave),
    }
    guardarToken(token)
  })

  function prepararLogout(mock) {
    const cache = new QueryClient()
    cache.setQueryData(sessaoQueryKey, identidade)
    cache.setQueryData(['estudantes'], [{ id: 1, nome: 'Estudante fictício' }])

    const navegar = mock.fn(() => {
      assert.equal(armazenamento.size, 0)
      assert.equal(cache.getQueryCache().getAll().length, 0)
    })
    return { sair: criarLogout(() => cache.clear(), navegar), navegar }
  }

  test('dois cliques em Sair enviam um POST com Bearer e o 204 limpa a sessão antes de navegar', async ({ mock }) => {
    const { sair, navegar } = prepararLogout(mock)
    const resposta = Promise.withResolvers()
    const fetch = mock.method(globalThis, 'fetch', (url, init) => {
      assert.equal(url, '/api/auth/logout')
      assert.equal(init.method, 'POST')
      assert.equal(init.headers.get('Authorization'), `Bearer ${token}`)
      return resposta.promise
    })

    const primeiroClique = sair()
    await sair()
    assert.equal(fetch.mock.callCount(), 1)
    assert.equal(navegar.mock.callCount(), 0)
    resposta.resolve(new Response(null, { status: 204 }))
    await primeiroClique
    assert.equal(navegar.mock.callCount(), 1)
    assert.deepEqual(navegar.mock.calls[0].arguments, ['/login'])
  })

  test('falha de rede limpa a sessão e encaminha ao aviso de logout incerto', async ({ mock }) => {
    const { sair, navegar } = prepararLogout(mock)
    mock.method(globalThis, 'fetch', async () => { throw new TypeError('falha simulada') })

    await sair()
    assert.deepEqual(navegar.mock.calls[0].arguments, ['/login?logout=incerto'])
    assert.equal(avisoLogout, 'Não foi possível confirmar o encerramento no servidor. Sua sessão pode continuar válida até expirar.')
  })

  test('HTTP 200 também limpa a sessão e encaminha ao aviso de logout incerto', async ({ mock }) => {
    const { sair, navegar } = prepararLogout(mock)
    mock.method(globalThis, 'fetch', async () => Response.json(null))

    await sair()
    assert.deepEqual(navegar.mock.calls[0].arguments, ['/login?logout=incerto'])
  })

  function prepararPaginaLegada(mock) {
    const mensagens = new Set()
    const main = { hidden: false, before: (elemento) => mensagens.add(elemento) }
    globalThis.document = {
      querySelector: () => main,
      createElement: () => {
        const atributos = new Map()
        return {
          setAttribute: (nome, valor) => atributos.set(nome, valor),
          getAttribute: (nome) => atributos.get(nome),
          remove() { mensagens.delete(this) },
        }
      },
    }
    globalThis.window = new EventTarget()
    const replace = mock.fn()
    globalThis.location = { replace }
    return { main, mensagens, replace }
  }

  test('pageshow persistido mantém o conteúdo legado oculto quando /me responde 401', async ({ mock }) => {
    const { main, mensagens, replace } = prepararPaginaLegada(mock)
    const resposta = Promise.withResolvers()
    const fetch = mock.method(globalThis, 'fetch', async (url, init) => {
      assert.equal(url, '/api/auth/me')
      assert.equal(init.cache, 'no-store')
      assert.equal(init.headers.get('Authorization'), `Bearer ${token}`)
      return resposta.promise
    })
    fetch.mock.mockImplementationOnce(async () => Response.json(identidade))

    const { iniciarPagina } = await import('../js/legado-api.js')
    const iniciar = mock.fn()
    const entrada = iniciarPagina(iniciar)
    assert.equal(main.hidden, true)
    assert.equal(mensagens.size, 1)
    await entrada
    assert.equal(mensagens.size, 0)
    assert.equal(main.hidden, false)
    assert.equal(iniciar.mock.callCount(), 1)

    window.dispatchEvent(new Event('pagehide'))
    assert.equal(main.hidden, true)
    const pageshow = Object.assign(new Event('pageshow'), { persisted: true })
    window.dispatchEvent(pageshow)
    assert.equal(main.hidden, true)
    assert.equal(fetch.mock.callCount(), 2)

    resposta.resolve(new Response(null, { status: 401 }))
    await iniciarPagina(iniciar)
    assert.equal(mensagens.size, 0)
    assert.equal(main.hidden, true)
    assert.equal(iniciar.mock.callCount(), 1)
    assert.equal(armazenamento.size, 0)
    assert.equal(replace.mock.callCount(), 1)
    assert.deepEqual(replace.mock.calls[0].arguments, ['/login'])
  })

  test('/me com 403 exibe acesso negado e preserva o token sem redirecionar', async ({ mock }) => {
    const { main, mensagens, replace } = prepararPaginaLegada(mock)
    const resposta = Promise.withResolvers()
    const fetch = mock.method(globalThis, 'fetch', async () => resposta.promise)
    const remover = mock.method(sessionStorage, 'removeItem')
    const { iniciarPagina } = await import('../js/legado-api.js?acesso-negado')
    const iniciar = mock.fn()

    const entrada = iniciarPagina(iniciar)
    const [status] = mensagens
    assert.equal(fetch.mock.calls[0].arguments[0], '/api/auth/me')
    assert.equal(main.hidden, true)
    assert.equal(status.getAttribute('role'), 'status')
    assert.equal(status.textContent, 'Verificando sessão…')

    resposta.resolve(new Response(null, { status: 403 }))
    await entrada

    assert.equal(main.hidden, true)
    assert.equal(mensagens.size, 1)
    const [alerta] = mensagens
    assert.equal(alerta.getAttribute('role'), 'alert')
    assert.equal(alerta.textContent, 'Acesso negado.')
    assert.deepEqual([...armazenamento.values()], [token])
    assert.equal(remover.mock.callCount(), 0)
    assert.equal(replace.mock.callCount(), 0)
    assert.equal(iniciar.mock.callCount(), 0)
  })
})
