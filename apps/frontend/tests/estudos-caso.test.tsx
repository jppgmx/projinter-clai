import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import type { ResumoEstudante } from '@/features/estudantes/types'
import {
  CAMPOS_PROFISSIONAIS,
  CAMPOS_TEXTO_ESTUDO_CASO,
  SECOES_ESTUDO_CASO,
  validarSimComDescricao,
} from '@/features/estudos-caso/campos-estudo-caso'
import { EstudoCasoCreatePage } from '@/features/estudos-caso/estudo-caso-create-page'
import { EstudoCasoDocumentosPage } from '@/features/estudos-caso/estudo-caso-documentos-page'
import { EstudoCasoSituacaoPage } from '@/features/estudos-caso/estudo-caso-situacao-page'
import { estudosCasoApi } from '@/features/estudos-caso/estudos-caso-api'
import { EstudosCasoEditPage } from '@/features/estudos-caso/estudos-caso-edit-page'
import type {
  DocumentoResumo,
  EstudoCasoEdicao,
  ProfissionalResponsavel,
  ResumoEstudoCaso,
  SituacaoEstudoCaso,
} from '@/features/estudos-caso/types'
import { renderizarComRotas } from './test-utils'

const estudantesFicticios: ResumoEstudante[] = [
  {
    matricula: '20260001',
    nomeEstudante: 'Estudante Fictício Um',
    turma: 'TSI-2026',
    periodoIngresso: '2026.1',
  },
]

const profissionaisFicticios: ProfissionalResponsavel[] = [
  {
    idProfissional: 1,
    nomeProfissional: 'Profissional Fictício CLAI',
    papelCargo: 'Psicopedagogo(a)',
  },
]

const resumoEstudoFicticio: ResumoEstudoCaso = {
  idEstudoCaso: 5,
  matriculaEstudante: '20260001',
  nomeEstudante: 'Estudante Fictício Um',
  periodoLetivo: '2026.1',
  status: 'EM_ANDAMENTO',
  editavel: true,
}

function criarEstudoEdicaoFicticio(
  parcial?: Partial<EstudoCasoEdicao>,
): EstudoCasoEdicao {
  const campos: Record<string, string | null> = {}
  CAMPOS_TEXTO_ESTUDO_CASO.forEach((chave) => {
    campos[chave] = null
  })
  campos.periodoLetivo = '2026.1'
  campos.datasAtendimentoAnamnese = '10/03/2026'
  campos.origemEncaminhamento = 'CLAI'
  campos.motivoPrincipal = 'Motivo inicial fictício'
  campos.deficienciaNecessidadeInformada = 'Não informado'
  campos.docsComprobatoriosFlagQuais = 'Não informado'
  campos.condicaoAssociadaFlagQuais = 'Não informado'
  campos.medicacaoContinuaFlagQuais = 'Não informado'

  return {
    idEstudoCaso: 5,
    matriculaEstudante: '20260001',
    nomeEstudante: 'Estudante Fictício Um',
    campos,
    profissionais: {
      idProfissionalResponsavel: 1,
      idPsicopedagogoAssinatura: null,
      idCoordenadorClaiAssinatura: null,
    },
    arquivado: false,
    trancado: false,
    dataFechamento: null,
    status: 'EM_ANDAMENTO',
    editavel: true,
    motivoBloqueio: null,
    ...parcial,
  }
}

const situacaoFicticia: SituacaoEstudoCaso = {
  idEstudoCaso: 5,
  matriculaEstudante: '20260001',
  arquivado: false,
  dataArquivamento: null,
  motivoArquivamento: null,
  trancado: false,
  dataTrancamento: null,
  justificativaTrancamento: null,
  dataFechamento: null,
}

const documentoFicticio: DocumentoResumo = {
  idDocumento: 12,
  nomeArquivo: 'relatorio-ficticio.pdf',
  tipoMime: 'application/pdf',
  tamanhoBytes: 2048,
  dataUpload: '2026-03-15T14:30:00',
}

