import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { PlanoAcaoCreatePage } from '@/features/planos-acao/plano-acao-create-page'
import { PlanoAcaoEditPage } from '@/features/planos-acao/plano-acao-edit-page'
import { PlanosAcaoListPage } from '@/features/planos-acao/planos-acao-list-page'
import type { DadosPlanoAcao, PlanoAcao } from '@/features/planos-acao/types'
import { renderizarComRotas } from './test-utils'

const dadosFicticios: DadosPlanoAcao = {
  periodoLetivo: '2026.1',
  comorbidadeRelevanteFlagQuais: 'Texto sintético',
  medicacaoContinuaFlagQuais: 'Texto sintético',
  frequentaServicosApoioFlagQuais: 'Texto sintético',
  apresentouDocsComprobatoriosFlagQuais: 'Texto sintético',
  identificacaoNecessidadesConsideracoes: 'Texto sintético',
  relatoAvancosDificuldadesPotencialidades: 'Texto sintético',
  principaisDemandasCaso: 'Texto sintético',
  propostasIniciaisIntervencao: 'Texto sintético',
  assinaturaCoordenadorClai: null,
}

const planoFicticio: PlanoAcao = {
  ...dadosFicticios,
  idPlanoAcao: 4,
  idEstudoCaso: 8,
  matriculaEstudante: 'TESTE-A',
  dataEmissao: '2026-01-01',
}

const estudantesFicticios = [
  { matricula: 'TESTE-A', nomeEstudante: 'Estudante de teste A' },
  { matricula: 'TESTE-B', nomeEstudante: 'Estudante de teste B' },
]

function abrir(caminho = '/planos-acao') {
  return renderizarComRotas([
    { path: '/planos-acao', element: <PlanosAcaoListPage /> },
    { path: '/planos-acao/novo', element: <PlanoAcaoCreatePage /> },
    { path: '/planos-acao/:id/editar', element: <PlanoAcaoEditPage /> },
  ], [caminho])
}

function problema(detail: string, status: number, campos?: Record<string, string>) {
  return Response.json({ detail, campos }, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

test('mostra carregamento, alerta e lista vazia após nova tentativa', async () => {
  const fetchApi = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(problema('Falha de consulta.', 503))
    .mockResolvedValueOnce(Response.json([]))
  abrir()

  expect(screen.getByRole('status')).toHaveTextContent('Carregando planos')
  expect(await screen.findByRole('alert')).toHaveTextContent('Falha de consulta.')
  await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
  expect(await screen.findByText('Nenhum plano de ação cadastrado.')).toHaveAttribute('role', 'status')
  expect(fetchApi).toHaveBeenCalledTimes(2)
})

test('cria com o estudo retornado para o estudante, inclusive quando arquivado', async () => {
  let criada = false
  const fetchApi = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const caminho = String(input)
    if (caminho.endsWith('/estudantes')) return Response.json(estudantesFicticios)
    if (caminho.endsWith('/estudos-caso?matricula=TESTE-B')) return Response.json([])
    if (caminho.endsWith('/estudos-caso?matricula=TESTE-A')) {
      return Response.json([{
        idEstudoCaso: 8, matriculaEstudante: 'TESTE-A', periodoLetivo: '2026.1',
        status: 'ARQUIVADO', editavel: false,
      }])
    }
    if (caminho.endsWith('/planos-acao') && init?.method === 'POST') {
      criada = true
      return Response.json(planoFicticio, { status: 201 })
    }
    if (caminho.endsWith('/planos-acao')) return Response.json(criada ? [planoFicticio] : [])
    throw new Error('Requisição inesperada no teste.')
  })
  const user = userEvent.setup()
  abrir('/planos-acao/novo')
  await screen.findByRole('option', { name: /Estudante de teste A/ })
  const estudante = screen.getByLabelText('Estudante *')
  const estudo = screen.getByLabelText('Estudo de caso *')
  const salvar = screen.getByRole('button', { name: 'Salvar plano' })

  await user.selectOptions(estudante, 'TESTE-A')
  await screen.findByRole('option', { name: /Estudo 8.*Arquivado/ })
  await user.selectOptions(estudo, '8')
  await user.selectOptions(estudante, 'TESTE-B')
  expect(await screen.findByText('Este estudante ainda não tem estudos de caso.')).toBeVisible()
  expect(estudo).toHaveValue('')
  expect(salvar).toBeDisabled()

  await user.selectOptions(estudante, 'TESTE-A')
  await screen.findByRole('option', { name: /Estudo 8/ })
  await user.selectOptions(estudo, '8')
  await waitFor(() => expect(salvar).toBeEnabled())
  const periodo = screen.getByLabelText('Período letivo *')
  expect(periodo).toHaveAttribute('maxlength', '20')
  await user.click(salvar)
  expect(periodo).toHaveFocus()
  expect(periodo).toHaveAccessibleDescription('Preencha este campo.')

  for (const [campo, valor] of Object.entries(dadosFicticios)) {
    if (valor !== null) fireEvent.change(document.getElementById(campo)!, { target: { value: valor } })
  }
  await user.click(salvar)
  expect(await screen.findByRole('table', { name: 'Planos de ação' })).toHaveTextContent('TESTE-A')
  const chamada = fetchApi.mock.calls.find(([, init]) => init?.method === 'POST')
  expect(chamada?.[0]).toMatch(/\/planos-acao$/)
  expect(JSON.parse(String(chamada?.[1]?.body))).toEqual({ idEstudoCaso: 8, dados: dadosFicticios })
})

