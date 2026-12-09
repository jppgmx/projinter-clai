import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { NovoEstudo } from '@/types/estudos'
import { dataBr, validarSimComDescricao } from '@/utils/campos-estudo-caso'

// Cada teste recarrega o módulo para começar com os dados fictícios originais.
async function carregar() {
  vi.resetModules()
  return import('@/mocks/estudos-caso-servico')
}

const nenhum = { campos: {}, profissionais: {} }
const trocar = (campos: Record<string, string | null>) => ({ campos, profissionais: {} })

const novoEstudo: NovoEstudo = {
  matriculaEstudante: '2025010',
  idProfissionalResponsavel: 2,
  periodoLetivo: '2026.2',
  datasAtendimentoAnamnese: '01/08/2026',
  origemEncaminhamento: 'CLAI',
  origemEncaminhamentoOutro: null,
  motivoPrincipal: 'Dificuldade de leitura.',
  demandaEstudante: null,
  demandaFamiliaResponsavel: null,
  demandaEquipeEscolar: null,
  deficienciaNecessidadeInformada: 'Não informado',
  docsComprobatoriosFlagQuais: 'Não',
  condicaoAssociadaFlagQuais: 'Não',
  medicacaoContinuaFlagQuais: 'Não',
}

describe('serviço de estudos de caso: consulta', () => {
  beforeEach(() => vi.useRealTimers())

  it('lista os resumos com situação e edição derivadas do estudo', async () => {
    const servico = await carregar()
    const lista = await servico.listarEstudos()
    expect(lista.map((e) => [e.idEstudoCaso, e.status, e.editavel])).toEqual([
      [1, 'EM_ANDAMENTO', true],
      [2, 'TRANCADO', false],
      [3, 'ARQUIVADO', false],
    ])
  })

  it('filtra por nome (sem diferenciar maiúsculas) e por matrícula', async () => {
    const servico = await carregar()
    expect((await servico.consultarEstudos('CAMILA')).map((e) => e.idEstudoCaso)).toEqual([2])
    expect((await servico.consultarEstudos('2024002')).map((e) => e.idEstudoCaso)).toEqual([3])
    expect(await servico.consultarEstudos('zzz')).toEqual([])
  })

  it('detalha um estudo e rejeita um número inexistente', async () => {
    const servico = await carregar()
    const estudo = await servico.detalharEstudo(1)
    expect(estudo).toMatchObject({ nomeEstudante: 'Ana Beatriz Souza', status: 'EM_ANDAMENTO', editavel: true, motivoBloqueio: null })
    await expect(servico.detalharEstudo(99)).rejects.toThrow('Estudo de caso não encontrado.')
  })

  it('lista os profissionais cadastrados', async () => {
    const servico = await carregar()
    expect((await servico.listarProfissionais()).map((p) => p.nomeProfissional)).toContain('Marina Alves')
  })
})

