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
    globalThis.window = new EventTarget()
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
    const botoes = new Set()
    const main = {
      hidden: false,
      before: (elemento) => mensagens.add(elemento),
      replaceChildren: mock.fn(),
    }
    globalThis.document = {
      querySelector: () => main,
      createElement: () => {
        const atributos = new Map()
        return Object.assign(new EventTarget(), {
          setAttribute: (nome, valor) => atributos.set(nome, valor),
          getAttribute: (nome) => atributos.get(nome),
          after(elemento) { botoes.add(elemento) },
          remove() { mensagens.delete(this); botoes.delete(this) },
        })
      },
    }
    globalThis.window = new EventTarget()
    const replace = mock.fn()
    globalThis.location = { replace }
    return { main, mensagens, botoes, replace }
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
  for (const falha of ['rede', 500, 503, 403]) {
    test(`verificação com ${falha} preserva sessão e inicializa a página após nova tentativa`, async ({ mock }) => {
      const { main, mensagens, botoes, replace } = prepararPaginaLegada(mock)
      const fetch = mock.method(globalThis, 'fetch', async () => Response.json(identidade))
      fetch.mock.mockImplementationOnce(async () => {
        if (falha === 'rede') throw new TypeError('falha simulada')
        return Response.json({ erro: 'Falha fictícia' }, { status: falha })
      })
      const { iniciarPagina } = await import(`../js/legado-api.js?retry=${falha}`)
      const iniciar = mock.fn()
      const iniciarMenu = mock.fn()
      await Promise.all([iniciarPagina(iniciar), iniciarPagina(iniciarMenu)])
      assert.deepEqual([...armazenamento.values()], [token])
      assert.equal(main.hidden, true)
      assert.equal(replace.mock.callCount(), 0)
      assert.equal(iniciar.mock.callCount(), 0)
      const [tentar] = botoes
      assert.equal(tentar.textContent, 'Tentar novamente')
      tentar.dispatchEvent(new Event('click'))
      await iniciarPagina(iniciar)
      assert.equal(main.hidden, false)
      assert.equal(mensagens.size, 0)
      assert.equal(botoes.size, 0)
      assert.equal(iniciar.mock.callCount(), 1)
      assert.equal(iniciarMenu.mock.callCount(), 1)
      assert.equal(fetch.mock.callCount(), 2)
    })
  }

  test('401 durante consulta ou escrita limpa o legado uma única vez, sem repetir a escrita', async ({ mock }) => {
    const { main, replace } = prepararPaginaLegada(mock)
    const fetch = mock.method(globalThis, 'fetch', async () => Response.json({ erro: 'Sessão revogada.' }, { status: 401 }))
    fetch.mock.mockImplementationOnce(async () => Response.json(identidade))
    const { iniciarPagina, requisitarLegado } = await import('../js/legado-api.js?revogada')
    await iniciarPagina(() => {})
    assert.equal(main.hidden, false)
    const respostas = await Promise.all([
      requisitarLegado('/api/estudantes'),
      requisitarLegado('/api/estudantes', { method: 'POST', body: '{}' }),
    ])
    assert.deepEqual(respostas.map(r => r.status), [401, 401])
    assert.equal(main.hidden, true)
    assert.equal(main.replaceChildren.mock.callCount(), 1)
    assert.equal(armazenamento.size, 0)
    assert.equal(replace.mock.callCount(), 1)
    assert.equal(fetch.mock.callCount(), 3)
  })

  test('retorno ao foco revalida o token revogado em outra aba antes de mostrar conteúdo', async ({ mock }) => {
    const { main, replace } = prepararPaginaLegada(mock)
    const resposta = Promise.withResolvers()
    const fetch = mock.method(globalThis, 'fetch', async () => resposta.promise)
    fetch.mock.mockImplementationOnce(async () => Response.json(identidade))
    const { iniciarPagina } = await import('../js/legado-api.js?foco')
    const iniciar = mock.fn()
    await iniciarPagina(iniciar)
    window.dispatchEvent(new Event('focus'))
    assert.equal(main.hidden, true)
    resposta.resolve(Response.json({ erro: 'Sessão revogada.' }, { status: 401 }))
    await iniciarPagina(iniciar)
    assert.equal(iniciar.mock.callCount(), 1)
    assert.equal(replace.mock.callCount(), 1)
    assert.equal(armazenamento.size, 0)
  })

  test('verificação pendente não restaura conteúdo depois do logout', async ({ mock }) => {
    const { main, replace } = prepararPaginaLegada(mock)
    const pendente = Promise.withResolvers()
    const fetch = mock.method(globalThis, 'fetch', async (url) =>
      url.endsWith('/logout') ? new Response(null, { status: 204 }) : pendente.promise)
    fetch.mock.mockImplementationOnce(async () => Response.json(identidade))
    const { criarBotaoSair, iniciarPagina } = await import('../js/legado-api.js?sair-pendente')
    const iniciar = mock.fn()
    await iniciarPagina(iniciar)
    window.dispatchEvent(new Event('focus'))
    criarBotaoSair().dispatchEvent(new Event('click'))
    await new Promise(resolve => setImmediate(resolve))
    pendente.resolve(Response.json(identidade))
    await iniciarPagina(iniciar)
    assert.equal(main.hidden, true)
    assert.equal(iniciar.mock.callCount(), 1)
    assert.equal(armazenamento.size, 0)
    assert.equal(replace.mock.callCount(), 1)
  })

  for (const falha of [false, true]) {
    test(`botão legado bloqueia envio duplicado e limpa dados; falha de rede: ${falha}`, async ({ mock }) => {
      const { main, replace } = prepararPaginaLegada(mock)
      const resposta = Promise.withResolvers()
      const fetch = mock.method(globalThis, 'fetch', async () => resposta.promise)
      fetch.mock.mockImplementationOnce(async () => Response.json(identidade))
      const { criarBotaoSair, iniciarPagina } = await import(`../js/legado-api.js?sair=${falha}`)
      await iniciarPagina(() => {})
      const botao = criarBotaoSair()
      botao.dispatchEvent(new Event('click'))
      botao.dispatchEvent(new Event('click'))
      assert.equal(botao.disabled, true)
      assert.equal(fetch.mock.callCount(), 2)
      assert.equal(fetch.mock.calls[1].arguments[0], '/api/auth/logout')
      assert.equal(fetch.mock.calls[1].arguments[1].headers.get('Authorization'), `Bearer ${token}`)
      if (falha) resposta.reject(new TypeError('falha simulada'))
      else resposta.resolve(new Response(null, { status: 204 }))
      await new Promise(resolve => setImmediate(resolve))
      assert.equal(main.hidden, true)
      assert.equal(main.replaceChildren.mock.callCount(), 1)
      assert.equal(armazenamento.size, 0)
      assert.deepEqual(replace.mock.calls[0].arguments, [falha ? '/login?logout=incerto' : '/login'])
    })
  }

})
