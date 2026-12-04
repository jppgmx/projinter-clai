import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { rotas } from '@/app/router'
import type { ContaListada, Perfil } from '@/features/admin/contas-api'
import { guardarToken } from '@/shared/api/auth-http'
import { renderizarComRotas } from './test-utils'

const contaInicial: ContaListada = {
  id: 2,
  matricula: 'FUNC-TESTE',
  role: 'USER',
  papeisSetoriais: ['SETOR-TESTE'],
  ativa: true,
  ultimoAcessoEm: null,
}
const rotaAdmin = '/admin/contas'

function montarSessao(role: Perfil, papeisSetoriais = ['COORDENAÇÃO']) {
  guardarToken('jwt-ficticio')
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  fetchMock.mockImplementation(async (input, init) => {
    if (String(input) === '/api/auth/me') {
      expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-ficticio')
      return Response.json({ id: 1, matricula: 'MINHA-MATRICULA', role, papeisSetoriais })
    }
    return Response.json([])
  })
  return fetchMock
}

function listar(conteudo: ContaListada[], pagina = 0, total = conteudo.length) {
  return Response.json({ conteudo, pagina, tamanho: 20, total })
}

test('acesso direto a Minha conta mostra a identidade em cache e permite sair', async () => {
  const fetchMock = montarSessao('USER')
  renderizarComRotas(rotas, ['/minha-conta'])

  const pagina = within(await screen.findByRole('main'))
  expect(pagina.getByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
  expect(pagina.getByText('MINHA-MATRICULA')).toBeInTheDocument()
  expect(pagina.getByText('USER')).toBeInTheDocument()
  expect(pagina.getByText('COORDENAÇÃO')).toBeInTheDocument()
  expect(pagina.getByRole('button', { name: 'Sair' })).toBeEnabled()
  expect(screen.getByRole('link', { name: /Minha conta MINHA-MATRICULA/ })).toHaveAttribute('href', '/minha-conta')
  expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument()
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/auth/me'])
})

test('Minha conta informa quando a identidade não tem papéis setoriais', async () => {
  montarSessao('USER', [])
  renderizarComRotas(rotas, ['/minha-conta'])

  expect(await screen.findByText('Nenhum papel setorial informado.')).toBeInTheDocument()
})

test('acesso direto a Minha conta sem sessão redireciona para o login', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({ detail: 'Autenticação necessária.' }, { status: 401 }),
  )
  const { router } = renderizarComRotas(rotas, ['/minha-conta'])

  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  expect(screen.queryByRole('heading', { name: 'Minha conta' })).not.toBeInTheDocument()
})

test('USER é redirecionado de Administração sem consultar o endpoint admin', async () => {
  const fetchMock = montarSessao('USER')
  const { router } = renderizarComRotas(rotas, [rotaAdmin])

  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/admin/'))).toBe(false)
})

