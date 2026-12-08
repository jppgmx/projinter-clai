import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { rotas } from '@/app/router'
import { ApiError, guardarToken } from '@/utils/api-client'
import { avisoSessaoExpirada, consultarSessao } from '@/utils/auth'
import { identidadeTeste, renderizarComRotas } from './test-utils'

vi.mock('@/utils/estudantes', async () => {
  const servico = await import('@/mocks/estudantes-servico')
  return { ...servico, listarResumosEstudantes: vi.fn(servico.listarResumosEstudantes) }
})
vi.mock('@/utils/planos-acao', () => import('@/mocks/planos-acao-servico'))
vi.mock('@/utils/estudos-caso', () => import('@/mocks/estudos-caso-servico'))

vi.mock('@/utils/auth', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('@/utils/auth')>()
  return { ...original, consultarSessao: vi.fn(), entrar: vi.fn() }
})

function comSessao() {
  vi.mocked(consultarSessao).mockResolvedValue(identidadeTeste)
}

function semSessao() {
  vi.mocked(consultarSessao).mockRejectedValue(new ApiError('Não autenticado.', 401))
}

describe('roteamento', () => {
  beforeEach(() => {
    vi.mocked(consultarSessao).mockReset()
  })

  it('abre a rota pública /login sem consultar a sessão', async () => {
    renderizarComRotas(rotas, ['/login'])
    expect(await screen.findByRole('form', { name: 'Login' })).toBeInTheDocument()
    expect(consultarSessao).not.toHaveBeenCalled()
  })

  it('sem sessão, uma rota protegida redireciona para /login', async () => {
    semSessao()
    const { router } = renderizarComRotas(rotas, ['/estudantes'])
    expect(await screen.findByRole('form', { name: 'Login' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('')
  })

  it('com token e resposta 401, redireciona para /login com o aviso de sessão expirada', async () => {
    guardarToken('token-antigo')
    semSessao()
    const { router } = renderizarComRotas(rotas, ['/estudantes'])
    expect(await screen.findByRole('alert')).toHaveTextContent(avisoSessaoExpirada)
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('?sessao=expirada')
  })

  it('com sessão, abre a rota protegida', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/estudantes'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Estudantes' })).toBeInTheDocument()
    expect(consultarSessao).toHaveBeenCalled()
  })

  it.each([
    ['/planos-acao/1/editar', '/planos-acao/1'],
    ['/alunos', '/estudantes'],
    ['/planos-estudos/estudos', '/estudos-caso'],
    ['/estudantes/2024001/editar', '/estudantes/2024001'],
    ['/estudos-caso/1/situacao', '/estudos-caso/1'],
    ['/estudos-caso/1/documentos', '/estudos-caso/1'],
    ['/estudos-caso/situacao?id=1', '/estudos-caso/1'],
    ['/estudos-caso/documentos?id=1', '/estudos-caso/1'],
    ['/estudos-caso/situacao', '/estudos-caso'],
    ['/estudos-caso/documentos', '/estudos-caso'],
  ])('substitui %s por %s com sessão', async (origem, destino) => {
    comSessao()
    const { router } = renderizarComRotas(rotas, [origem])
    await waitFor(() => expect(router.state.location.pathname).toBe(destino))
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('exige sessão antes de redirecionar uma URL antiga', async () => {
    semSessao()
    const { router } = renderizarComRotas(rotas, ['/estudos-caso/1/documentos'])
    expect(await screen.findByRole('form', { name: 'Login' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('abre /403 quando a consulta retorna acesso negado', async () => {
    comSessao()
    vi.mocked(listarResumosEstudantes).mockRejectedValueOnce(new ApiError('Acesso negado.', 403))
    const router = createMemoryRouter(rotas, { initialEntries: ['/estudantes'] })
    render(<Providers><RouterProvider router={router} /></Providers>)
    expect(await screen.findByRole('heading', { name: 'Acesso negado' }, { timeout: 3000 })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/403')
  })

  it('mostra somente estudos vinculados ao estudante no histórico', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/estudantes/2024001'])
    expect(await screen.findByRole('link', { name: 'Estudo #1 · 2026.1' })).toHaveAttribute('href', '/estudos-caso/1')
    expect(screen.queryByRole('link', { name: /Estudo #2/ })).not.toBeInTheDocument()
  })

  it('mostra a identidade da sessão em Minha conta e oferece o link no menu', async () => {
    vi.mocked(consultarSessao).mockResolvedValue({ ...identidadeTeste, papeisSetoriais: ['Papel de teste'] })
    renderizarComRotas(rotas, ['/minha-conta'])

    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    const pagina = within(screen.getByRole('main'))
    expect(pagina.getByText(identidadeTeste.matricula)).toBeInTheDocument()
    expect(pagina.getByText(identidadeTeste.role)).toBeInTheDocument()
    expect(pagina.getByText('Papel de teste')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Minha conta/ })).toHaveAttribute('aria-current', 'page')
    expect(consultarSessao).toHaveBeenCalledTimes(1)
  })

  it('exige sessão para abrir Minha conta', async () => {
    semSessao()
    const { router } = renderizarComRotas(rotas, ['/minha-conta'])
    expect(await screen.findByRole('form', { name: 'Login' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('com sessão, a raiz abre o painel', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
  })

  it('com sessão, uma URL desconhecida mostra a página 404 e não o login', async () => {
    comSessao()
    const { router } = renderizarComRotas(rotas, ['/rota-que-nao-existe'])
    expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/rota-que-nao-existe')
    expect(screen.getByRole('link', { name: /voltar ao início/i })).toHaveAttribute('href', '/')
  })

  it('sem sessão, uma URL desconhecida também leva ao /login', async () => {
    semSessao()
    const { router } = renderizarComRotas(rotas, ['/rota-que-nao-existe'])
    expect(await screen.findByRole('form', { name: 'Login' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('o menu oferece links para consultar e criar planos de ação', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/'])
    // Espera os dois blocos de dados do painel carregarem antes de olhar os links.
    expect(await screen.findByText('Estudo #1 · 2026.1')).toBeInTheDocument()
    const destinos = screen.getAllByRole('link', { hidden: true }).map((link) => link.getAttribute('href') ?? '')
    expect(destinos).toEqual(expect.arrayContaining(['/planos-acao', '/planos-acao/novo']))
  })

  it.each([
    ['/planos-acao', 'Planos de ação', 'Nenhum plano de ação encontrado.'],
    ['/planos-acao/novo', 'Novo plano de ação', 'Campos com * são obrigatórios.'],
    ['/planos-acao/999', 'Plano de ação', '404 · Plano de ação não encontrado.'],
  ])('com sessão, abre %s', async (caminho, titulo, mensagem) => {
    comSessao()
    renderizarComRotas(rotas, [caminho])
    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument()
    expect(await screen.findByText(mensagem)).toBeInTheDocument()
  })

  it('com sessão, o painel leva às telas de estudos de caso', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/'])
    expect(await screen.findByText('Estudo #1 · 2026.1')).toBeInTheDocument()
    const destinos = screen.getAllByRole('link', { hidden: true }).map((link) => link.getAttribute('href') ?? '')
    expect(destinos).toEqual(expect.arrayContaining(['/estudos-caso', '/estudos-caso/novo', '/estudos-caso/1']))
  })

  it('com sessão, abre a lista de estudos de caso', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/estudos-caso'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Estudos de caso' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Ana Beatriz Souza' })).toHaveAttribute('href', '/estudos-caso/1')
  })

  it('com sessão, abre o detalhe de um estudo de caso', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/estudos-caso/1'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Estudo de caso #1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Editar Período letivo' })).toHaveTextContent('2026.1')
  })

  it('com sessão, abre o formulário de novo estudo de caso', async () => {
    comSessao()
    renderizarComRotas(rotas, ['/estudos-caso/novo'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Abrir estudo de caso' })).toBeInTheDocument()
  })

  it('cria e edita um plano de um estudo trancado no modo simulado', async () => {
    comSessao()
    const { router } = renderizarComRotas(rotas, ['/planos-acao/novo'])
    await screen.findByRole('option', { name: /2023005/ })
    fireEvent.change(screen.getByLabelText(/Estudante \*/), { target: { value: '2023005' } })
    await screen.findByRole('option', { name: /Estudo #2/ })
    fireEvent.change(screen.getByLabelText(/Estudo de caso \*/), { target: { value: '2' } })
    expect(screen.getByText('Trancado')).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Estudo #1/ })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Período letivo/), { target: { value: '2026.2' } })
    fireEvent.change(screen.getByLabelText(/Comorbidade relevante/), { target: { value: 'Sim' } })
    for (const campo of [/Medicação contínua/, /Frequenta serviços de apoio/, /Apresentou documentos comprobatórios/]) {
      fireEvent.change(screen.getByLabelText(campo), { target: { value: 'Não' } })
    }
    for (const campo of [/Identificação das necessidades/, /Relato de avanços/, /Principais demandas/, /Propostas iniciais/]) {
      fireEvent.change(screen.getByLabelText(campo), { target: { value: 'Texto fictício de teste' } })
    }

    fireEvent.click(screen.getByRole('button', { name: 'Criar plano de ação' }))
    expect(await screen.findByText('Se informar Sim, descreva quais.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/planos-acao/novo')
    fireEvent.change(screen.getByLabelText(/Quais/), { target: { value: 'Complemento fictício' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar plano de ação' }))

    await screen.findByRole('heading', { level: 1, name: 'Plano de ação #1' })
    expect(router.state.location.pathname).toBe('/planos-acao/1')
    expect(screen.getByLabelText(/Quais/)).toHaveValue('Complemento fictício')
    fireEvent.change(screen.getByLabelText(/Período letivo/), { target: { value: '2027.1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(await screen.findByText('Plano de ação salvo.')).toBeInTheDocument()
  })
})
