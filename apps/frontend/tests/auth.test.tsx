import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import {
  avisoLogout,
  avisoSessaoExpirada,
  consultarSessao,
  entrar,
  sair,
  type Identidade,
} from '@/features/auth/auth-api'
import { LoginPage } from '@/features/auth/login-page'
import { LogoutButton } from '@/features/auth/logout-button'
import { RequireAuth } from '@/features/auth/require-auth'
import { apiClient } from '@/shared/api/api-client'
import { ApiError } from '@/shared/api/api-error'
import {
  aoInvalidarSessao,
  guardarToken,
  requisitarApi,
  RespostaInesperada,
} from '@/shared/api/auth-http'
import { renderizarComRotas } from './test-utils'

const TOKEN_KEY = 'clai.auth.token'
const matricula = 'FUNC-TESTE'
const senha = 'senha-ficticia'
const token = 'jwt-ficticio'
const identidade: Identidade = {
  id: 7,
  matricula,
  papeisSetoriais: [],
  role: 'USER',
}

describe('Transporte HTTP, ProblemDetail e API de autenticação', () => {
  test('login válido envia o JSON sem Bearer anterior e confirma a identidade via /me', async () => {
    guardarToken('jwt-antigo-ficticio')
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      const headers = new Headers(init?.headers)
      if (url === '/api/auth/login') {
        expect(init?.method).toBe('POST')
        expect(headers.get('Authorization')).toBeNull()
        expect(headers.get('Content-Type')).toBe('application/json')
        expect(JSON.parse(String(init?.body))).toEqual({ matricula, senha })
        return Response.json({ token, tipo: 'Bearer', expiraEmSegundos: 1800 })
      }
      expect(url).toBe('/api/auth/me')
      expect(headers.get('Authorization')).toBe(`Bearer ${token}`)
      return Response.json(identidade)
    })

    await expect(entrar(matricula, senha)).resolves.toEqual(identidade)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe(token)
  })

  test('login inválido mantém o 401 genérico via ProblemDetail e não consulta /me', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json(
        { title: 'Não autenticado', status: 401, detail: 'Credenciais inválidas.' },
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(entrar(matricula, senha)).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Credenciais inválidas.',
    })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  test('falha de rede no login é distinta de 401 e permite nova tentativa', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).endsWith('/me')
        ? Response.json(identidade)
        : Response.json({ token, tipo: 'Bearer' }),
    )
    fetchSpy.mockRejectedValueOnce(new TypeError('falha simulada'))

    await expect(entrar(matricula, senha)).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    })
    await expect(entrar(matricula, senha)).resolves.toEqual(identidade)
  })

  test('HTML com status 200 é rejeitado no login, no cliente React e no transporte HTTP', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response('<html>Login</html>', { headers: { 'Content-Type': 'text/html' } }),
    )

    await expect(entrar(matricula, senha)).rejects.toMatchObject({
      name: 'ApiError',
      status: null,
    })
    await expect(apiClient.get('/estudantes')).rejects.toMatchObject({
      name: 'ApiError',
      status: null,
    })
    await expect(requisitarApi('/api', '/estudantes')).rejects.toBeInstanceOf(RespostaInesperada)
    await expect(
      requisitarApi('/api', '/documento', undefined, 'binario'),
    ).rejects.toBeInstanceOf(RespostaInesperada)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  test('redirecionamento HTTP é rejeitado antes de seguir para uma página HTML', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      expect(init?.redirect).toBe('manual')
      return new Response(null, { status: 302, headers: { Location: '/login' } })
    })

    await expect(apiClient.get('/estudantes')).rejects.toMatchObject({
      name: 'ApiError',
      status: null,
    })
  })

  test('403 mantém o status e a mensagem detail de acesso negado sem apagar o token', async () => {
    guardarToken(token)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json(
        { title: 'Acesso negado', status: 403, detail: 'Acesso negado.' },
        { status: 403, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(consultarSessao()).rejects.toMatchObject({
      name: 'ApiError',
      status: 403,
      message: 'Acesso negado.',
    })
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe(token)
  })

  test('login descarta o token quando /me não confirma a sessão', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).endsWith('/me')
        ? Response.json({}, { status: 401 })
        : Response.json({ token, tipo: 'Bearer' }),
    )

    await expect(entrar(matricula, senha)).rejects.toMatchObject({
      name: 'ApiError',
      status: null,
    })
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  test('preserva erros de campo em ProblemDetail e respostas 204 sem corpo', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }))
    fetchSpy.mockResolvedValueOnce(
      Response.json(
        {
          title: 'Dados inválidos',
          status: 400,
          detail: 'Revise os campos.',
          campos: { nome: 'Obrigatório.' },
        },
        { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(apiClient.put('/estudantes/1', {})).rejects.toSatisfy(
      (erro: unknown) =>
        erro instanceof ApiError &&
        erro.status === 400 &&
        erro.message === 'Revise os campos.' &&
        erro.campos?.nome === 'Obrigatório.',
    )
    await expect(apiClient.put('/estudantes/1', {})).resolves.toBeUndefined()
  })

  test('transporte mantém multipart, sinal e resposta binária', async () => {
    guardarToken(token)
    const body = new FormData()
    body.append(
      'arquivos',
      new Blob(['arquivo fictício'], { type: 'application/pdf' }),
      'teste.pdf',
    )
    const { signal } = new AbortController()
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      const headers = new Headers(init?.headers)
      expect(headers.get('Authorization')).toBe(`Bearer ${token}`)
      expect(headers.get('Content-Type')).toBeNull()
      expect(init?.body).toBe(body)
      expect(init?.signal).toBe(signal)
      return new Response('arquivo fictício', {
        headers: { 'Content-Type': 'application/pdf' },
      })
    })

    const resposta = await requisitarApi(
      '/api',
      '/documentos',
      { body, signal, method: 'POST' },
      'binario',
    )
    expect((await resposta.blob()).type).toBe('application/pdf')
  })

  test('sair() chama POST /api/auth/logout e remove o token no sucesso e na falha', async () => {
    guardarToken(token)
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    await expect(sair()).resolves.toBeUndefined()
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/logout',
      expect.objectContaining({ method: 'POST' }),
    )
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()

    guardarToken(token)
    fetchSpy.mockRejectedValueOnce(new TypeError('offline'))
    await expect(sair()).rejects.toMatchObject({ name: 'ApiError', status: 0 })
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  test('401 em requisição protegida remove o token e emite evento de sessão inválida apenas uma vez', async () => {
    guardarToken(token)
    const ouvinte = vi.fn(() => {
      expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    })
    const removerOuvinte = aoInvalidarSessao(ouvinte)

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      Response.json(
        { title: 'Não autenticado', status: 401, detail: 'Sessão expirada.' },
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(
      Promise.allSettled([apiClient.get('/estudantes'), apiClient.get('/cursos')]),
    ).resolves.toHaveLength(2)

    expect(ouvinte).toHaveBeenCalledTimes(1)
    removerOuvinte()
  })

  test('401 de requisição antiga não invalida sessão de novo login', async () => {
    guardarToken(token)
    const ouvinte = vi.fn()
    const removerOuvinte = aoInvalidarSessao(ouvinte)

    let resolverAntiga!: (value: Response) => void
    const promessaAntiga = new Promise<Response>((resolve) => {
      resolverAntiga = resolve
    })

    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(() => promessaAntiga)

    const requisicaoAntiga = apiClient.get('/estudantes')
    guardarToken('novo-token-ficticio')

    resolverAntiga(
      Response.json(
        { title: 'Não autenticado', status: 401, detail: 'Sessão antiga.' },
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(requisicaoAntiga).rejects.toMatchObject({ name: 'ApiError', status: 401 })
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('novo-token-ficticio')
    expect(ouvinte).not.toHaveBeenCalled()
    removerOuvinte()
  })
})

describe('Componentes React de autenticação (LoginPage e RequireAuth)', () => {
  test('LoginPage valida campos vazios localmente sem chamar a API', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    renderizarComRotas([{ path: '/login', element: <LoginPage /> }], ['/login'])

    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(
      screen.getByText('Informe a matrícula (até 30 caracteres).'),
    ).toBeInTheDocument()
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  test('LoginPage exibe erros de ProblemDetail e navega para / quando autenticado', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    fetchSpy.mockResolvedValueOnce(
      Response.json(
        {
          title: 'Dados inválidos',
          status: 400,
          detail: 'Corrija os dados de acesso.',
          campos: { matricula: 'Matrícula inexistente.' },
        },
        { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    renderizarComRotas(
      [
        { path: '/login', element: <LoginPage /> },
        { path: '/', element: <p>Painel autenticado</p> },
      ],
      ['/login'],
    )

    await user.type(screen.getByLabelText('Matrícula'), matricula)
    await user.type(screen.getByLabelText('Senha'), senha)
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Corrija os dados de acesso.')
    expect(screen.getByText('Matrícula inexistente.')).toBeInTheDocument()

    fetchSpy.mockImplementation(async (input) =>
      String(input).endsWith('/me')
        ? Response.json(identidade)
        : Response.json({ token, tipo: 'Bearer' }),
    )

    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('Painel autenticado')).toBeInTheDocument()
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe(token)
  })

  test('revalida em segundo plano sem perder o formulário ao recuperar o foco', async () => {
    guardarToken(token)
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(identidade))
    const { queryClient } = renderizarComRotas(
      [{ path: '/', element: <RequireAuth />, children: [
        { index: true, element: <input aria-label="Rascunho" /> },
      ] }],
      ['/'],
    )
    const campo = await screen.findByLabelText('Rascunho')
    await userEvent.setup().type(campo, 'Texto em edição')
    const chamadas = fetchSpy.mock.calls.length
    const atualizarSessao = vi.spyOn(queryClient, 'setQueryData')
    fireEvent.blur(window)
    fireEvent.focus(window)
    expect(campo).toBeVisible()
    await waitFor(() => expect(atualizarSessao).toHaveBeenCalledWith(['sessao'], identidade))
    expect(fetchSpy).toHaveBeenCalledTimes(chamadas + 1)
    expect(new Headers(fetchSpy.mock.calls.at(-1)?.[1]?.headers).get('X-Session-Check')).toBe('true')
    expect(screen.getByLabelText('Rascunho')).toHaveValue('Texto em edição')
  })

  test('oculta a página no cache de navegação e preserva o rascunho após revalidar', async () => {
    guardarToken(token)
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(identidade))
    renderizarComRotas(
      [{ path: '/', element: <RequireAuth />, children: [
        { index: true, element: <input aria-label="Rascunho" /> },
      ] }],
      ['/'],
    )
    const campo = await screen.findByLabelText('Rascunho')
    fireEvent.change(campo, { target: { value: 'Texto em edição' } })
    fireEvent(window, new PageTransitionEvent('pagehide', { persisted: true }))
    expect(screen.queryByRole('textbox')).toBeNull()
    fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }))
    expect(await screen.findByRole('textbox')).toHaveValue('Texto em edição')
  })

  test('preserva o rascunho após falha temporária de rede e nova verificação', async () => {
    guardarToken(token)
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(identidade))
    renderizarComRotas(
      [{ path: '/', element: <RequireAuth />, children: [
        { index: true, element: <input aria-label="Rascunho" /> },
      ] }],
      ['/'],
    )
    const campo = await screen.findByLabelText('Rascunho')
    fireEvent.change(campo, { target: { value: 'Texto em edição' } })
    fetchSpy.mockRejectedValueOnce(new TypeError('Offline'))
    fireEvent.focus(window)
    const tentar = await screen.findByRole('button', { name: 'Tentar novamente' })
    expect(screen.queryByRole('textbox')).toBeNull()
    fireEvent.click(tentar)
    expect(await screen.findByRole('textbox')).toHaveValue('Texto em edição')
  })

  test('encerra uma sessão expirada ao recuperar o foco', async () => {
    guardarToken(token)
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json(identidade))
    const { router } = renderizarComRotas(
      [
        { path: '/login', element: <p>Login</p> },
        { path: '/', element: <RequireAuth />, children: [{ index: true, element: <p>Área protegida</p> }] },
      ],
      ['/'],
    )
    await screen.findByText('Área protegida')
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 401 }))
    fireEvent.focus(window)
    expect(await screen.findByText('Login')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?sessao=expirada')
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(screen.queryByText('Área protegida')).toBeNull()
  })

  test('RequireAuth redireciona para /login em 401 e renderiza conteúdo quando /me confirma', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json(
        { title: 'Não autenticado', status: 401, detail: 'Sessão expirada.' },
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    renderizarComRotas(
      [
        { path: '/login', element: <p>Tela de login</p> },
        {
          element: <RequireAuth />,
          children: [{ path: '/protegido', element: <p>Área restrita</p> }],
        },
      ],
      ['/protegido'],
    )

    expect(await screen.findByText('Tela de login')).toBeInTheDocument()

    guardarToken(token)
    fetchSpy.mockResolvedValueOnce(Response.json(identidade))

    renderizarComRotas(
      [
        { path: '/login', element: <p>Tela de login</p> },
        {
          element: <RequireAuth />,
          children: [{ path: '/protegido', element: <p>Área restrita</p> }],
        },
      ],
      ['/protegido'],
    )

    await waitFor(() => {
      expect(screen.getByText('Área restrita')).toBeInTheDocument()
    })
  })

  test('RequireAuth redireciona para /login?sessao=expirada com mensagem quando uma requisição protegida recebe 401', async () => {
    guardarToken(token)
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json(identidade))

    const { queryClient } = renderizarComRotas(
      [
        { path: '/login', element: <LoginPage /> },
        {
          element: <RequireAuth />,
          children: [{ path: '/protegido', element: <p>Área restrita ativa</p> }],
        },
      ],
      ['/protegido'],
    )

    expect(await screen.findByText('Área restrita ativa')).toBeInTheDocument()
    queryClient.setQueryData(['estudantes'], [{ matricula: '20260001' }])

    fetchSpy.mockResolvedValueOnce(
      Response.json(
        {
          title: 'Não autenticado',
          status: 401,
          detail: 'Autenticação necessária ou token inválido.',
        },
        { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(apiClient.get('/estudantes')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(avisoSessaoExpirada)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(queryClient.getQueryData(['estudantes'])).toBeUndefined()
  })

  test('LogoutButton envia POST /api/auth/logout, limpa cache e informa aviso quando logout é incerto', async () => {
    const user = userEvent.setup()
    guardarToken(token)
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('falha de rede no logout'))

    const { queryClient } = renderizarComRotas(
      [
        { path: '/login', element: <LoginPage /> },
        { path: '/painel', element: <LogoutButton /> },
      ],
      ['/painel'],
    )

    queryClient.setQueryData(['estudantes'], [{ matricula: '20260001' }])

    await user.click(screen.getByRole('button', { name: /Sair/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(avisoLogout)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(queryClient.getQueryData(['estudantes'])).toBeUndefined()
  })
})