test('ADMIN lista contas, pagina e combina busca e filtros pelo teclado', async () => {
  const fetchMock = montarSessao('ADMIN')
  const chamadas: URL[] = []
  const fallback = fetchMock.getMockImplementation()
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(String(input), 'http://localhost')
    if (url.pathname !== '/api/admin/contas') return fallback!(input, init)
    chamadas.push(url)
    const pagina = Number(url.searchParams.get('pagina'))
    if (url.searchParams.get('ativa') === 'false') return listar([])
    return listar([pagina ? { ...contaInicial, matricula: 'OUTRA-MATRICULA' } : contaInicial], pagina, 21)
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()
  expect(await screen.findByRole('table')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Administração' })).toHaveAttribute('href', rotaAdmin)

  await usuario.click(screen.getByRole('button', { name: 'Próxima' }))
  expect(await screen.findByText('OUTRA-MATRICULA')).toBeInTheDocument()
  expect(chamadas.at(-1)?.searchParams.get('pagina')).toBe('1')

  const busca = screen.getByRole('searchbox', { name: 'Buscar por matrícula' })
  const perfil = screen.getByRole('combobox', { name: 'Perfil' })
  const status = screen.getByRole('combobox', { name: 'Status' })
  await usuario.click(busca)
  await usuario.keyboard('FUNC{Enter}')
  await usuario.tab()
  expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus()
  await usuario.tab()
  expect(perfil).toHaveFocus()
  await usuario.selectOptions(perfil, 'USER')
  await usuario.tab()
  expect(status).toHaveFocus()
  await usuario.selectOptions(status, 'false')
  expect(await screen.findByText('Nenhuma conta encontrada.')).toBeInTheDocument()
  expect(Object.fromEntries(chamadas.at(-1)!.searchParams)).toEqual({
    busca: 'FUNC', role: 'USER', ativa: 'false', pagina: '0', tamanho: '20',
  })
})

test('cria, edita, desativa e ativa com confirmação e atualiza a listagem', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()
  let conta: ContaListada | undefined
  const escritas: { metodo: string; caminho: string; corpo?: unknown }[] = []
  const listas = vi.fn()
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(String(input), 'http://localhost')
    if (!url.pathname.startsWith('/api/admin/contas')) return fallback!(input, init)
    const metodo = init?.method ?? 'GET'
    if (metodo === 'GET') {
      listas()
      return listar(conta ? [conta] : [])
    }
    const corpo = init?.body ? JSON.parse(String(init.body)) : undefined
    escritas.push({ metodo, caminho: url.pathname, corpo })
    if (metodo === 'POST') {
      conta = contaInicial
      return Response.json(conta, { status: 201 })
    }
    conta = metodo === 'PUT' ? { ...conta!, ...corpo } : { ...conta!, ativa: url.pathname.endsWith('/ativar') }
    return Response.json(conta)
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()
  await screen.findByText('Nenhuma conta encontrada.')
  const novaConta = screen.getByRole('button', { name: 'Nova conta' })
  novaConta.focus()
  await usuario.keyboard('{Enter}')
  let dialogo = within(await screen.findByRole('dialog', { name: 'Criar conta' }))

  const matricula = dialogo.getByRole('textbox', { name: 'Matrícula' })
  expect(matricula).toHaveFocus()
  await usuario.keyboard('FUNC-TESTE')
  await usuario.tab()
  expect(dialogo.getByLabelText(/Senha/)).toHaveFocus()
  await usuario.keyboard('senha-ficticia')
  await usuario.tab()
  expect(dialogo.getByRole('combobox', { name: 'Perfil' })).toHaveFocus()
  await usuario.tab()
  const papeis = dialogo.getByRole('textbox', { name: 'Papéis setoriais' })
  expect(papeis).toHaveFocus()
  await usuario.keyboard('SETOR-TESTE{Enter}')
  expect(dialogo.getByText('SETOR-TESTE')).toBeInTheDocument()
  await usuario.click(dialogo.getByRole('button', { name: 'Salvar' }))
  const editar = await screen.findByRole('button', { name: 'Editar FUNC-TESTE' })
  await waitFor(() => expect(novaConta).toHaveFocus())

  await usuario.click(editar)
  dialogo = within(await screen.findByRole('dialog', { name: 'Editar conta' }))
  expect(dialogo.queryByRole('textbox', { name: 'Matrícula' })).not.toBeInTheDocument()
  expect(dialogo.queryByLabelText(/Senha/)).not.toBeInTheDocument()
  await usuario.selectOptions(dialogo.getByRole('combobox', { name: 'Perfil' }), 'ADMIN')
  await usuario.click(dialogo.getByRole('button', { name: 'Remover SETOR-TESTE' }))
  await usuario.click(dialogo.getByRole('button', { name: 'Salvar' }))
  expect(dialogo.getByText('Adicione pelo menos um papel setorial.')).toBeInTheDocument()
  await usuario.keyboard('NOVO-SETOR{Enter}')
  await usuario.click(dialogo.getByRole('button', { name: 'Salvar' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(within(screen.getByRole('table')).getByText('NOVO-SETOR')).toBeInTheDocument()

  await usuario.click(screen.getByRole('button', { name: 'Desativar FUNC-TESTE' }))
  dialogo = within(await screen.findByRole('dialog', { name: 'Desativar conta' }))
  expect(dialogo.getByText(/Confirma desativar/)).toBeInTheDocument()
  expect(dialogo.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  await usuario.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(escritas).toHaveLength(2)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Desativar FUNC-TESTE' })).toHaveFocus())
  await usuario.keyboard('{Enter}')
  await usuario.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar' }))
  const ativar = await screen.findByRole('button', { name: 'Ativar FUNC-TESTE' })
  await usuario.click(ativar)
  dialogo = within(await screen.findByRole('dialog', { name: 'Ativar conta' }))
  await usuario.click(dialogo.getByRole('button', { name: 'Confirmar' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

  expect(escritas).toEqual([
    { metodo: 'POST', caminho: '/api/admin/contas', corpo: {
      matricula: 'FUNC-TESTE', senha: 'senha-ficticia', role: 'USER', papeisSetoriais: ['SETOR-TESTE'],
    } },
    { metodo: 'PUT', caminho: '/api/admin/contas/2', corpo: { role: 'ADMIN', papeisSetoriais: ['NOVO-SETOR'] } },
    { metodo: 'PATCH', caminho: '/api/admin/contas/2/desativar', corpo: undefined },
    { metodo: 'PATCH', caminho: '/api/admin/contas/2/ativar', corpo: undefined },
  ])
  expect(listas).toHaveBeenCalledTimes(5)
})

test('exibe a mensagem do conflito 409 e mantém a conta e o diálogo', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()
  fetchMock.mockImplementation(async (input, init) => {
    if (!String(input).startsWith('/api/admin/contas')) return fallback!(input, init)
    if (init?.method === 'PATCH') {
      return Response.json({ detail: 'Você não pode desativar sua própria conta.' },
        { status: 409, headers: { 'Content-Type': 'application/problem+json' } })
    }
    return listar([{ ...contaInicial, id: 1, matricula: 'MINHA-MATRICULA', role: 'ADMIN' }])
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()
  await usuario.click(await screen.findByRole('button', { name: 'Desativar MINHA-MATRICULA' }))
  const dialogo = within(await screen.findByRole('dialog'))
  await usuario.click(dialogo.getByRole('button', { name: 'Confirmar' }))
  expect(await dialogo.findByRole('alert')).toHaveTextContent('Você não pode desativar sua própria conta.')
  expect(dialogo.getByRole('button', { name: 'Confirmar' })).toBeEnabled()
})

test('associa erros de campos do ProblemDetail aos controles e mantém edição', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()
  fetchMock.mockImplementation(async (input, init) => {
    if (!String(input).startsWith('/api/admin/contas')) return fallback!(input, init)
    if (init?.method === 'PUT') {
      return Response.json({ detail: 'Revise os campos informados.',
        campos: { 'papeisSetoriais[0]': 'Papel inválido.' } },
      { status: 400, headers: { 'Content-Type': 'application/problem+json' } })
    }
    return listar([contaInicial])
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()
  await usuario.click(await screen.findByRole('button', { name: 'Editar FUNC-TESTE' }))
  const dialogo = within(await screen.findByRole('dialog'))
  await usuario.click(dialogo.getByRole('button', { name: 'Salvar' }))
  expect(await dialogo.findByRole('alert')).toHaveTextContent('Revise os campos informados.')
  expect(dialogo.getByRole('textbox', { name: 'Papéis setoriais' })).toHaveAccessibleDescription('Papel inválido.')
  expect(dialogo.getByText('SETOR-TESTE')).toBeInTheDocument()
})

const resumoTeste = {
  contas: { total: 7, ativas: 5, inativas: 2, administradores: 3 },
  sessoesAtivas: 4,
  estudantes: { total: 19 },
  estudosCaso: { total: 6, porSituacao: [{ situacao: 'EM_ANDAMENTO', total: 6 }] },
  planosAcao: { total: 8 },
}

test('USER é redirecionado de /admin sem consultar o resumo', async () => {
  const fetchMock = montarSessao('USER')
  const { router } = renderizarComRotas(rotas, ['/admin'])

  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  expect(fetchMock.mock.calls.some(([url]) => url === '/api/admin/resumo')).toBe(false)
})

test('ADMIN vê os totais e navega pelas abas com indicação da página atual', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()!
  fetchMock.mockImplementation(async (input, init) => {
    if (input === '/api/admin/resumo') return Response.json(resumoTeste)
    if (String(input).startsWith('/api/admin/contas?')) return listar([contaInicial])
    return fallback(input, init)
  })
  const { router } = renderizarComRotas(rotas, ['/admin'])
  const usuario = userEvent.setup()

  const titulo = await screen.findByRole('heading', { name: 'Sessões ativas' })
  expect(titulo.parentElement).toHaveTextContent('4')
  expect(screen.getByRole('heading', { name: 'Estudantes' }).parentElement).toHaveTextContent('19')
  expect(screen.getByRole('heading', { name: 'Planos de ação' }).parentElement).toHaveTextContent('8')
  expect(screen.getByText('Em andamento').parentElement).toHaveTextContent('6')
  expect(screen.getByText('Administradores (ativos e inativos)').parentElement).toHaveTextContent('3')
  const aba = screen.getByRole('link', { name: 'Visão geral' })
  expect(aba).toHaveAttribute('aria-current', 'page')

  const abaContas = screen.getByRole('link', { name: 'Contas' })
  abaContas.focus()
  await usuario.keyboard('{Enter}')
  expect(await screen.findByRole('heading', { name: 'Administração de contas' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/contas')
  expect(screen.getByRole('link', { name: 'Contas' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Visão geral' })).not.toHaveAttribute('aria-current')

  await usuario.click(screen.getByRole('link', { name: 'Visão geral' }))
  expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin')
})

test('resumo apresenta carregamento, erro e permite tentar novamente', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()!
  let falhar: (resposta: Response) => void = () => {}
  const respostaInicial = new Promise<Response>((resolve) => { falhar = resolve })
  const consultarResumo = vi.fn()
    .mockReturnValueOnce(respostaInicial)
    .mockResolvedValueOnce(Response.json({ ...resumoTeste, estudosCaso: { total: 0, porSituacao: [] } }))
  fetchMock.mockImplementation(async (input, init) => input === '/api/admin/resumo'
    ? consultarResumo()
    : fallback(input, init))
  renderizarComRotas(rotas, ['/admin'])
  const usuario = userEvent.setup()

  expect(await screen.findByText('Carregando resumo…')).toBeInTheDocument()
  falhar(Response.json({ detail: 'Resumo indisponível.' }, { status: 503 }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Resumo indisponível.')
  await usuario.click(screen.getByRole('button', { name: 'Tentar novamente' }))
  expect(await screen.findByText('Nenhum estudo de caso registrado.')).toBeInTheDocument()
})

test('mostra Último login e oculta ações de sessão e senha na própria conta', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()!
  const data = '2026-05-14T22:15:00Z'
  fetchMock.mockImplementation(async (input, init) => {
    if (String(input).startsWith('/api/admin/contas?')) {
      return listar([
        { ...contaInicial, ultimoAcessoEm: null },
        { ...contaInicial, id: 1, matricula: 'MINHA-MATRICULA', role: 'ADMIN', ultimoAcessoEm: data },
      ])
    }
    return fallback(input, init)
  })
  renderizarComRotas(rotas, [rotaAdmin])

  expect(await screen.findByRole('columnheader', { name: 'Último login' })).toBeInTheDocument()
  const propriaConta = within(screen.getByRole('row', { name: /MINHA-MATRICULA/ }))
  const outraConta = within(screen.getByRole('row', { name: /FUNC-TESTE/ }))
  expect(outraConta.getByText('Nunca')).toBeInTheDocument()
  expect(outraConta.getByRole('button', { name: 'Sessões de FUNC-TESTE' })).toBeEnabled()
  expect(propriaConta.queryByRole('button', { name: /Sessões|Redefinir senha/i })).not.toBeInTheDocument()
  expect(propriaConta.getByText(/Use “Sair”/)).toBeInTheDocument()
  const dataLocal = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(data))
  expect(propriaConta.getByText(dataLocal)).toHaveAttribute('datetime', data)
})

test('lista sessões, confirma encerramento individual e em lote e devolve o foco', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()!
  const inicio = '2026-05-14T22:15:00Z'
  const sessoes = [
    { id: 'id/primeira', criadaEm: inicio, ultimaAtividadeEm: inicio, ativa: true },
    { id: 'segunda', criadaEm: inicio, ultimaAtividadeEm: inicio, ativa: true },
  ]
  const exclusoes: string[] = []
  const rotaSessoes = '/api/admin/contas/2/sessoes'
  fetchMock.mockImplementation(async (input, init) => {
    const url = String(input)
    if (url.startsWith('/api/admin/contas?')) return listar([contaInicial])
    if (url.startsWith(rotaSessoes) && init?.method === 'DELETE') {
      exclusoes.push(url)
      for (const sessao of sessoes) {
        if (url === rotaSessoes || url === `${rotaSessoes}/${encodeURIComponent(sessao.id)}`) sessao.ativa = false
      }
      return new Response(null, { status: 204 })
    }
    if (url === rotaSessoes) return Response.json(sessoes)
    return fallback(input, init)
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()
  const origem = await screen.findByRole('button', { name: 'Sessões de FUNC-TESTE' })
  origem.focus()
  await usuario.keyboard('{Enter}')
  const dialogo = within(await screen.findByRole('dialog', { name: 'Sessões da conta' }))
  const primeira = await dialogo.findByRole('button', { name: 'Encerrar sessão 1' })
  expect(dialogo.getAllByText('Iniciada em')).toHaveLength(2)
  expect(dialogo.getAllByText('Última atividade')).toHaveLength(2)
  expect(dialogo.getByText(/pode voltar à data de início/)).toBeInTheDocument()

  await usuario.click(primeira)
  expect(dialogo.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  await usuario.keyboard('{Escape}')
  expect(primeira).toHaveFocus()
  expect(exclusoes).toEqual([])

  await usuario.keyboard('{Enter}')
  await usuario.tab()
  expect(dialogo.getByRole('button', { name: 'Confirmar encerramento' })).toHaveFocus()
  await usuario.keyboard('{Enter}')
  expect(await dialogo.findByText('Sessão encerrada.')).toBeInTheDocument()
  expect(dialogo.queryByRole('button', { name: 'Encerrar sessão 1' })).not.toBeInTheDocument()

  await usuario.click(dialogo.getByRole('button', { name: 'Encerrar todas' }))
  expect(dialogo.getByRole('heading', { name: 'Encerrar todas as sessões?' })).toBeInTheDocument()
  expect(exclusoes).toEqual([`${rotaSessoes}/id%2Fprimeira`])
  await usuario.click(dialogo.getByRole('button', { name: 'Confirmar encerramento' }))
  expect(await dialogo.findByText('Sessões encerradas.')).toBeInTheDocument()
  expect(dialogo.getByRole('button', { name: 'Encerrar todas' })).toBeDisabled()
  expect(exclusoes).toEqual([`${rotaSessoes}/id%2Fprimeira`, rotaSessoes])
  await usuario.keyboard('{Escape}')
  await waitFor(() => expect(origem).toHaveFocus())
})

test('redefinição valida senha e confirmação, mostra o 409 e limpa os campos ao fechar', async () => {
  const fetchMock = montarSessao('ADMIN')
  const fallback = fetchMock.getMockImplementation()!
  const enviarSenha = vi.fn()
    .mockResolvedValueOnce(Response.json({ detail: 'A conta não permite redefinição por esta operação.' }, { status: 409 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
  fetchMock.mockImplementation(async (input, init) => {
    if (String(input).startsWith('/api/admin/contas?')) return listar([contaInicial])
    if (input === '/api/admin/contas/2/senha') return enviarSenha(init)
    return fallback(input, init)
  })
  renderizarComRotas(rotas, [rotaAdmin])
  const usuario = userEvent.setup()

  const origem = await screen.findByRole('button', { name: 'Redefinir senha de FUNC-TESTE' })
  origem.focus()
  await usuario.keyboard('{Enter}')
  const dialogo = within(await screen.findByRole('dialog', { name: 'Redefinir senha' }))
  const campo = dialogo.getByLabelText('Nova senha')
  const confirmacao = dialogo.getByLabelText('Confirmar nova senha')
  expect(campo).toHaveFocus()
  expect(campo).toHaveAttribute('type', 'password')
  await usuario.keyboard('curta{Enter}')
  expect(await dialogo.findByRole('alert')).toHaveTextContent(/pelo menos 8 caracteres/)
  expect(enviarSenha).not.toHaveBeenCalled()

  await usuario.clear(campo)
  await usuario.type(campo, 'senha-ficticia')
  await usuario.tab()
  expect(confirmacao).toHaveFocus()
  await usuario.keyboard('outra-senha{Enter}')
  expect(await dialogo.findByRole('alert')).toHaveTextContent('As senhas devem ser iguais.')
  expect(enviarSenha).not.toHaveBeenCalled()

  await usuario.clear(confirmacao)
  await usuario.type(confirmacao, 'senha-ficticia')
  await usuario.tab()
  expect(dialogo.getByRole('checkbox', { name: 'Mostrar senha' })).toHaveFocus()
  await usuario.keyboard(' ')
  expect(campo).toHaveAttribute('type', 'text')
  await usuario.keyboard(' ')
  expect(campo).toHaveAttribute('type', 'password')
  await usuario.click(dialogo.getByRole('button', { name: 'Confirmar redefinição' }))
  expect(await dialogo.findByRole('alert')).toHaveTextContent('A conta não permite redefinição por esta operação.')
  expect(enviarSenha).toHaveBeenNthCalledWith(1, expect.objectContaining({
    method: 'PUT', body: JSON.stringify({ novaSenha: 'senha-ficticia' }),
  }))
  await usuario.keyboard('{Escape}')
  await waitFor(() => expect(origem).toHaveFocus())

  await usuario.keyboard('{Enter}')
  const reaberto = within(await screen.findByRole('dialog', { name: 'Redefinir senha' }))
  expect(reaberto.getByLabelText('Nova senha')).toHaveValue('')
  expect(reaberto.getByLabelText('Confirmar nova senha')).toHaveValue('')
  await usuario.type(reaberto.getByLabelText('Nova senha'), 'senha-ficticia')
  await usuario.type(reaberto.getByLabelText('Confirmar nova senha'), 'senha-ficticia')
  await usuario.click(reaberto.getByRole('button', { name: 'Confirmar redefinição' }))
  await waitFor(() => expect(origem).toHaveFocus())
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(enviarSenha).toHaveBeenCalledTimes(2)
})
