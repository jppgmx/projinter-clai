import { beforeEach, describe, expect, it, vi } from 'vitest'

// Cada teste recarrega o módulo para começar com os dados fictícios originais.
async function carregar() {
  vi.resetModules()
  return import('@/mocks/estudantes-servico')
}

describe('serviço de estudantes', () => {
  beforeEach(() => vi.useRealTimers())

  it('lista todos os estudantes sem busca', async () => {
    const servico = await carregar()
    expect(await servico.listarEstudantes()).toHaveLength(4)
  })

  it('filtra por nome sem diferenciar maiúsculas', async () => {
    const servico = await carregar()
    const resultado = await servico.listarEstudantes('ANA')
    expect(resultado.map((e) => e.nomeEstudante)).toEqual(['Ana Beatriz Souza'])
  })

  it('filtra por matrícula', async () => {
    const servico = await carregar()
    const resultado = await servico.listarEstudantes('2023005')
    expect(resultado.map((e) => e.nomeEstudante)).toEqual(['Camila Ferreira'])
  })

  it('rejeita matrícula inexistente', async () => {
    const servico = await carregar()
    await expect(servico.detalharEstudante('0000')).rejects.toThrow('Estudante não encontrado.')
  })

  it('salva campo opcional vazio como null', async () => {
    const servico = await carregar()
    const estudante = await servico.atualizarCampo('2024001', 'emailEstudante', '   ')
    expect(estudante.emailEstudante).toBeNull()
  })

  it('recusa campo obrigatório vazio', async () => {
    const servico = await carregar()
    await expect(servico.atualizarCampo('2024001', 'turma', '')).rejects.toThrow('Este campo é obrigatório.')
  })

  it('cadastra um estudante e o inclui na lista', async () => {
    const servico = await carregar()
    await servico.criarEstudante({
      matricula: '2026100', nomeEstudante: 'Eva Nunes', idCurso: 2,
      turma: 'A', periodoIngresso: '2026.1', dataNascimentoIdade: '01/01/2008',
    })
    expect(await servico.listarEstudantes()).toHaveLength(5)
  })

  it('recusa matrícula repetida', async () => {
    const servico = await carregar()
    await expect(
      servico.criarEstudante({
        matricula: '2024001', nomeEstudante: 'Outra Pessoa', idCurso: 1,
        turma: 'A', periodoIngresso: '2026.1', dataNascimentoIdade: '01/01/2008',
      }),
    ).rejects.toThrow('Já existe um estudante com esta matrícula.')
  })
})
