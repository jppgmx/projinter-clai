import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { entrar, consultarSessao } from '../js/src/features/auth/auth-api.ts'
import { apiClient } from '../js/src/shared/api/api-client.ts'
import { ApiError } from '../js/src/shared/api/api-error.ts'
import { aoInvalidarSessao, guardarToken, requisitarApi, RespostaInesperada } from '../js/auth-http.js'

const armazenamento = new Map()
const matricula = 'FUNC-TESTE'
const senha = 'senha-ficticia'
const token = 'jwt-ficticio'
const identidade = { id: 7, matricula, papeisSetoriais: [], role: 'USER' }

beforeEach(() => {
  armazenamento.clear()
  globalThis.window = new EventTarget()
  globalThis.sessionStorage = {
    getItem: (chave) => armazenamento.get(chave) ?? null,
    setItem: (chave, valor) => armazenamento.set(chave, valor),
    removeItem: (chave) => armazenamento.delete(chave),
  }
})

test('login válido envia o JSON sem Bearer anterior e confirma a identidade via /me', async ({ mock }) => {
  guardarToken('jwt-antigo-ficticio')
  const fetch = mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === '/api/auth/login') {
      assert.equal(init.method, 'POST')
      assert.equal(init.headers.get('Authorization'), null)
      assert.equal(init.headers.get('Content-Type'), 'application/json')
      assert.deepEqual(JSON.parse(init.body), { matricula, senha })
      return Response.json({ token, tipo: 'Bearer', expiraEmSegundos: 1800 })
    }
    assert.equal(url, '/api/auth/me')
    assert.equal(init.headers.get('Authorization'), `Bearer ${token}`)
    return Response.json(identidade)
  })

  assert.deepEqual(await entrar(matricula, senha), identidade)
  assert.equal(fetch.mock.callCount(), 2)
  assert.deepEqual([...armazenamento.values()], [token])
})

test('login inválido mantém o 401 genérico e não consulta /me', async ({ mock }) => {
  const fetch = mock.method(globalThis, 'fetch', async () =>
    Response.json({ erro: 'Credenciais inválidas.' }, { status: 401 }))
  await assert.rejects(entrar(matricula, senha), { name: 'ApiError', status: 401, message: 'Credenciais inválidas.' })
  assert.equal(fetch.mock.callCount(), 1)
  assert.equal(armazenamento.size, 0)
})

test('falha de rede no login é distinta de 401 e permite nova tentativa', async ({ mock }) => {
  const fetch = mock.method(globalThis, 'fetch', async (url) =>
    url.endsWith('/me') ? Response.json(identidade) : Response.json({ token, tipo: 'Bearer' }))
  fetch.mock.mockImplementationOnce(async () => { throw new TypeError('falha simulada') })
  await assert.rejects(entrar(matricula, senha), { name: 'ApiError', status: 0 })
  assert.deepEqual(await entrar(matricula, senha), identidade)
})

test('HTML com status 200 é rejeitado no login, no cliente React e no transporte legado', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    new Response('<html>Login</html>', { headers: { 'Content-Type': 'text/html' } }))

  for (const tentativa of [entrar(matricula, senha), apiClient.get('/estudantes')]) {
    await assert.rejects(tentativa, { name: 'ApiError', status: null })
  }
  await assert.rejects(requisitarApi('/api', '/estudantes'), RespostaInesperada)
  await assert.rejects(requisitarApi('/api', '/documento', undefined, 'binario'), RespostaInesperada)
  assert.equal(armazenamento.size, 0)
})

test('redirecionamento HTTP é rejeitado antes de seguir para uma página HTML', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async (_url, init) => {
    assert.equal(init.redirect, 'manual')
    return new Response(null, { status: 302, headers: { Location: '/login' } })
  })
  await assert.rejects(apiClient.get('/estudantes'), { name: 'ApiError', status: null })
})

