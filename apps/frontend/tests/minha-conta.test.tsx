import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { rotas } from '@/app/router'
import { sessaoQueryKey } from '@/features/auth/auth-api'
import { MinhaContaPage } from '@/features/auth/minha-conta-page'
import { guardarToken } from '@/shared/api/auth-http'
import { criarQueryClientTeste, renderizarComponente, renderizarComRotas } from './test-utils'

afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

test.each(['USER', 'ADMIN'])('mostra a identidade de %s sem repetir a consulta', async (role) => {
  guardarToken('token-de-teste')
  const papeisSetoriais = role === 'USER' ? ['Equipe CLAI'] : []
  const fetchApi = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({ id: 1, matricula: '123', role, papeisSetoriais }),
  )

  const queryClient = criarQueryClientTeste()
  queryClient.setQueryDefaults(sessaoQueryKey, { gcTime: Infinity })
  renderizarComRotas(rotas, ['/minha-conta'], queryClient)
  const conteudo = within(await screen.findByRole('main'))
  expect(conteudo.getByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
  expect(conteudo.getByText('123')).toBeInTheDocument()
  expect(conteudo.getByText(role)).toBeInTheDocument()
  expect(conteudo.getByText(papeisSetoriais[0] ?? 'Nenhum papel setorial informado.')).toBeInTheDocument()
  expect(fetchApi).toHaveBeenCalledTimes(1)
  expect(fetchApi.mock.calls[0][0]).toMatch(/auth\/me$/)

  fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
  expect(screen.getByRole('link', { name: 'Minha conta 123' })).toHaveAttribute('href', '/minha-conta')
})

test('redireciona para o login quando a sessão expirou', async () => {
  guardarToken('token-expirado')
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({}, { status: 401 }))
  const { router } = renderizarComRotas(rotas, ['/minha-conta'])

  await screen.findByText(/Sua sessão expirou/)
  expect(router.state.location.pathname).toBe('/login')
  expect(router.state.location.search).toBe('?sessao=expirada')
})

test('mostra erro se o cache não tiver identidade', () => {
  renderizarComponente(<MinhaContaPage />)
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível ler a identidade')
})