describe('serviço de estudos de caso: atualização de campos', () => {
  beforeEach(() => vi.useRealTimers())

  it('grava o campo e devolve o estudo atualizado', async () => {
    const servico = await carregar()
    const estudo = await servico.atualizarEstudo(1, trocar({ motivoPrincipal: '  Novo motivo  ' }))
    expect(estudo.campos.motivoPrincipal).toBe('Novo motivo')
    expect((await servico.detalharEstudo(1)).campos.motivoPrincipal).toBe('Novo motivo')
  })

  it('salva campo opcional vazio como null', async () => {
    const servico = await carregar()
    const estudo = await servico.atualizarEstudo(1, trocar({ demandaEstudante: '   ' }))
    expect(estudo.campos.demandaEstudante).toBeNull()
  })

  it('recusa campo obrigatório vazio, valor acima do limite e campo desconhecido', async () => {
    const servico = await carregar()
    await expect(servico.atualizarEstudo(1, trocar({ periodoLetivo: '' }))).rejects.toThrow('Este campo é obrigatório.')
    await expect(servico.atualizarEstudo(1, trocar({ periodoLetivo: 'x'.repeat(21) }))).rejects.toThrow('Máximo de 20 caracteres.')
    await expect(servico.atualizarEstudo(1, trocar({ inventado: 'x' }))).rejects.toThrow('Campo desconhecido.')
  })

  it('exige descrição quando o campo começa com "Sim"', async () => {
    const servico = await carregar()
    await expect(servico.atualizarEstudo(1, trocar({ docsComprobatoriosFlagQuais: 'Sim' }))).rejects.toThrow('Se informar Sim, descreva quais.')
    const estudo = await servico.atualizarEstudo(1, trocar({ docsComprobatoriosFlagQuais: 'Sim: laudo de 2026' }))
    expect(estudo.campos.docsComprobatoriosFlagQuais).toBe('Sim: laudo de 2026')
  })

  it('aceita só as origens da lista', async () => {
    const servico = await carregar()
    await expect(servico.atualizarEstudo(1, trocar({ origemEncaminhamento: 'Marte' }))).rejects.toThrow('Origem inválida.')
  })

  it('"Outro" pode ser escolhido antes de especificar, mas a especificação não pode ficar vazia', async () => {
    const servico = await carregar()
    const escolhido = await servico.atualizarEstudo(1, trocar({ origemEncaminhamento: 'Outro' }))
    expect(escolhido.campos.origemEncaminhamentoOutro).toBeNull()
    await expect(servico.atualizarEstudo(1, trocar({ origemEncaminhamentoOutro: '' }))).rejects.toThrow('Este campo é obrigatório.')
    const detalhado = await servico.atualizarEstudo(1, trocar({ origemEncaminhamentoOutro: 'Indicação externa' }))
    expect(detalhado.campos.origemEncaminhamentoOutro).toBe('Indicação externa')
    const trocado = await servico.atualizarEstudo(1, trocar({ origemEncaminhamento: 'CLAI' }))
    expect(trocado.campos.origemEncaminhamentoOutro).toBeNull()
  })

  it('valida os profissionais', async () => {
    const servico = await carregar()
    await expect(servico.atualizarEstudo(1, { campos: {}, profissionais: { idProfissionalResponsavel: 99 } })).rejects.toThrow('Profissional inválido.')
    await expect(servico.atualizarEstudo(1, { campos: {}, profissionais: { idProfissionalResponsavel: null } })).rejects.toThrow('Este campo é obrigatório.')
    const estudo = await servico.atualizarEstudo(1, { campos: {}, profissionais: { idProfissionalResponsavel: 3, idPsicopedagogoAssinatura: 1 } })
    expect(estudo.profissionais).toMatchObject({ idProfissionalResponsavel: 3, idPsicopedagogoAssinatura: 1 })
  })

  it('não edita estudo trancado nem arquivado', async () => {
    const servico = await carregar()
    await expect(servico.atualizarEstudo(2, nenhum)).rejects.toThrow('Estudo trancado: a edição está bloqueada.')
    await expect(servico.atualizarEstudo(3, nenhum)).rejects.toThrow('Estudo arquivado: desarquive para voltar a editar.')
  })
})

describe('serviço de estudos de caso: abertura', () => {
  beforeEach(() => vi.useRealTimers())

  it('abre o estudo, devolve o resumo e inclui na lista', async () => {
    const servico = await carregar()
    const aberto = await servico.criarEstudo(novoEstudo)
    expect(aberto).toMatchObject({ idEstudoCaso: 4, matriculaEstudante: '2025010', profissionalResponsavel: 'Paulo Nogueira', status: 'EM_ANDAMENTO' })
    const lista = await servico.listarEstudos()
    expect(lista).toHaveLength(4)
    expect(lista[3]).toMatchObject({ nomeEstudante: 'Diego Martins', periodoLetivo: '2026.2', editavel: true })
  })

  it('recusa abertura sem campo obrigatório', async () => {
    const servico = await carregar()
    await expect(servico.criarEstudo({ ...novoEstudo, motivoPrincipal: '   ' })).rejects.toThrow('Preencha todos os campos obrigatórios.')
  })

  it('exige descrever a origem quando for "Outro"', async () => {
    const servico = await carregar()
    await expect(servico.criarEstudo({ ...novoEstudo, origemEncaminhamento: 'Outro' })).rejects.toThrow('Descreva a outra origem do encaminhamento.')
    const aberto = await servico.criarEstudo({ ...novoEstudo, origemEncaminhamento: 'Outro', origemEncaminhamentoOutro: 'Indicação externa' })
    expect((await servico.detalharEstudo(aberto.idEstudoCaso)).campos.origemEncaminhamentoOutro).toBe('Indicação externa')
  })

  it('recusa "Sim" sem descrição', async () => {
    const servico = await carregar()
    await expect(servico.criarEstudo({ ...novoEstudo, medicacaoContinuaFlagQuais: 'sim' })).rejects.toThrow('Se informar Sim, descreva quais.')
  })

  it('recusa estudante ou profissional inexistente', async () => {
    const servico = await carregar()
    await expect(servico.criarEstudo({ ...novoEstudo, matriculaEstudante: '0000' })).rejects.toThrow('Estudante não encontrado.')
    await expect(servico.criarEstudo({ ...novoEstudo, idProfissionalResponsavel: 99 })).rejects.toThrow('Selecione um profissional válido.')
  })
})