test('403 mantém o status e a mensagem de acesso negado', async ({ mock }) => {
  guardarToken(token)
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ erro: 'Acesso negado.' }, { status: 403 }))
  await assert.rejects(consultarSessao(), { name: 'ApiError', status: 403, message: 'Acesso negado.' })
  assert.deepEqual([...armazenamento.values()], [token])
})

test('login descarta o token quando /me não confirma a sessão', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async (url) =>
    url.endsWith('/me') ? Response.json({}, { status: 401 }) : Response.json({ token, tipo: 'Bearer' }))
  await assert.rejects(entrar(matricula, senha), { name: 'ApiError', status: null })
  assert.equal(armazenamento.size, 0)
})

test('preserva erros de campo e respostas sem corpo', async ({ mock }) => {
  const fetch = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  fetch.mock.mockImplementationOnce(async () =>
    Response.json({ erro: 'Revise os campos.', campos: { nome: 'Obrigatório.' } }, { status: 400 }))
  await assert.rejects(apiClient.put('/estudantes/1', {}), (erro) =>
    erro instanceof ApiError && erro.status === 400 && erro.campos?.nome === 'Obrigatório.')
  assert.equal(await apiClient.put('/estudantes/1', {}), undefined)
})

test('transporte legado mantém multipart, sinal e resposta binária', async ({ mock }) => {
  guardarToken(token)
  const body = new FormData()
  body.append('arquivos', new Blob(['arquivo fictício'], { type: 'application/pdf' }), 'teste.pdf')
  const { signal } = new AbortController()
  mock.method(globalThis, 'fetch', async (_url, init) => {
    assert.equal(init.headers.get('Authorization'), `Bearer ${token}`)
    assert.equal(init.headers.get('Content-Type'), null)
    assert.equal(init.body, body)
    assert.equal(init.signal, signal)
    return new Response('arquivo fictício', { headers: { 'Content-Type': 'application/pdf' } })
  })
  const resposta = await requisitarApi('/api', '/documentos', { body, signal, method: 'POST' }, 'binario')
  assert.equal((await resposta.blob()).type, 'application/pdf')
})

for (const status of [403, 500, 503]) {
  test(`/me com ${status} preserva o token e o erro HTTP para a interface`, async ({ mock }) => {
    guardarToken(token)
    const invalidar = mock.fn()
    const removerOuvinte = aoInvalidarSessao(invalidar)
    mock.method(globalThis, 'fetch', async () => Response.json({ erro: 'Falha fictícia' }, { status }))
    await assert.rejects(consultarSessao(), { name: 'ApiError', status })
    assert.deepEqual([...armazenamento.values()], [token])
    assert.equal(invalidar.mock.callCount(), 0)
    removerOuvinte()
  })
}

test('401 protegido notifica a interface React depois de remover o token', async ({ mock }) => {
  guardarToken(token)
  const invalidar = mock.fn(() => assert.equal(armazenamento.size, 0))
  const removerOuvinte = aoInvalidarSessao(invalidar)
  mock.method(globalThis, 'fetch', async () => Response.json({ erro: 'Sessão revogada.' }, { status: 401 }))
  await assert.rejects(apiClient.get('/estudantes'), { name: 'ApiError', status: 401 })
  assert.equal(invalidar.mock.callCount(), 1)
  removerOuvinte()
})

test('401 de requisição antiga não encerra um login posterior', async ({ mock }) => {
  guardarToken(token)
  const resposta = Promise.withResolvers()
  mock.method(globalThis, 'fetch', async () => resposta.promise)
  const invalidar = mock.fn()
  const removerOuvinte = aoInvalidarSessao(invalidar)
  const antiga = apiClient.get('/estudantes')
  guardarToken('novo-token-ficticio')
  resposta.resolve(Response.json({ erro: 'Sessão antiga revogada.' }, { status: 401 }))
  await assert.rejects(antiga, { name: 'ApiError', status: 401 })
  assert.deepEqual([...armazenamento.values()], ['novo-token-ficticio'])
  assert.equal(invalidar.mock.callCount(), 0)
  removerOuvinte()
})
