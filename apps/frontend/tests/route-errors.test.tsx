import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { rotas } from '@/app/router'
import { guardarToken, possuiToken } from '@/shared/api/auth-http'
import { renderizarComRotas } from './test-utils'

vi.mock('@/features/auth/login-page', () => ({
  LoginPage: () => { throw new Error('detalhe interno do login') },
}))

vi.mock('@/features/dashboard/dashboard-page', () => ({
  DashboardPage: () => { throw new Error('detalhe interno do conteúdo') },
}))

const identidade = { id: 1, matricula: 'TESTE', role: 'USER', papeisSetoriais: ['CLAI'] }

function autenticar(responder: (url: string, init?: RequestInit) => Response = () => Response.json([])) {
  guardarToken('token-de-teste')
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input)
    return url.endsWith('/auth/me') ? Response.json(identidade) : responder(url, init)
  })
}

function negarAcesso() {
  return Response.json({ detail: 'detalhe reservado da API' }, { status: 403 })
}

test.each(['/planos-acao', '/planos-acao/1/editar', '/planos-acao/novo'])(
  'mostra 403 no layout sem redirecionar quando o carregamento de %s é negado',
  async (caminho) => {
    autenticar(negarAcesso)
    const { router } = renderizarComRotas(rotas, [caminho])

    const conteudo = within(await screen.findByRole('main'))
    expect(await conteudo.findByRole('heading', { name: 'Acesso negado' })).toBeInTheDocument()
    expect(conteudo.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('complementary')).toBeInTheDocument()
    expect(screen.queryByText('detalhe reservado da API')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe(caminho)
    expect(possuiToken()).toBe(true)
  },
)

test('mantém o formulário e a sessão quando salvar recebe 403', async () => {
  autenticar((_url, init) => init?.method === 'PUT' ? negarAcesso() : Response.json([{
    idPlanoAcao: 1, matriculaEstudante: 'TESTE', idEstudoCaso: 2, dataEmissao: '2026-01-01',
    periodoLetivo: '2026.1', comorbidadeRelevanteFlagQuais: 'Texto sintético',
    medicacaoContinuaFlagQuais: 'Texto sintético', frequentaServicosApoioFlagQuais: 'Texto sintético',
    apresentouDocsComprobatoriosFlagQuais: 'Texto sintético', identificacaoNecessidadesConsideracoes: 'Texto sintético',
    relatoAvancosDificuldadesPotencialidades: 'Texto sintético', principaisDemandasCaso: 'Texto sintético',
    propostasIniciaisIntervencao: 'Texto sintético', assinaturaCoordenadorClai: null,
  }]))
  const { router } = renderizarComRotas(rotas, ['/planos-acao/1/editar'])
  const user = userEvent.setup()
  const periodo = await screen.findByLabelText('Período letivo *')
  await user.clear(periodo)
  await user.type(periodo, '2026.2')
  await user.click(screen.getByRole('button', { name: 'Salvar plano' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('detalhe reservado da API')
  expect(periodo).toHaveValue('2026.2')
  expect(router.state.location.pathname).toBe('/planos-acao/1/editar')
  expect(possuiToken()).toBe(true)
})

test('abre a rota explícita de acesso negado', async () => {
  autenticar()
  renderizarComRotas(rotas, ['/403'])
  expect(await screen.findByRole('heading', { name: 'Acesso negado' })).toBeInTheDocument()
})

test('mantém o layout e oculta a causa de um erro de renderização da área autenticada', async () => {
  autenticar()
  renderizarComRotas(rotas, ['/'])
  expect(await screen.findByRole('heading', { name: 'Erro inesperado' })).toBeInTheDocument()
  expect(screen.getByRole('complementary')).toBeInTheDocument()
  expect(screen.queryByText('detalhe interno do conteúdo')).not.toBeInTheDocument()
})

test('mostra o limite raiz quando a rota pública falha', async () => {
  renderizarComRotas(rotas, ['/login'])
  expect(await screen.findByRole('heading', { name: 'Erro inesperado' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Recarregar página' })).toBeInTheDocument()
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  expect(screen.queryByText('detalhe interno do login')).not.toBeInTheDocument()
})

test('mantém a página não encontrada para endereço desconhecido', async () => {
  autenticar()
  renderizarComRotas(rotas, ['/rota-inexistente'])
  expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
})