test('mostra ProblemDetail e permite escolher outro estudo sem apagar o formulário', async () => {
  const fetchApi = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    if (String(input).endsWith('/estudantes')) return Response.json(estudantesFicticios)
    if (init?.method === 'POST') return problema('Estudo de caso não encontrado.', 404)
    return Response.json([{
      idEstudoCaso: 8, matriculaEstudante: 'TESTE-A', periodoLetivo: '2026.1',
      status: 'TRANCADO', editavel: false,
    }])
  })
  const user = userEvent.setup()
  abrir('/planos-acao/novo')
  await screen.findByRole('option', { name: /Estudante de teste A/ })
  await user.selectOptions(screen.getByLabelText('Estudante *'), 'TESTE-A')
  await screen.findByRole('option', { name: /Estudo 8.*Trancado/ })
  await user.selectOptions(screen.getByLabelText('Estudo de caso *'), '8')
  for (const [campo, valor] of Object.entries(dadosFicticios)) {
    if (valor !== null) fireEvent.change(document.getElementById(campo)!, { target: { value: valor } })
  }
  await user.click(screen.getByRole('button', { name: 'Salvar plano' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Estudo de caso não encontrado.')
  await user.click(screen.getByRole('button', { name: 'Atualizar estudos de caso' }))
  expect(screen.getByLabelText('Estudo de caso *')).toHaveValue('')
  expect(screen.getByLabelText('Período letivo *')).toHaveValue('2026.1')
  await waitFor(() => expect(fetchApi.mock.calls.filter(([url]) => String(url).includes('/estudos-caso'))).toHaveLength(2))
})

test('edita por URL direta, associa erro da API ao campo e reenvia só os dados editáveis', async () => {
  let tentativas = 0
  const fetchApi = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) => {
    if (init?.method !== 'PUT') {
      return Response.json([{ ...planoFicticio, assinaturaCoordenadorClai: 'Assinatura de teste' }])
    }
    tentativas += 1
    return tentativas === 1
      ? problema('Confira o período.', 400, { periodoLetivo: 'Período inválido.' })
      : Response.json({ ...planoFicticio, periodoLetivo: '2026.2' })
  })
  const user = userEvent.setup()
  abrir('/planos-acao/4/editar')
  const periodo = await screen.findByLabelText('Período letivo *')
  expect(screen.getByText('TESTE-A')).toBeVisible()
  await user.clear(screen.getByLabelText(/Assinatura da coordenação/))
  await user.click(screen.getByRole('button', { name: 'Salvar plano' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Confira o período.')
  expect(periodo).toHaveAccessibleDescription('Período inválido.')
  await user.clear(periodo)
  await user.type(periodo, '2026.2')
  await user.click(screen.getByRole('button', { name: 'Salvar plano' }))
  expect(await screen.findByRole('heading', { name: 'Planos de ação' })).toBeVisible()
  const chamadas = fetchApi.mock.calls.filter(([, init]) => init?.method === 'PUT')
  expect(chamadas).toHaveLength(2)
  expect(chamadas[1]?.[0]).toMatch(/\/planos-acao\/4$/)
  expect(JSON.parse(String(chamadas[1]?.[1]?.body))).toEqual({ ...dadosFicticios, periodoLetivo: '2026.2' })
})

test('mostra o estado de plano ausente na edição', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([]))
  abrir('/planos-acao/4/editar')
  expect(await screen.findByText('Plano de ação não encontrado.')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Salvar plano' })).toBeNull()
})

test('permite cancelar pelo teclado e mantém o plano após falha até confirmar com sucesso', async () => {
  let tentativas = 0
  const fetchApi = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) => {
    if (init?.method !== 'DELETE') return Response.json(tentativas === 2 ? [] : [planoFicticio])
    tentativas += 1
    return tentativas === 1 ? problema('Falha de exclusão.', 503) : new Response(null, { status: 204 })
  })
  const user = userEvent.setup()
  abrir()
  const excluir = await screen.findByRole('button', { name: 'Excluir plano 4' })
  await user.click(excluir)
  expect(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(excluir).toHaveFocus())
  expect(fetchApi).toHaveBeenCalledTimes(1)
  await user.keyboard('{Enter}')
  await user.click(screen.getByRole('button', { name: 'Confirmar exclusão' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Falha de exclusão.')
  expect(excluir).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Confirmar exclusão' }))
  expect(await screen.findByText('Nenhum plano de ação cadastrado.')).toBeVisible()
  expect(fetchApi.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(2)
  await waitFor(() => expect(screen.getByRole('link', { name: 'Criar plano' })).toHaveFocus())
})
