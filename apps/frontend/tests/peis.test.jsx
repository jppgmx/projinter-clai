import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { sessaoQueryKey } from '@/services/authService'
import { PeiDetailsPage } from '@/pages/peis/Detalhes'
import { PeiFormPage } from '@/pages/peis/Formulario'
import { PeisListPage } from '@/pages/peis/Lista'
import { criarQueryClientTeste, renderizarComRotas } from './test-utils'
import { notificar } from '@/lib/notificar'

const plano = {
  idPei: 'teste',
  nomeEstudante: 'Estudante fictício',
  matriculaEstudante: 'TESTE',
  nomeCurso: 'Curso fictício',
  periodoLetivo: '2026.1',
  ativo: true,
  dados: {
    historico: 'Texto de teste',
    necessidadesEspecificas: 'Texto acessível',
    conhecimentosHabilidadesInteresses: 'Leitura',
    dificuldadesApresentadas: 'Letras pequenas',
    propostasAdaptacoes: 'Fonte ampliada',
  },
}

function abrir(caminho, role = 'USER') {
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
  await user.type(screen.getByLabelText('Nome ou matrícula'), '2026')
  await waitFor(() => expect(String(api.mock.calls.at(-1)?.[0])).toContain('matricula=2026'))
  await user.selectOptions(screen.getByLabelText('Situação'), 'true')
  await user.click(await screen.findByText('Próxima'))
  await user.click(await screen.findByText('Ver PEI'))
  expect(await screen.findByText('Texto de teste')).toBeVisible()
  expect(screen.queryByText('Arquivar PEI')).toBeNull()
  await user.click(screen.getByText('Voltar à consulta de PEIs'))
  expect(await screen.findByText('Página 2 de 2')).toBeVisible()
  expect(String(api.mock.calls.at(-1)?.[0])).toContain('matricula=2026&ativo=true&pagina=1&tamanho=10')
})

test('filtra automaticamente a partir de três caracteres e limpa os filtros', async () => {
  const user = userEvent.setup()
  const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    Response.json({ itens: [plano], totalPaginas: 1, totalRegistros: 1 }))
  abrir('/peis')
  const campo = screen.getByRole('searchbox')
  await user.type(campo, 'An')
  expect(api).toHaveBeenCalledTimes(1)
  await user.type(campo, 'a')
  await waitFor(() => expect(String(api.mock.calls.at(-1)?.[0])).toContain('nome=Ana'))
  expect(campo).toHaveFocus()
  await user.selectOptions(screen.getByLabelText('Situação'), 'false')
  expect(String(api.mock.calls.at(-1)?.[0])).toContain('nome=Ana&ativo=false')
  await user.click(screen.getByText('Limpar'))
  expect(campo).toHaveValue('')
  expect(String(api.mock.calls.at(-1)?.[0])).toMatch(/peis\?pagina=0&tamanho=10$/)
})

