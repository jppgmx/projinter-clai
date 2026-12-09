import { describe, expect, it, vi } from 'vitest'
import type { DadosPlano } from '@/types/planos-acao'
import { atualizarPlano, criarPlano, excluirPlano } from '@/utils/planos-acao'

const dados: DadosPlano = {
  periodoLetivo: '2026.2',
  comorbidadeRelevanteFlagQuais: 'Não',
  medicacaoContinuaFlagQuais: 'Não',
  frequentaServicosApoioFlagQuais: 'Não',
  apresentouDocsComprobatoriosFlagQuais: 'Não',
  identificacaoNecessidadesConsideracoes: 'Necessidades de teste',
  relatoAvancosDificuldadesPotencialidades: 'Relato de teste',
  principaisDemandasCaso: 'Demandas de teste',
  propostasIniciaisIntervencao: 'Propostas de teste',
  assinaturaCoordenadorClai: null,
}

const plano = { ...dados, idPlanoAcao: 4, idEstudoCaso: 2, matriculaEstudante: 'TESTE', dataEmissao: '2026-12-08' }

function responder(body: unknown, status: number, tipo = 'application/json') {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': tipo } }),
  )
}

describe('serviço de planos de ação', () => {
  it('envia o POST com dados aninhados', async () => {
    const fetch = responder(plano, 201)
    await expect(criarPlano({ idEstudoCaso: 2, dados })).resolves.toEqual(plano)
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/planos-acao$/), expect.objectContaining({
      method: 'POST', body: JSON.stringify({ idEstudoCaso: 2, dados }),
    }))
  })

  it('envia o PUT com dados na raiz', async () => {
    const fetch = responder(plano, 200)
    await expect(atualizarPlano(4, dados)).resolves.toEqual(plano)
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/planos-acao\/4$/), expect.objectContaining({
      method: 'PUT', body: JSON.stringify(dados),
    }))
  })

  it.each(['dados.periodoLetivo', 'periodoLetivo'])('normaliza o erro de campo %s', async (chave) => {
    responder({ detail: 'Revise o preenchimento.', campos: { [chave]: 'Período inválido.' } }, 400, 'application/problem+json')
    const chamada = chave.startsWith('dados.') ? criarPlano({ idEstudoCaso: 2, dados }) : atualizarPlano(4, dados)
    await expect(chamada).rejects.toMatchObject({
      status: 400, message: 'Revise o preenchimento.', campos: { periodoLetivo: 'Período inválido.' },
    })
  })

  it('aceita exclusão sem corpo', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
    await expect(excluirPlano(4)).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/planos-acao\/4$/), expect.objectContaining({ method: 'DELETE' }))
  })

  it('identifica o recurso ausente em cada mutação', async () => {
    responder({ title: 'Não encontrado' }, 404, 'application/problem+json')
    await expect(criarPlano({ idEstudoCaso: 2, dados })).rejects.toThrow('Estudo de caso não encontrado.')
    await expect(atualizarPlano(4, dados)).rejects.toThrow('Plano de ação não encontrado.')
    await expect(excluirPlano(4)).rejects.toThrow('Plano de ação não encontrado.')
  })
})
