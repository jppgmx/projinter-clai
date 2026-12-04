import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { rotas } from '@/app/router'
import { possuiToken, guardarToken } from '@/shared/api/auth-http'
import { renderizarComRotas } from './test-utils'

const matricula = 'FUNC-TESTE'
const token = 'jwt-ficticio'

function montarSessao(papeisSetoriais: string[] = ['COORDENAÇÃO', 'ATENDIMENTO']) {
  guardarToken(token)
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    if (String(input) === '/api/auth/me') {
      expect(new Headers(init?.headers).get('Authorization')).toBe(`Bearer ${token}`)
      return Response.json({ id: 7, matricula, role: 'USER', papeisSetoriais })
    }
    if (String(input) === '/api/auth/logout') {
      return new Response(null, { status: 204 })
    }
    return Response.json([])
  })
}

async function tabularAte(usuario: ReturnType<typeof userEvent.setup>, destino: HTMLElement) {
  for (let passo = 0; passo < 25 && document.activeElement !== destino; passo++) {
    await usuario.tab()
  }
  expect(destino).toHaveFocus()
}

test('acesso direto exibe a identidade confirmada com uma única chamada a /auth/me', async () => {
  const fetchMock = montarSessao()
  const { router } = renderizarComRotas(rotas, ['/minha-conta'])

  expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
  const pagina = within(screen.getByRole('main'))
  expect(router.state.location.pathname).toBe('/minha-conta')
  expect(pagina.getByText('Matrícula')).toBeInTheDocument()
  expect(pagina.getByText(matricula)).toBeInTheDocument()
  expect(pagina.getByText('Perfil')).toBeInTheDocument()
  expect(pagina.getByText('USER')).toBeInTheDocument()
  expect(pagina.getByText('Papéis setoriais')).toBeInTheDocument()
  expect(pagina.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['COORDENAÇÃO', 'ATENDIMENTO'])
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/auth/me'])
})

test('informa quando a sessão não tem papéis setoriais', async () => {
  montarSessao([])
  renderizarComRotas(rotas, ['/minha-conta'])

  expect(await screen.findByText('Nenhum papel setorial atribuído.')).toBeInTheDocument()
})

test('acesso direto sem sessão redireciona para o login', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({ detail: 'Autenticação necessária.' }, { status: 401 }),
  )
  const { router } = renderizarComRotas(rotas, ['/minha-conta'])

  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  expect(screen.queryByRole('heading', { name: 'Minha conta' })).not.toBeInTheDocument()
})

test('alcança Sair pelo teclado e encerra a sessão a partir da página', async () => {
  const fetchMock = montarSessao()
  const usuario = userEvent.setup()
  const { router } = renderizarComRotas(rotas, ['/minha-conta'])
  await screen.findByRole('heading', { name: 'Minha conta' })
  const sair = within(screen.getByRole('main')).getByRole('button', { name: 'Sair' })

  await tabularAte(usuario, sair)
  await usuario.keyboard('{Enter}')

  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  const chamadaLogout = fetchMock.mock.calls.find(([url]) => url === '/api/auth/logout')
  expect(chamadaLogout?.[1]?.method).toBe('POST')
  expect(new Headers(chamadaLogout?.[1]?.headers).get('Authorization')).toBe(`Bearer ${token}`)
  expect(possuiToken()).toBe(false)
})

test('o cartão de matrícula é alcançável pelo teclado e abre Minha conta', async () => {
  montarSessao()
  const usuario = userEvent.setup()
  const { router } = renderizarComRotas(rotas, ['/'])
  const link = await screen.findByRole('link', { name: `Minha conta, Matrícula ${matricula}` })

  expect(link).toHaveAttribute('href', '/minha-conta')
  await tabularAte(usuario, link)
  await usuario.keyboard('{Enter}')

  expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/minha-conta')
})