describe('Metadados e regras de campos de estudo de caso', () => {
  test('SECOES_ESTUDO_CASO mapeia exatamente os 57 campos de texto e 3 campos de profissionais', () => {
    const todosCamposSecoes = SECOES_ESTUDO_CASO.flatMap((secao) =>
      secao.campos.map((c) => c.key),
    )
    const esperados = [...CAMPOS_TEXTO_ESTUDO_CASO, ...CAMPOS_PROFISSIONAIS]

    expect(CAMPOS_TEXTO_ESTUDO_CASO).toHaveLength(57)
    expect(CAMPOS_PROFISSIONAIS).toHaveLength(3)
    expect(todosCamposSecoes).toHaveLength(60)
    expect(new Set(todosCamposSecoes)).toEqual(new Set(esperados))
  })

  test('validarSimComDescricao rejeita "Sim" sem descrição e aceita demais valores', () => {
    expect(validarSimComDescricao('Sim')).toBe(false)
    expect(validarSimComDescricao('sim:')).toBe(false)
    expect(validarSimComDescricao('Sim - ')).toBe(false)
    expect(validarSimComDescricao('Sim: Declaração institucional')).toBe(true)
    expect(validarSimComDescricao('Não')).toBe(true)
    expect(validarSimComDescricao('Não informado')).toBe(true)
  })
})

describe('Cliente estudosCasoApi', () => {
  test('executa operações de estudo de caso, situação e documentos (multipart e blob)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/estudos-caso?matricula=20260001') {
        return Response.json([resumoEstudoFicticio])
      }
      if (url === '/api/estudos-caso/profissionais') {
        return Response.json(profissionaisFicticios)
      }
      if (url === '/api/estudos-caso/5/situacao') {
        return Response.json(situacaoFicticia)
      }
      if (url === '/api/estudos-caso/5/arquivar' && init?.method === 'PATCH') {
        return Response.json({
          ...situacaoFicticia,
          arquivado: true,
          motivoArquivamento: 'Motivo fictício',
        })
      }
      if (url === '/api/estudos-caso/5/documentos' && init?.method === 'POST') {
        expect(init.body).toBeInstanceOf(FormData)
        return Response.json([documentoFicticio], { status: 201 })
      }
      if (url === '/api/estudos-caso/5/documentos/12/download') {
        return new Response('conteudo-pdf-ficticio', {
          headers: { 'Content-Type': 'application/pdf' },
        })
      }
      if (url === '/api/estudos-caso/5/documentos/12' && init?.method === 'DELETE') {
        return new Response(null, { status: 204 })
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    await expect(estudosCasoApi.listar('20260001')).resolves.toEqual([resumoEstudoFicticio])
    await expect(estudosCasoApi.listarProfissionais()).resolves.toEqual(
      profissionaisFicticios,
    )
    await expect(estudosCasoApi.obterSituacao(5)).resolves.toEqual(situacaoFicticia)
    await expect(estudosCasoApi.arquivar(5, 'Motivo fictício')).resolves.toMatchObject({
      arquivado: true,
      motivoArquivamento: 'Motivo fictício',
    })

    const arquivo = new File(['conteudo'], 'teste.pdf', { type: 'application/pdf' })
    await expect(estudosCasoApi.anexarDocumentos(5, [arquivo])).resolves.toEqual([
      documentoFicticio,
    ])
    const blob = await estudosCasoApi.obterArquivoDocumento(5, 12, 'download')
    expect(blob.type).toBe('application/pdf')
    await expect(estudosCasoApi.removerDocumento(5, 12)).resolves.toBeUndefined()
  })
})

