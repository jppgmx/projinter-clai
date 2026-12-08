import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Sidebar } from '@/components/layout/sidebar'
import { possuiToken, guardarToken } from '@/utils/api-client'
import { sessaoQueryKey } from '@/utils/auth'
import { identidadeTeste, renderizarComRotas } from './test-utils'

function renderizarMenu(url = '/') {
  // gcTime padrão: o Sidebar lê a sessão do cache e ela não pode ser descartada no meio do teste.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(sessaoQueryKey, identidadeTeste)
  return renderizarComRotas(
    [
      { path: '/login', element: <p>Tela de login</p> },
      { path: '*', element: <Sidebar /> },
    ],
    [url],
    queryClient,
  )
}

describe('menu lateral', () => {
  it('mostra Início, o grupo Estudantes e a matrícula de quem está logado', () => {
    renderizarMenu('/')
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Início' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Estudantes' })).toBeInTheDocument()
    expect(screen.getByText(identidadeTeste.matricula)).toBeInTheDocument()
  })

  it('oferece os grupos Estudos de caso e Planos de ação', async () => {
    renderizarMenu('/')
    expect(screen.getByRole('button', { name: 'Estudos de caso' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Planos de ação' }))
    expect(screen.getByRole('link', { name: 'Consultar planos' })).toHaveAttribute('href', '/planos-acao')
    expect(screen.getByRole('link', { name: 'Novo plano' })).toHaveAttribute('href', '/planos-acao/novo')
  })

  it('o grupo começa fechado fora da sua seção e abre e fecha ao clicar', async () => {
    renderizarMenu('/')
    const user = userEvent.setup()
    const grupo = screen.getByRole('button', { name: 'Estudantes' })
    expect(grupo).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Registrar estudante' })).not.toBeInTheDocument()

    await user.click(grupo)
    expect(grupo).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Registrar estudante' })).toBeInTheDocument()

    await user.click(grupo)
    expect(grupo).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: 'Registrar estudante' })).not.toBeInTheDocument()
  })

  it('dentro da seção, o grupo já abre e só o item atual fica ativo', () => {
    renderizarMenu('/estudantes/novo')
    expect(screen.getByRole('button', { name: 'Estudantes' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Registrar estudante' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Consultar estudantes' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current')
  })

  it('na raiz, Início é o item ativo', () => {
    renderizarMenu('/')
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')
  })

  it('clicar num item do grupo navega para a rota dele', async () => {
    const { router } = renderizarMenu('/')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Estudantes' }))
    await user.click(screen.getByRole('link', { name: 'Registrar estudante' }))
    expect(router.state.location.pathname).toBe('/estudantes/novo')
  })

  it('funciona pelo teclado: Tab chega ao grupo e Enter abre', async () => {
    renderizarMenu('/')
    const user = userEvent.setup()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Início' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Estudantes' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Estudantes' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('o botão do menu móvel alterna e Escape fecha devolvendo o foco', async () => {
    renderizarMenu('/')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const botao = screen.getByRole('button', { name: 'Fechar menu' })
    expect(botao).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveFocus()
  })

  it('Sair confirma no servidor, limpa a sessão e vai para /login', async () => {
    guardarToken('token-valido')
    const fetchFalso = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
    const { router, queryClient } = renderizarMenu('/estudantes')

    await userEvent.setup().click(screen.getByRole('button', { name: 'Sair' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('')
    expect(possuiToken()).toBe(false)
    expect(queryClient.getQueryData(sessaoQueryKey)).toBeUndefined()
    expect(fetchFalso).toHaveBeenCalledTimes(1)
    const [url, init] = fetchFalso.mock.calls[0]
    expect(String(url)).toMatch(/\/auth\/logout$/)
    expect(init?.method).toBe('POST')
  })

  it('Sair sem resposta do servidor ainda encerra localmente e avisa em /login?logout=incerto', async () => {
    guardarToken('token-valido')
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    const { router } = renderizarMenu('/estudantes')

    await userEvent.setup().click(screen.getByRole('button', { name: 'Sair' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(router.state.location.search).toBe('?logout=incerto')
    expect(possuiToken()).toBe(false)
  })
})
