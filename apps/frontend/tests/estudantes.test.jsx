import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { EstudanteCreatePage } from '@/pages/estudantes/Novo'
import { EstudanteDetailsPage } from '@/pages/estudantes/Detalhes'
import { EstudanteEditPage } from '@/pages/estudantes/Editar'
import { estudantesApi } from '@/services/estudantesService'
import { notificar } from '@/lib/notificar'
import { EstudantesListPage } from '@/pages/estudantes/Lista'





import { renderizarComRotas } from './test-utils'

const cursosFicticios = [
  { idCurso: 1, nomeCurso: 'Sistemas para Internet' },
  { idCurso: 2, nomeCurso: 'Engenharia Civil' },
]

const estudanteResumoFicticio = {
  matricula: '20260001',
  nomeEstudante: 'Estudante Fictício Um',
  curso: cursosFicticios[0],
  turma: 'TSI-2026',
  periodoIngresso: '2026.1',
}

const estudanteDetalhesFicticio = {
  matricula: '20260001',
  nomeEstudante: 'Estudante Fictício Um',
  curso: cursosFicticios[0],
  turma: 'TSI-2026',
  periodoIngresso: '2026.1',
  dataNascimentoIdade: '10/05/2005 (21 anos)',
  telefoneEstudante: '(83) 99999-0000',
  emailEstudante: 'estudante.ficticio@exemplo.test',
  nomeResponsavel: 'Responsável Fictício',
  grauParentesco: 'Mãe',
  telefoneResponsavel: '(83) 98888-0000',
  emailResponsavel: 'responsavel.ficticio@exemplo.test',
  estudosDeCaso: [
    {
      idEstudoCaso: 10,
      periodoLetivo: '2026.1',
      datasAtendimentoAnamnese: '12/03/2026',
      origemEncaminhamento: 'Docente',
      origemEncaminhamentoOutro: null,
      motivoPrincipal: 'Acompanhamento pedagógico fictício',
      demandaEstudante: 'Organização de estudos',
      demandaFamiliaResponsavel: null,
      demandaEquipeEscolar: null,
      dataFechamento: null,
    },
  ],
}

describe('Cliente estudantesApi', () => {
  test('consulta cursos, lista estudantes com e sem filtro, detalha, registra e atualiza', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/cursos') {
        return Response.json(cursosFicticios)
      }
      if (url === '/api/estudantes') {
        if (init?.method === 'POST') {
          return Response.json(estudanteResumoFicticio, { status: 201 })
        }
        return Response.json([estudanteResumoFicticio])
      }
      if (url === '/api/estudantes?busca=Fict%C3%ADcio') {
        return Response.json([estudanteResumoFicticio])
      }
      if (url === '/api/estudantes/20260001') {
        return Response.json(estudanteDetalhesFicticio)
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    await expect(estudantesApi.listarCursos()).resolves.toEqual(cursosFicticios)
    await expect(estudantesApi.consultar()).resolves.toEqual([estudanteResumoFicticio])
    await expect(estudantesApi.consultar('  Fictício  ')).resolves.toEqual([
      estudanteResumoFicticio,
    ])
    await expect(estudantesApi.detalhar('20260001')).resolves.toEqual(
      estudanteDetalhesFicticio,
    )

    const payload = {
      matricula: '20260001',
      nomeEstudante: 'Estudante Fictício Um',
      curso: { idCurso: 1 },
      turma: 'TSI-2026',
      periodoIngresso: '2026.1',
      dataNascimentoIdade: '10/05/2005 (21 anos)',
      telefoneEstudante: null,
      emailEstudante: null,
      nomeResponsavel: null,
      grauParentesco: null,
      telefoneResponsavel: null,
      emailResponsavel: null,
    }

    await expect(estudantesApi.registrar(payload)).resolves.toEqual(estudanteResumoFicticio)
    await expect(estudantesApi.atualizar('20260001', payload)).resolves.toEqual(
      estudanteDetalhesFicticio,
    )
    expect(fetchSpy).toHaveBeenCalledTimes(6)
  })
})

