import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RouteObject } from 'react-router-dom'
import { RequireAuth } from '@/components/RequireAuth'
import type { Identidade } from '@/types/auth'
import { ApiError, guardarToken, possuiToken } from '@/utils/api-client'
import { consultarSessao, sessaoQueryKey } from '@/utils/auth'
import { identidadeTeste, renderizarComRotas } from './test-utils'

vi.mock('@/utils/auth', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('@/utils/auth')>()
  return { ...original, consultarSessao: vi.fn(), entrar: vi.fn() }
})

const rotas: RouteObject[] = [
  { path: '/login', element: <p>Tela de login</p> },
  { element: <RequireAuth />, children: [{ path: '/privada', element: <p>Conteúdo protegido</p> }] },
]

function renderizar() {
  // gcTime padrão: com gcTime 0 o dado da sessão sumiria do cache antes da asserção.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderizarComRotas(rotas, ['/privada'], queryClient)
}

describe('RequireAuth', () => {
  beforeEach(() => {
    vi.mocked(consultarSessao).mockReset()
  })

  it('mostra "Verificando sessão…" e não o conteúdo enquanto confirma a sessão', () => {
    vi.mocked(consultarSessao).mockReturnValue(new Promise<Identidade>(() => {}))
    renderizar()
    expect(screen.getByText('Verificando sessão…')).toBeInTheDocument()
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument()
  })

  it('com sessão, mostra o conteúdo e guarda a identidade no cache', async () => {
    vi.mocked(consultarSessao).mockResolvedValue(identidadeTeste)
    const { queryClient } = renderizar()
    expect(await screen.findByText('Conteúdo protegido')).toBeInTheDocument()
    expect(queryClient.getQueryData(sessaoQueryKey)).toEqual(identidadeTeste)
  })

  it('sem sessão (401 e sem token), redireciona para /login', async () => {
    vi.mocked(consultarSessao).mockRejectedValue(new ApiError('Não autenticado.', 401))
    const { router } = renderizar()
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('')
  })

  it('com token e 401, remove o token e redireciona com ?sessao=expirada', async () => {
    guardarToken('token-antigo')
    vi.mocked(consultarSessao).mockRejectedValue(new ApiError('Expirada.', 401))
    const { router } = renderizar()
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?sessao=expirada')
    expect(possuiToken()).toBe(false)
  })

  it('em erro de servidor (não 401), mostra o erro e não redireciona', async () => {
    vi.mocked(consultarSessao).mockRejectedValue(new ApiError('Servidor indisponível.', 500))
    const { router } = renderizar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Servidor indisponível.')
    expect(router.state.location.pathname).toBe('/privada')
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument()
  })

  it('"Tentar novamente" refaz a verificação e abre o conteúdo quando a rede volta', async () => {
    vi.mocked(consultarSessao)
      .mockRejectedValueOnce(new Error('Sem conexão.'))
      .mockResolvedValue(identidadeTeste)
    renderizar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão.')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Conteúdo protegido')).toBeInTheDocument()
  })
})
