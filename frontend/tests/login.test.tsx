import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Login } from '@/pages/Login'
import { ApiError } from '@/utils/api-client'
import { avisoLogout, avisoSessaoExpirada, entrar, sessaoQueryKey } from '@/utils/auth'
import { identidadeTeste, renderizarComRotas } from './test-utils'

vi.mock('@/utils/auth', async (importarOriginal) => {
  const original = await importarOriginal<typeof import('@/utils/auth')>()
  return { ...original, consultarSessao: vi.fn(), entrar: vi.fn() }
})

function renderizar(url = '/login') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderizarComRotas(
    [
      { path: '/login', element: <Login /> },
      { path: '/', element: <p>Painel</p> },
    ],
    [url],
    queryClient,
  )
}

async function preencherEEnviar(matricula: string, senha: string) {
  const user = userEvent.setup()
  if (matricula) await user.type(screen.getByLabelText('Matrícula'), matricula)
  if (senha) await user.type(screen.getByLabelText('Senha'), senha)
  await user.click(screen.getByRole('button', { name: 'Login' }))
}

describe('página de login', () => {
  beforeEach(() => {
    vi.mocked(entrar).mockReset()
  })

  it('formulário vazio: mostra o erro da matrícula, foca o campo e não chama a API', async () => {
    renderizar()
    await preencherEEnviar('', '')
    expect(screen.getByText('Informe a matrícula (até 30 caracteres).')).toBeInTheDocument()
    expect(screen.getByLabelText('Matrícula')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Matrícula')).toHaveFocus()
    expect(entrar).not.toHaveBeenCalled()
  })

  it('sem senha: mostra o erro da senha e foca o campo', async () => {
    renderizar()
    await preencherEEnviar('2024001', '')
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveFocus()
    expect(entrar).not.toHaveBeenCalled()
  })

  it('credenciais corretas: guarda a sessão no cache e vai para o painel', async () => {
    vi.mocked(entrar).mockResolvedValue(identidadeTeste)
    const { router, queryClient } = renderizar()
    await preencherEEnviar('2024001', 'segredo')
    expect(await screen.findByText('Painel')).toBeInTheDocument()
    expect(entrar).toHaveBeenCalledWith('2024001', 'segredo')
    expect(router.state.location.pathname).toBe('/')
    expect(queryClient.getQueryData(sessaoQueryKey)).toEqual(identidadeTeste)
  })

  it('401: mostra "Credenciais inválidas." e continua no login', async () => {
    vi.mocked(entrar).mockRejectedValue(new ApiError('Não autorizado.', 401))
    const { router } = renderizar()
    await preencherEEnviar('2024001', 'errada')
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.getByRole('button', { name: 'Login' })).toBeEnabled()
  })

  it('outro erro da API: mostra a mensagem recebida', async () => {
    vi.mocked(entrar).mockRejectedValue(new ApiError('Sem conexão com o servidor.', 0))
    renderizar()
    await preencherEEnviar('2024001', 'segredo')
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão com o servidor.')
  })

  it('erro inesperado: mostra a mensagem genérica', async () => {
    vi.mocked(entrar).mockRejectedValue(new Error('falha qualquer'))
    renderizar()
    await preencherEEnviar('2024001', 'segredo')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar. Tente novamente.')
  })

  it('mostra o aviso de sessão expirada vindo da URL', () => {
    renderizar('/login?sessao=expirada')
    expect(screen.getByRole('alert')).toHaveTextContent(avisoSessaoExpirada)
  })

  it('mostra o aviso de saída não confirmada vindo da URL', () => {
    renderizar('/login?logout=incerto')
    expect(screen.getByRole('alert')).toHaveTextContent(avisoLogout)
  })
})
