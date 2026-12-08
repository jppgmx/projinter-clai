import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { rotas } from '@/app/router'
import { guardarToken } from '@/utils/api-client'
import { identidadeTeste, renderizarComRotas } from './test-utils'

const admin = { ...identidadeTeste, role: 'ADMIN', papeisSetoriais: ['Apoio'] }
const outraConta = { ...admin, id: 8, matricula: 'outra.teste', role: 'USER' }
const fetchMock = vi.fn()
const instante = '2026-01-01T12:00:00Z'
let role = 'ADMIN'
let expirada = false
let outraAtiva = true

function abrir(caminho: string) {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderizarComRotas(rotas, [caminho], cliente)
}

beforeEach(() => {
  role = 'ADMIN'
  expirada = false
  outraAtiva = true
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
    const { pathname, searchParams } = new URL(url, 'https://teste.invalid')
    if (pathname === '/api/auth/me') return Response.json({ ...admin, role, papeisSetoriais: ['ADMIN'] })
    if (pathname === '/api/admin/contas') {
      if (expirada) return Response.json({ title: 'Sessão expirada' }, { status: 401 })
      const contas = [
        { ...admin, ativa: true, ultimoAcessoEm: null },
        { ...outraConta, ativa: outraAtiva, ultimoAcessoEm: null },
      ].filter((conta) =>
        (!searchParams.has('role') || conta.role === searchParams.get('role')) &&
        (!searchParams.has('ativa') || String(conta.ativa) === searchParams.get('ativa')),
      )
      const tamanho = Number(searchParams.get('tamanho'))
      return Response.json({ conteudo: contas.slice(0, tamanho), total: contas.length, pagina: 0, tamanho })
    }
    if (pathname === `/api/admin/contas/${outraConta.id}/desativar` && init.method === 'PATCH') {
      outraAtiva = false
      return Response.json({ ...outraConta, ativa: false })
    }
    if (pathname === `/api/admin/contas/${admin.id}` && init.method === 'PUT') {
      expirada = true
      return Response.json(admin)
    }
    if (pathname === `/api/admin/contas/${admin.id}/sessoes`) {
      return Response.json([{ id: 'opaca', criadaEm: instante, ultimaAtividadeEm: instante, ativa: true }])
    }
    if (pathname === '/api/estudos-caso') return Response.json([{ idEstudoCaso: 1, status: 'TRANCADO' }])
    if (pathname === '/api/estudantes' || pathname === '/api/planos-acao') return Response.json([])
    return Response.json({ title: 'Rota inesperada no teste' }, { status: 500 })
  })
})

it.each(['/admin', '/admin/contas'])('redireciona USER ao acessar %s mesmo com papel setorial ADMIN', async (caminho) => {
  role = 'USER'
  const { router } = abrir(caminho)
  await screen.findByRole('heading', { name: 'Acesso negado' }, { timeout: 3500 })
  expect(router.state.location.pathname).toBe('/403')
  expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument()
  expect(fetchMock.mock.calls.every(([url]) => url === '/api/auth/me')).toBe(true)
})

it('oferece o menu ao ADMIN e protege as ações na própria conta', async () => {
  abrir('/admin')
  const menu = within(await screen.findByRole('navigation', { name: 'Navegação principal' }))
  expect(menu.getByRole('link', { name: 'Administração' })).toHaveAttribute('href', '/admin')
  expect(menu.queryByRole('button', { name: 'Administração' })).not.toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Administração' })).not.toBeInTheDocument()
  await screen.findByRole('rowheader', { name: admin.matricula })
  const linha = within(screen.getByRole('row', { name: new RegExp(admin.matricula) }))
  const outra = within(screen.getByRole('row', { name: new RegExp(outraConta.matricula) }))
  expect(outra.getByRole('button', { name: /Desativar/ })).toBeEnabled()
  expect(linha.queryByRole('button', { name: /Desativar|Redefinir senha/ })).not.toBeInTheDocument()
  fireEvent.click(linha.getByRole('button', { name: /Sessões/ }))
  const sessoes = within(screen.getByRole('region', { name: 'Sessões da conta' }))
  await sessoes.findByRole('table')
  expect(sessoes.queryByRole('button', { name: /Revogar/ })).not.toBeInTheDocument()
  fireEvent.click(sessoes.getByRole('button', { name: 'Fechar' }))
  fireEvent.click(linha.getByRole('button', { name: /Editar/ }))
  const edicao = within(screen.getByRole('region', { name: 'Editar conta' }))
  expect(edicao.getByLabelText('Perfil')).toBeDisabled()
  expect(edicao.getByText(/Sua sessão será encerrada/)).toBeInTheDocument()
})