test('exige seleção e conteúdo, preserva o formulário após conflito e cadastra', async () => {
  const user = userEvent.setup()
  vi.spyOn(notificar, 'sucesso')
  const api = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ itens: [{ matricula: 'TESTE', nomeEstudante: plano.nomeEstudante }] }))
    .mockResolvedValueOnce(Response.json({ detail: 'Já existe um PEI ativo.' }, {
      status: 409, headers: { 'Content-Type': 'application/problem+json' },
    }))
    .mockResolvedValueOnce(Response.json(plano, { status: 201 }))
    .mockImplementation(async () => Response.json(plano))
  abrir('/peis/novo')
  const habilidades = screen.getByRole('textbox', { name: /Conhecimentos/ })
  const propostas = screen.getByRole('textbox', { name: /Propostas/ })
  expect(habilidades).toBeRequired()
  expect(propostas).toBeRequired()
  for (const campo of screen.getAllByRole('textbox')) expect(campo).toBeRequired()
  expect(screen.getByRole('combobox')).toBeRequired()
  expect(screen.getByLabelText(/Período letivo/)).toBeRequired()
  const salvar = screen.getByText('Salvar PEI')
  await user.click(salvar)
  expect(screen.getByRole('alert')).toHaveTextContent('Selecione um estudante')
  await user.type(screen.getByRole('combobox'), 'TES')
  await user.click(await screen.findByRole('option'))
  await user.type(screen.getByLabelText(/Período letivo/), '2026.1')
  await user.click(salvar)
  expect(screen.getByRole('alert')).toHaveTextContent('Preencha as cinco seções obrigatórias')
  expect(screen.getAllByText('Preencha esta seção.')).toHaveLength(5)
  await user.type(screen.getByRole('textbox', { name: 'Necessidades específicas' }), plano.dados.necessidadesEspecificas)
  await user.type(screen.getByRole('textbox', { name: 'Dificuldades apresentadas' }), plano.dados.dificuldadesApresentadas)
  await user.type(habilidades, plano.dados.conhecimentosHabilidadesInteresses)
  await user.type(propostas, '   ')
  await user.click(salvar)
  expect(propostas).toBeInvalid()
  expect(api).toHaveBeenCalledTimes(1)
  await user.type(propostas, plano.dados.propostasAdaptacoes)
  const texto = screen.getByRole('textbox', { name: 'Histórico do estudante' })
  await user.type(texto, 'Texto de teste')
  await user.click(salvar)
  expect(await screen.findByText('Já existe um PEI ativo.')).toBeVisible()
  expect(texto).toHaveValue('Texto de teste')
  await user.click(salvar)
  await waitFor(() => expect(notificar.sucesso).toHaveBeenCalledWith('PEI cadastrado com sucesso.'))
  expect(JSON.parse(String(api.mock.calls[2][1]?.body))).toEqual({
    matriculaEstudante: 'TESTE', periodoLetivo: '2026.1', dados: plano.dados,
  })
})

test('impede apagar uma seção e envia apenas dados pedagógicos na edição', async () => {
  const user = userEvent.setup()
  const sucesso = vi.spyOn(notificar, 'sucesso')
  const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(plano))
  abrir('/peis/teste/editar')
  await user.clear(await screen.findByDisplayValue('Texto de teste'))
  await user.click(screen.getByText('Salvar PEI'))
  expect(screen.getByText('Preencha esta seção.')).toBeVisible()
  expect(api).toHaveBeenCalledTimes(1)
  await user.type(screen.getByRole('textbox', { name: 'Histórico do estudante' }), 'Atualizado')
  await user.click(screen.getByText('Salvar PEI'))
  await waitFor(() => expect(sucesso).toHaveBeenCalledWith('PEI atualizado com sucesso.'))
  expect(api.mock.calls[1][1]?.method).toBe('PUT')
  expect(JSON.parse(String(api.mock.calls[1][1]?.body))).toEqual({ ...plano.dados, historico: 'Atualizado' })
})

test('mantém o PEI arquivado quando já existe outro ativo para o estudante', async () => {
  const user = userEvent.setup()
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ ...plano, ativo: false }))
    .mockResolvedValueOnce(Response.json({ detail: 'O estudante já possui um PEI ativo.' }, {
      status: 409, headers: { 'Content-Type': 'application/problem+json' },
    }))
  abrir('/peis/teste', 'ADMIN')
  await user.click(await screen.findByText('Reativar PEI'))
  await user.click(screen.getByText('Confirmar'))
  expect(await screen.findByRole('alert')).toHaveTextContent('O estudante já possui um PEI ativo.')
  expect(screen.getByText('Arquivado')).toBeVisible()
  expect(screen.getByText('Reativar PEI')).toBeEnabled()
})

test('distingue falha de consulta de uma lista vazia e permite tentar novamente', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ detail: 'Falha de consulta.' }, {
      status: 503, headers: { 'Content-Type': 'application/problem+json' },
    }))
    .mockResolvedValueOnce(Response.json({ itens: [], totalPaginas: 0, totalRegistros: 0 }))
  abrir('/peis')
  expect(await screen.findByRole('alert')).toHaveTextContent('Falha de consulta.')
  expect(screen.queryByText('Nenhum PEI encontrado.')).toBeNull()
  await userEvent.click(screen.getByText('Tentar novamente'))
  expect(await screen.findByText('Nenhum PEI encontrado.')).toBeVisible()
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