describe('Páginas React de estudantes', () => {
  test('mantém a data antiga em texto quando ela não é editada', async () => {
    const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (String(url).endsWith('/cursos'))
        return Response.json([{ idCurso: 1, nomeCurso: 'Curso fictício' }])
      if (init?.method === 'PUT') return new Response(null, { status: 204 })
      return Response.json({
        matricula: 'TESTE',
        nomeEstudante: 'Estudante fictício',
        curso: { idCurso: 1 },
        turma: 'A',
        periodoIngresso: '2026.1',
        dataNascimentoIdade: '20 anos',
      })
    })
    renderizarComRotas(
      [{ path: '/estudantes/:matricula/editar', element: <EstudanteEditPage /> }],
      ['/estudantes/TESTE/editar'],
    )
    expect(await screen.findByText(/Valor salvo: 20 anos/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar estudante' }))
    await waitFor(() => {
      const put = api.mock.calls.find(([, init]) => init?.method === 'PUT')
      expect(JSON.parse(put[1].body).dataNascimentoIdade).toBe('20 anos')
    })
  })

  test('combina filtros, navega sem perdê-los e limpa a consulta', async () => {
    const user = userEvent.setup()
    const requisicoes = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = new URL(String(input), 'http://localhost')
      if (url.pathname === '/api/cursos') return Response.json(cursosFicticios)
      const params = url.searchParams
      requisicoes.push(params)
      const pagina = Number(params.get('pagina'))
      const itens = pagina === 0 ? [estudanteResumoFicticio] : [
        { ...estudanteResumoFicticio, matricula: '20260002', nomeEstudante: 'Estudante Fictício Dois' },
      ]
      return Response.json({ itens, pagina, tamanho: 10, totalRegistros: 11, totalPaginas: 2 })
    })

    renderizarComRotas(
      [{ path: '/estudantes', element: <EstudantesListPage /> }],
      ['/estudantes'],
    )

    expect(await screen.findByText('Estudante Fictício Um')).toBeInTheDocument()
    expect(screen.getByText('20260001')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    await user.type(screen.getByLabelText('Nome ou matrícula'), ' Fictício ')
    await user.type(screen.getByLabelText('Turma'), ' TSI-2026 ')
    await user.selectOptions(screen.getByLabelText('Curso'), '1')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await user.click(await screen.findByRole('button', { name: 'Próxima' }))
    expect(await screen.findByText('Estudante Fictício Dois')).toBeInTheDocument()
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled()
    expect(Object.fromEntries(requisicoes.at(-1))).toEqual({
      pagina: '1', tamanho: '10', busca: 'Fictício', turma: 'TSI-2026', idCurso: '1',
    })
    await user.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument()
    expect(screen.getByLabelText('Curso')).toHaveValue('1')
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByLabelText('Nome ou matrícula')).toHaveValue('')
    expect(screen.getByLabelText('Turma')).toHaveValue('')
    expect(screen.getByLabelText('Curso')).toHaveValue('')
  })

  test('reinicia a paginação ao buscar e informa quando não há resultados', async () => {
    const user = userEvent.setup()
    vi.spyOn(estudantesApi, 'listarCursos').mockResolvedValue(cursosFicticios)
    const consultar = vi.spyOn(estudantesApi, 'consultarPagina').mockResolvedValue({
      itens: [], pagina: 0, tamanho: 10, totalRegistros: 0, totalPaginas: 0,
    })
    renderizarComRotas(
      [{ path: '/estudantes', element: <EstudantesListPage /> }],
      ['/estudantes?pagina=3&idCurso=2'],
    )
    expect(await screen.findByText('Esta página não possui estudantes.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Turma'), 'inexistente')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(await screen.findByText('Nenhum estudante encontrado.')).toBeInTheDocument()
    expect(consultar).toHaveBeenLastCalledWith({ busca: '', turma: 'inexistente', idCurso: '2' }, 0)
  })

  test('EstudanteCreatePage exibe erros por campo de ProblemDetail e registra estudante com sucesso', async () => {
    const sucesso = vi.spyOn(notificar, 'sucesso')
    const erro = vi.spyOn(notificar, 'erro')
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/cursos') {
        return Response.json(cursosFicticios)
      }
      if (url === '/api/estudantes' && init?.method === 'POST') {
        return Response.json(estudanteResumoFicticio, { status: 201 })
      }
      return Response.json([])
    })

    renderizarComRotas(
      [{ path: '/estudantes/novo', element: <EstudanteCreatePage /> }],
      ['/estudantes/novo'],
    )

    expect(await screen.findByLabelText('Matrícula *')).toBeInTheDocument()

    fetchSpy.mockImplementationOnce(async () =>
      Response.json(
        {
          title: 'Dados inválidos',
          status: 400,
          detail: 'Verifique os campos obrigatórios do estudante.',
          campos: {
            matricula: 'Matrícula já cadastrada ou inválida.',
            'curso.idCurso': 'Selecione um curso válido.',
          },
        },
        { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await user.selectOptions(screen.getByLabelText('Curso *'), '1')
    await user.type(screen.getByLabelText('Matrícula *'), '20260001')
    await user.type(screen.getByLabelText('Nome completo *'), 'Estudante Fictício Um')
    await user.type(screen.getByLabelText('Turma *'), 'TSI-2026')
    await user.type(screen.getByLabelText('Período de ingresso *'), '2026.1')
    const nascimento = screen.getByLabelText('Data de nascimento *')
    expect(nascimento).toHaveAttribute('type', 'date')
    await user.type(nascimento, '2005-05-10')
    expect(nascimento).toHaveValue('2005-05-10')
    const parentesco = screen.getByRole('combobox', { name: 'Grau de parentesco' })
    expect(parentesco).toHaveValue('')
    await user.selectOptions(parentesco, 'Pai')

    await user.click(screen.getByRole('button', { name: 'Registrar estudante' }))

    await waitFor(() =>
      expect(erro).toHaveBeenCalledWith('Verifique os campos obrigatórios do estudante.'),
    )
    expect(parentesco).toHaveValue('Pai')
    expect(JSON.parse(String(fetchSpy.mock.calls.at(-1)?.[1]?.body))).toMatchObject({
      dataNascimentoIdade: '2005-05-10',
      grauParentesco: 'Pai',
    })
    expect(screen.getByText('Matrícula já cadastrada ou inválida.')).toBeInTheDocument()
    expect(screen.getByText('Selecione um curso válido.')).toBeInTheDocument()
    expect(screen.getByLabelText('Matrícula *')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Curso *')).toHaveAttribute('aria-invalid', 'true')

    await user.click(screen.getByRole('button', { name: 'Registrar estudante' }))

    await waitFor(() =>
      expect(sucesso).toHaveBeenCalledWith('Estudante registrado com sucesso.'),
    )
  })

  test('EstudanteDetailsPage exibe dados cadastrais, histórico de estudos e trata 404 ProblemDetail', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json(estudanteDetalhesFicticio))

    renderizarComRotas(
      [{ path: '/estudantes/:matricula', element: <EstudanteDetailsPage /> }],
      ['/estudantes/20260001'],
    )

    expect(await screen.findByText('Estudante Fictício Um')).toBeInTheDocument()
    expect(screen.getByText('Acompanhamento pedagógico fictício')).toBeInTheDocument()
    expect(screen.getByText('Estudo de caso 10 — 2026.1')).toBeInTheDocument()

    fetchSpy.mockResolvedValueOnce(
      Response.json(
        { title: 'Recurso não encontrado', status: 404, detail: 'Não encontrado.' },
        { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    renderizarComRotas(
      [{ path: '/estudantes/:matricula', element: <EstudanteDetailsPage /> }],
      ['/estudantes/99999999'],
    )

    expect(await screen.findByText('Estudante não encontrado.')).toBeInTheDocument()
  })

  test('preserva o parentesco antigo e permite alterar, restaurar ou limpar a seleção', async () => {
    const user = userEvent.setup()
    const cadastro = { ...estudanteDetalhesFicticio, grauParentesco: 'Bisavó' }
    const atualizar = vi.spyOn(estudantesApi, 'atualizar').mockResolvedValue(cadastro)
    vi.spyOn(estudantesApi, 'listarCursos').mockResolvedValue(cursosFicticios)
    vi.spyOn(estudantesApi, 'detalhar').mockResolvedValue(cadastro)

    renderizarComRotas(
      [{ path: '/estudantes/:matricula/editar', element: <EstudanteEditPage /> }],
      ['/estudantes/20260001/editar'],
    )

    const campo = await screen.findByRole('combobox', { name: 'Grau de parentesco' })
    expect(campo).toHaveValue('Bisavó')
    await user.selectOptions(campo, 'Mãe')
    expect(campo).toHaveValue('Mãe')
    await user.selectOptions(campo, 'Bisavó')
    expect(campo).toHaveValue('Bisavó')
    await user.selectOptions(campo, '')
    await user.click(screen.getByRole('button', { name: 'Atualizar estudante' }))
    expect(atualizar).toHaveBeenCalledWith('20260001', expect.objectContaining({ grauParentesco: null }))
  })

  test('EstudanteEditPage carrega dados, exige recarga em 409 ProblemDetail e salva após recarregar', async () => {
    const user = userEvent.setup()
    let retornarConflito = true

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/cursos') {
        return Response.json(cursosFicticios)
      }
      if (url === '/api/estudantes/20260001' && init?.method === 'PUT') {
        if (retornarConflito) {
          return Response.json(
            {
              title: 'Conflito',
              status: 409,
              detail: 'Conflito ao atualizar estudante.',
            },
            { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
          )
        }
        return Response.json({
          ...estudanteDetalhesFicticio,
          nomeEstudante: 'Estudante Fictício Atualizado',
        })
      }
      return Response.json(estudanteDetalhesFicticio)
    })

    renderizarComRotas(
      [{ path: '/estudantes/:matricula/editar', element: <EstudanteEditPage /> }],
      ['/estudantes/20260001/editar'],
    )

    const campoNome = await screen.findByLabelText('Nome completo *')
    const nascimento = screen.getByLabelText('Data de nascimento *')
    expect(nascimento).toHaveAttribute('type', 'date')
    expect(nascimento).toHaveValue('2005-05-10')
    expect(screen.getByRole('combobox', { name: 'Grau de parentesco' })).toHaveValue('Mãe')
    expect(campoNome).toHaveValue('Estudante Fictício Um')

    await user.clear(campoNome)
    await user.type(campoNome, 'Estudante Fictício Atualizado')
    const erro = vi.spyOn(notificar, 'erro')
    await user.click(screen.getByRole('button', { name: 'Atualizar estudante' }))

    await waitFor(() => expect(erro).toHaveBeenCalledWith('Conflito ao atualizar estudante.'))
    expect(screen.getByRole('button', { name: 'Atualizar estudante' })).toBeDisabled()

    retornarConflito = false
    await user.click(screen.getByRole('button', { name: 'Recarregar dados' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Atualizar estudante' })).toBeEnabled()
    })

    const sucesso = vi.spyOn(notificar, 'sucesso')
    await user.click(screen.getByRole('button', { name: 'Atualizar estudante' }))
    await waitFor(() =>
      expect(sucesso).toHaveBeenCalledWith(
        'Cadastro atualizado com sucesso. A matrícula e o histórico foram preservados.',
      ),
    )
  })
})