it('atualiza os próprios papéis e leva ao login quando a lista retorna 401', async () => {
  guardarToken('token-ficticio')
  const { router } = abrir('/admin')
  fireEvent.click(await screen.findByRole('button', { name: `Editar ${admin.matricula}` }))
  const edicao = within(screen.getByRole('region', { name: 'Editar conta' }))
  fireEvent.change(edicao.getByLabelText('Papéis setoriais'), { target: { value: 'Orientação' } })
  fireEvent.click(edicao.getByRole('button', { name: 'Adicionar papel' }))
  fireEvent.click(edicao.getByRole('button', { name: 'Salvar' }))
  await screen.findByRole('form', { name: 'Login' })
  expect(router.state.location.pathname).toBe('/login')
  expect(router.state.location.search).toBe('?sessao=expirada')
})

it('monta os cartões com as listagens e mantém os outros resultados quando contas falha', async () => {
  const servir = fetchMock.getMockImplementation()!
  fetchMock.mockImplementation((url: string, init: RequestInit) => url.includes('ativa=false')
    ? Promise.resolve(Response.json({ title: 'Indisponível' }, { status: 404 }))
    : servir(url, init))
  abrir('/admin')
  await screen.findByText('Gestão de contas indisponível neste ambiente')
  await screen.findByText('trancado')
  await screen.findByRole('table', { name: 'Contas' })
  const topo = screen.getByRole('heading', { name: 'Visão geral' })
  const contas = screen.getByRole('heading', { name: 'Contas' })
  expect(topo.compareDocumentPosition(contas) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'Contas totais' }).parentElement).toHaveTextContent('2')
    expect(screen.getByRole('heading', { name: 'Estudantes' }).parentElement).toHaveTextContent('0')
    expect(screen.getByRole('heading', { name: 'Planos de ação' }).parentElement).toHaveTextContent('0')
  })
  const urls = fetchMock.mock.calls.map(([url]) => new URL(url, 'https://teste.invalid'))
  expect(urls.filter(({ pathname, searchParams }) => pathname === '/api/admin/contas' && searchParams.get('tamanho') === '1').map(({ search }) => search).sort()).toEqual([
    '?pagina=0&tamanho=1',
    '?pagina=0&tamanho=1&ativa=false',
    '?pagina=0&tamanho=1&ativa=true',
    '?pagina=0&tamanho=1&role=ADMIN',
  ])
  expect(urls.filter(({ pathname }) => pathname.startsWith('/api/admin')).every(({ pathname }) => pathname === '/api/admin/contas')).toBe(true)
})

it('substitui a URL antiga do ADMIN pela página única', async () => {
  const { router } = abrir('/admin/contas')
  await screen.findByRole('heading', { level: 1, name: 'Administração' })
  expect(router.state.location.pathname).toBe('/admin')
  expect(router.state.historyAction).toBe('REPLACE')
})

it('atualiza a lista e os cartões de contagem após desativar uma conta', async () => {
  abrir('/admin')
  const cartao = async (nome: string) => (await screen.findByRole('heading', { name: nome })).parentElement
  const ativas = await cartao('Contas ativas')
  const inativas = await cartao('Contas inativas')
  await waitFor(() => {
    expect(ativas).toHaveTextContent('2')
    expect(inativas).toHaveTextContent('0')
  })

  fireEvent.click(await screen.findByRole('button', { name: `Desativar ${outraConta.matricula}` }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar desativação' }))
  await waitFor(() => {
    expect(screen.getByRole('button', { name: `Ativar ${outraConta.matricula}` })).toBeEnabled()
    expect(ativas).toHaveTextContent('1')
    expect(inativas).toHaveTextContent('1')
  })
})
