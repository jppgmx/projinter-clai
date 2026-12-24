import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { sessaoQueryKey } from '@/features/auth/auth-api'
import { PeiDetailsPage } from '@/features/peis/pei-details-page'
import { PeiFormPage } from '@/features/peis/pei-form-page'
import { PeisListPage } from '@/features/peis/peis-list-page'
import { criarQueryClientTeste, renderizarComRotas } from './test-utils'

const plano = {
  idPei: 'teste',
  nomeEstudante: 'Estudante fictício',
  matriculaEstudante: 'TESTE',
  nomeCurso: 'Curso fictício',
  periodoLetivo: '2026.1',
  ativo: true,
  dados: { historico: 'Texto de teste' },
}

function abrir(caminho: string, role = 'USER') {
  const cliente = criarQueryClientTeste()
  cliente.setQueryDefaults(sessaoQueryKey, { gcTime: Infinity })
  cliente.setQueryData(sessaoQueryKey, { role })
  return renderizarComRotas([
    { path: '/peis', element: <PeisListPage /> },
    { path: '/peis/novo', element: <PeiFormPage /> },
    { path: '/peis/:id', element: <PeiDetailsPage /> },
    { path: '/peis/:id/editar', element: <PeiFormPage /> },
  ], [caminho], cliente)
}

test('mantém filtros e página ao voltar da consulta do plano', async () => {
  const user = userEvent.setup()
  const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async url =>
    Response.json(String(url).endsWith('/teste') ? plano : { itens: [plano], totalPaginas: 2, totalRegistros: 11 }))
  abrir('/peis')
  await user.type(screen.getByLabelText('Matrícula'), 'TESTE')
  await user.selectOptions(screen.getByLabelText('Situação'), 'true')
  await user.click(screen.getByText('Buscar'))
  await user.click(await screen.findByText('Próxima'))
  await user.click(await screen.findByText('Ver PEI'))
  expect(await screen.findByText('Texto de teste')).toBeVisible()
  expect(screen.queryByText('Arquivar PEI')).toBeNull()
  await user.click(screen.getByText('Voltar à consulta de PEIs'))
  expect(await screen.findByText('Página 2 de 2')).toBeVisible()
  expect(String(api.mock.calls.at(-1)?.[0])).toContain('matricula=TESTE&ativo=true&pagina=1&tamanho=10')
})

test('exige seleção e conteúdo, preserva o formulário após conflito e cadastra', async () => {
  const user = userEvent.setup()
  const api = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ itens: [{ matricula: 'TESTE', nomeEstudante: plano.nomeEstudante }] }))
    .mockResolvedValueOnce(Response.json({ detail: 'Já existe um PEI ativo.' }, {
      status: 409, headers: { 'Content-Type': 'application/problem+json' },
    }))
    .mockResolvedValueOnce(Response.json(plano, { status: 201 }))
    .mockImplementation(async () => Response.json(plano))
  abrir('/peis/novo')
  const salvar = screen.getByText('Salvar PEI')
  await user.click(salvar)
  expect(screen.getByRole('alert')).toHaveTextContent('Selecione um estudante')
  await user.type(screen.getByRole('combobox'), 'TES')
  await user.click(await screen.findByRole('option'))
  await user.type(screen.getByLabelText(/Período letivo/), '2026.1')
  await user.click(salvar)
  expect(screen.getByRole('alert')).toHaveTextContent('Preencha pelo menos uma seção')
  const texto = screen.getByRole('textbox', { name: 'Histórico do estudante' })
  await user.type(texto, 'Texto de teste')
  await user.click(salvar)
  expect(await screen.findByText('Já existe um PEI ativo.')).toBeVisible()
  expect(texto).toHaveValue('Texto de teste')
  await user.click(salvar)
  expect(await screen.findByText('PEI cadastrado com sucesso.')).toBeVisible()
  expect(JSON.parse(String(api.mock.calls[2][1]?.body))).toEqual({
    matriculaEstudante: 'TESTE', periodoLetivo: '2026.1', dados: plano.dados,
  })
})

test('envia apenas dados pedagógicos na edição e permite limpar um campo', async () => {
  const user = userEvent.setup()
  const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(plano))
  abrir('/peis/teste/editar')
  await user.clear(await screen.findByDisplayValue('Texto de teste'))
  await user.type(screen.getByRole('textbox', { name: 'Necessidades específicas' }), 'Texto')
  await user.click(screen.getByText('Salvar PEI'))
  expect(await screen.findByText('PEI atualizado com sucesso.')).toBeVisible()
  expect(api.mock.calls[1][1]?.method).toBe('PUT')
  expect(JSON.parse(String(api.mock.calls[1][1]?.body))).toEqual({ historico: '', necessidadesEspecificas: 'Texto' })
})

test('administrador pode cancelar, arquivar e reativar com confirmação', async () => {
  const user = userEvent.setup()
  const api = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json(plano))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json(plano))
  abrir('/peis/teste', 'ADMIN')
  await user.click(await screen.findByText('Arquivar PEI'))
  await user.click(screen.getByText('Cancelar'))
  expect(api).toHaveBeenCalledTimes(1)
  await user.click(screen.getByText('Arquivar PEI'))
  await user.click(screen.getByText('Confirmar'))
  await user.click(await screen.findByText('Reativar PEI'))
  await user.click(screen.getByText('Confirmar'))
  await waitFor(() => expect(screen.getByText('PEI reativado.')).toBeVisible())
  expect(api.mock.calls[1][1]?.method).toBe('DELETE')
  expect(api.mock.calls[2][1]?.method).toBe('PATCH')
  expect(String(api.mock.calls[2][0])).toMatch(/peis\/teste\/ativar$/)
})