describe('serviço de estudos de caso: situação', () => {
  beforeEach(() => vi.useRealTimers())

  it('devolve a situação registrada', async () => {
    const servico = await carregar()
    expect(await servico.obterSituacao(2)).toMatchObject({ trancado: true, justificativaTrancamento: 'Afastamento temporário do curso.' })
  })

  it('arquivar exige motivo, bloqueia a edição e não repete', async () => {
    const servico = await carregar()
    await expect(servico.arquivarEstudo(1, '  ')).rejects.toThrow('Informe o motivo do arquivamento.')
    const situacao = await servico.arquivarEstudo(1, 'Concluído')
    expect(situacao).toMatchObject({ arquivado: true, motivoArquivamento: 'Concluído' })
    expect(await servico.detalharEstudo(1)).toMatchObject({ status: 'ARQUIVADO', editavel: false })
    await expect(servico.arquivarEstudo(1, 'Outra vez')).rejects.toThrow('Este estudo já está arquivado.')
  })

  it('desarquivar libera a edição e só vale para estudo arquivado', async () => {
    const servico = await carregar()
    await expect(servico.desarquivarEstudo(1)).rejects.toThrow('Este estudo não está arquivado.')
    const situacao = await servico.desarquivarEstudo(3)
    expect(situacao).toMatchObject({ arquivado: false, motivoArquivamento: null })
    expect(await servico.detalharEstudo(3)).toMatchObject({ status: 'EM_ANDAMENTO', editavel: true })
  })

  it('trancar exige justificativa e não vale para estudo trancado ou arquivado', async () => {
    const servico = await carregar()
    await expect(servico.trancarEstudo(1, '')).rejects.toThrow('Informe a justificativa do trancamento.')
    expect(await servico.trancarEstudo(1, 'Afastamento')).toMatchObject({ trancado: true, justificativaTrancamento: 'Afastamento' })
    await expect(servico.trancarEstudo(1, 'Outra vez')).rejects.toThrow('Este estudo já está trancado.')
    await expect(servico.trancarEstudo(3, 'Qualquer')).rejects.toThrow('Estudo arquivado não pode ser trancado.')
  })
})

describe('serviço de estudos de caso: documentos', () => {
  beforeEach(() => vi.useRealTimers())

  const pdf = (nome: string) => new File(['conteúdo'], nome, { type: 'application/pdf' })

  it('lista, anexa e remove documentos', async () => {
    const servico = await carregar()
    expect((await servico.listarDocumentos(1)).map((d) => d.nomeArquivo)).toEqual(['laudo-neuropsicologico.pdf'])
    const aposAnexar = await servico.anexarDocumentos(1, [pdf('relatorio.pdf')])
    expect(aposAnexar.map((d) => d.nomeArquivo)).toEqual(['laudo-neuropsicologico.pdf', 'relatorio.pdf'])
    const novo = aposAnexar[1]
    const aposRemover = await servico.removerDocumento(1, novo.idDocumento)
    expect(aposRemover).toHaveLength(1)
    await expect(servico.removerDocumento(1, novo.idDocumento)).rejects.toThrow('Documento não encontrado.')
  })

  it('valida quantidade, tamanho e arquivo vazio no envio', async () => {
    const servico = await carregar()
    const mensagem = 'Selecione de 1 a 10 arquivos não vazios, com até 10 MB cada.'
    await expect(servico.anexarDocumentos(1, [])).rejects.toThrow(mensagem)
    await expect(servico.anexarDocumentos(1, [new File([], 'vazio.pdf')])).rejects.toThrow(mensagem)
    await expect(servico.anexarDocumentos(1, [new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'grande.pdf')])).rejects.toThrow(mensagem)
    await expect(servico.anexarDocumentos(1, Array.from({ length: 11 }, (_, i) => pdf(`${i}.pdf`)))).rejects.toThrow(mensagem)
  })

  it('não altera documentos de estudo bloqueado', async () => {
    const servico = await carregar()
    await expect(servico.anexarDocumentos(2, [pdf('a.pdf')])).rejects.toThrow('Estudo trancado: a edição está bloqueada.')
    await expect(servico.removerDocumento(2, 1)).rejects.toThrow('Estudo trancado: a edição está bloqueada.')
  })
})

describe('regras dos campos', () => {
  it('"Sim" sozinho não vale; "Sim" com descrição vale', () => {
    expect(validarSimComDescricao('Sim')).toBe(false)
    expect(validarSimComDescricao('sim: ')).toBe(false)
    expect(validarSimComDescricao('Sim: laudo')).toBe(true)
    expect(validarSimComDescricao('Não')).toBe(true)
  })

  it('formata datas ISO como dd/mm/aaaa sem depender do fuso', () => {
    expect(dataBr('2026-03-10')).toBe('10/03/2026')
    expect(dataBr(null)).toBe('')
  })
})