describe('Páginas React de estudos de caso', () => {
  test('busca a partir de três caracteres, atualiza sugestões e exige uma escolha válida', async () => {
    const user = userEvent.setup()
    const buscas: string[] = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = new URL(String(input), 'http://localhost')
      if (url.pathname === '/api/estudos-caso/profissionais') return Response.json(profissionaisFicticios)
      buscas.push(url.search)
      const itens = url.searchParams.get('busca') === '202'
        ? Array.from({ length: 5 }, (_, i) => ({ ...estudantesFicticios[0], matricula: '202' + i }))
        : estudantesFicticios
      return Response.json({ itens, pagina: 0, tamanho: 5, totalRegistros: itens.length, totalPaginas: 1 })
    })
    renderizarComRotas(
      [{ path: '/estudos-caso/novo', element: <EstudoCasoCreatePage /> }],
      ['/estudos-caso/novo'],
    )
    const campo = await screen.findByLabelText('Estudante *')
    await waitFor(() => expect(campo).toBeEnabled())
    expect(campo).toHaveAttribute('type', 'search')
    await user.type(campo, '20')
    expect(buscas).toHaveLength(0)
    await user.type(campo, '2')
    expect(await screen.findAllByRole('option', { name: /Estudante Fictício/ })).toHaveLength(5)
    expect(buscas).toEqual(['?pagina=0&tamanho=5&busca=202'])
    await user.type(campo, '6')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await screen.findByRole('option', { name: /20260001/ })
    await user.keyboard('{ArrowDown}{Enter}')
    expect(campo).toHaveValue('Estudante Fictício Um (20260001)')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.clear(campo)
    await user.type(campo, 'Fictício')
    await user.click(screen.getByRole('button', { name: 'Abrir estudo de caso' }))
    expect(screen.getByText('Selecione um estudante nas sugestões.')).toBeInTheDocument()
    await user.click(campo)
    await user.click(await screen.findByRole('option', { name: /20260001/ }))
    expect(screen.getByText('Estudante selecionado.')).toBeInTheDocument()
    expect(campo).toHaveAttribute('aria-invalid', 'false')
  })

  test('EstudoCasoCreatePage pré-seleciona matrícula da URL, exige descrição em "Outro" e "Sim" e abre estudo', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/estudantes/20260001') {
        return Response.json(estudantesFicticios[0])
      }
      if (url === '/api/estudos-caso/profissionais') {
        return Response.json(profissionaisFicticios)
      }
      if (url === '/api/estudos-caso' && init?.method === 'POST') {
        return Response.json(
          {
            idEstudoCaso: 15,
            matriculaEstudante: '20260001',
            periodoLetivo: '2026.1',
            profissionalResponsavel: profissionaisFicticios[0],
            status: 'EM_ANDAMENTO',
            statusDescricao: 'Em andamento',
          },
          { status: 201 },
        )
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    renderizarComRotas(
      [{ path: '/estudos-caso/novo', element: <EstudoCasoCreatePage /> }],
      ['/estudos-caso/novo?matricula=20260001'],
    )

    const campoEstudante = await screen.findByLabelText('Estudante *')
    await waitFor(() => {
      expect(campoEstudante).toHaveValue('Estudante Fictício Um (20260001)')
    })

    await user.selectOptions(screen.getByLabelText('Profissional responsável *'), '1')
    await user.type(screen.getByLabelText('Período letivo *'), '2026.1')
    await user.type(
      screen.getByLabelText('Datas de atendimento / anamnese *'),
      '18/03/2026',
    )
    await user.selectOptions(screen.getByLabelText('Origem do encaminhamento *'), 'Outro')

    const campoOutraOrigem = await screen.findByLabelText('Descreva a outra origem *')
    await user.type(campoOutraOrigem, 'Setor Pedagógico Externo')
    await user.type(
      screen.getByLabelText('Motivo principal do encaminhamento *'),
      'Motivo fictício de abertura',
    )
    await user.type(
      screen.getByLabelText('Deficiência / necessidade informada *'),
      'Não informado',
    )
    await user.type(
      screen.getByLabelText('Documentos comprobatórios informados *'),
      'Sim',
    )
    await user.type(
      screen.getByLabelText('Condição associada informada *'),
      'Não',
    )
    await user.type(
      screen.getByLabelText('Medicação contínua informada *'),
      'Não',
    )

    await user.click(screen.getByRole('button', { name: 'Abrir estudo de caso' }))

    expect(screen.getByText('Se informar Sim, descreva quais.')).toBeInTheDocument()

    const campoDocs = screen.getByLabelText('Documentos comprobatórios informados *')
    await user.clear(campoDocs)
    await user.type(campoDocs, 'Sim: Declaração acadêmica fictícia')

    await user.click(screen.getByRole('button', { name: 'Abrir estudo de caso' }))

    expect(
      await screen.findByText('Estudo de caso 15 aberto com sucesso.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/Responsável: Profissional Fictício CLAI/)).toBeInTheDocument()
  })

  test('EstudosCasoEditPage envia apenas o diff dos campos alterados no PUT e trata ProblemDetail', async () => {
    const user = userEvent.setup()
    let corpoRecebidoNoPut: unknown = null

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/estudos-caso') {
        return Response.json([resumoEstudoFicticio])
      }
      if (url === '/api/estudos-caso/profissionais') {
        return Response.json(profissionaisFicticios)
      }
      if (url === '/api/estudos-caso/5' && init?.method === 'PUT') {
        corpoRecebidoNoPut = JSON.parse(String(init.body))
        return Response.json(
          criarEstudoEdicaoFicticio({
            campos: {
              ...criarEstudoEdicaoFicticio().campos,
              historicoEscolar: 'Histórico escolar atualizado no teste',
            },
          }),
        )
      }
      if (url === '/api/estudos-caso/5') {
        return Response.json(criarEstudoEdicaoFicticio())
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    renderizarComRotas(
      [{ path: '/estudos-caso/:id', element: <EstudosCasoEditPage /> }],
      ['/estudos-caso/5'],
    )

    const campoHistorico = await screen.findByLabelText('Histórico escolar')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    expect(screen.getByText('Não há alterações para salvar.')).toBeInTheDocument()

    await user.type(campoHistorico, 'Histórico escolar atualizado no teste')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    await waitFor(() => {
      expect(
        screen.getByText('Estudo de caso atualizado com sucesso.'),
      ).toBeInTheDocument()
    })

    expect(corpoRecebidoNoPut).toEqual({
      campos: {
        historicoEscolar: 'Histórico escolar atualizado no teste',
      },
      profissionais: {},
    })
  })

  test('EstudoCasoDocumentosPage lista documentos vinculados, valida arquivos vazios e remove laudo com confirmação', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/estudos-caso') {
        return Response.json([resumoEstudoFicticio])
      }
      if (url === '/api/estudos-caso/5') {
        return Response.json(criarEstudoEdicaoFicticio())
      }
      if (url === '/api/estudos-caso/5/documentos') {
        return Response.json([documentoFicticio])
      }
      if (url === '/api/estudos-caso/5/documentos/12' && init?.method === 'DELETE') {
        return new Response(null, { status: 204 })
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    renderizarComRotas(
      [
        {
          path: '/estudos-caso/:id/documentos',
          element: <EstudoCasoDocumentosPage />,
        },
      ],
      ['/estudos-caso/5/documentos'],
    )

    expect(await screen.findByText('relatorio-ficticio.pdf')).toBeInTheDocument()
    expect(screen.getByText('1 documento(s) vinculado(s).')).toBeInTheDocument()

    const inputArquivo = screen.getByLabelText('Arquivos')
    const arquivoVazio = new File([], 'vazio.pdf', { type: 'application/pdf' })
    await user.upload(inputArquivo, arquivoVazio)
    await user.click(screen.getByRole('button', { name: 'Enviar documentos' }))

    expect(
      screen.getByText('Selecione de 1 a 10 arquivos não vazios, com até 10 MB cada.'),
    ).toBeInTheDocument()

    // Clicar em Remover abre a confirmação; Cancelar não envia DELETE
    await user.click(
      screen.getByRole('button', { name: 'Remover relatorio-ficticio.pdf' }),
    )
    expect(
      screen.getByText('Confirmar remoção de relatorio-ficticio.pdf?'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(
      screen.queryByText('Confirmar remoção de relatorio-ficticio.pdf?'),
    ).not.toBeInTheDocument()
    expect(
      fetchSpy.mock.calls.some(
        ([url, init]) =>
          String(url).endsWith('/documentos/12') && init?.method === 'DELETE',
      ),
    ).toBe(false)

    // Confirmar remoção envia DELETE e atualiza a lista na interface
    await user.click(
      screen.getByRole('button', { name: 'Remover relatorio-ficticio.pdf' }),
    )
    await user.click(screen.getByRole('button', { name: 'Confirmar remoção' }))

    expect(
      await screen.findByText('Documento removido com sucesso.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('relatorio-ficticio.pdf')).not.toBeInTheDocument()
  })

  test('EstudoCasoSituacaoPage arquiva, desarquiva e tranca o estudo respeitando bloqueios', async () => {
    const user = userEvent.setup()
    let estadoAtual: SituacaoEstudoCaso = { ...situacaoFicticia }

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/estudos-caso') {
        return Response.json([resumoEstudoFicticio])
      }
      if (url === '/api/estudos-caso/5/situacao') {
        return Response.json(estadoAtual)
      }
      if (url === '/api/estudos-caso/5/arquivar' && init?.method === 'PATCH') {
        const body = JSON.parse(String(init.body)) as { motivo: string }
        estadoAtual = {
          ...estadoAtual,
          arquivado: true,
          dataArquivamento: '2026-03-20T10:00:00',
          motivoArquivamento: body.motivo,
        }
        return Response.json(estadoAtual)
      }
      if (url === '/api/estudos-caso/5/desarquivar' && init?.method === 'PATCH') {
        estadoAtual = {
          ...estadoAtual,
          arquivado: false,
          dataArquivamento: null,
          motivoArquivamento: null,
        }
        return Response.json(estadoAtual)
      }
      if (url === '/api/estudos-caso/5/trancar' && init?.method === 'PATCH') {
        const body = JSON.parse(String(init.body)) as { justificativa: string }
        estadoAtual = {
          ...estadoAtual,
          trancado: true,
          dataTrancamento: '2026-03-21T11:00:00',
          justificativaTrancamento: body.justificativa,
        }
        return Response.json(estadoAtual)
      }
      throw new Error(`URL inesperada: ${url}`)
    })

    renderizarComRotas(
      [{ path: '/estudos-caso/:id/situacao', element: <EstudoCasoSituacaoPage /> }],
      ['/estudos-caso/5/situacao'],
    )

    const campoMotivo = await screen.findByLabelText('Motivo do arquivamento')
    await user.type(campoMotivo, 'Motivo de arquivamento fictício')
    await user.click(screen.getByRole('button', { name: 'Arquivar estudo' }))

    expect(
      await screen.findByText('Estudo arquivado. Motivo e data registrados.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Estudo arquivado não pode ser trancado.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Desarquivar estudo' }))
    expect(
      await screen.findByText(
        'Estudo desarquivado. Use Atualizar estudo de caso para editar, se não houver outro bloqueio.',
      ),
    ).toBeInTheDocument()

    const campoJustificativa = screen.getByLabelText('Justificativa do trancamento')
    await user.type(campoJustificativa, 'Justificativa de trancamento fictícia')
    await user.click(screen.getByRole('button', { name: 'Trancar estudo' }))

    expect(
      await screen.findByText('Estudo trancado. Justificativa e data registradas.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Este estudo já está trancado.')).toBeInTheDocument()
  })
})
