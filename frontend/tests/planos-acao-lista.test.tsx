import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { PlanosAcaoLista } from '@/pages/PlanosAcaoLista'
import { excluirPlano, listarPlanos } from '@/utils/planos-acao'
import { renderizarComponente } from './test-utils'

vi.mock('@/utils/estudantes', () => ({ listarEstudantes: async () => [{ matricula: 'TESTE', nomeEstudante: 'Estudante de teste' }] }))
vi.mock('@/utils/planos-acao', () => ({ listarPlanos: vi.fn(), excluirPlano: vi.fn() }))

it('pede confirmação antes de excluir e atualiza a lista depois do sucesso', async () => {
  vi.mocked(listarPlanos).mockResolvedValueOnce([{
    idPlanoAcao: 4,
    idEstudoCaso: 2,
    matriculaEstudante: 'TESTE',
    dataEmissao: '2026-12-08',
    periodoLetivo: '2026.2',
    comorbidadeRelevanteFlagQuais: 'Texto de saúde fictício',
    medicacaoContinuaFlagQuais: 'Não',
    frequentaServicosApoioFlagQuais: 'Não',
    apresentouDocsComprobatoriosFlagQuais: 'Não',
    identificacaoNecessidadesConsideracoes: 'Necessidades de teste',
    relatoAvancosDificuldadesPotencialidades: 'Relato de teste',
    principaisDemandasCaso: 'Demandas de teste',
    propostasIniciaisIntervencao: 'Propostas de teste',
    assinaturaCoordenadorClai: null,
  }]).mockResolvedValue([])
  vi.mocked(excluirPlano).mockResolvedValue(undefined)

  renderizarComponente(<PlanosAcaoLista />)
  const tabela = await screen.findByRole('table', { name: 'Planos de ação' })
  expect(within(tabela).getByText('Estudante de teste')).toBeInTheDocument()
  expect(within(tabela).getByText('08/12/2026')).toBeInTheDocument()
  expect(within(tabela).queryByText('Texto de saúde fictício')).not.toBeInTheDocument()
  const excluir = within(tabela).getByRole('button', { name: 'Excluir plano #4' })
  fireEvent.click(excluir)
  expect(excluirPlano).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(screen.queryByRole('button', { name: 'Confirmar exclusão' })).not.toBeInTheDocument()
  expect(excluirPlano).not.toHaveBeenCalled()

  fireEvent.click(excluir)
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar exclusão' }))
  expect(await screen.findByText('Nenhum plano de ação encontrado.')).toBeInTheDocument()
  expect(excluirPlano).toHaveBeenCalledExactlyOnceWith(4, expect.anything())
  await waitFor(() => expect(listarPlanos).toHaveBeenCalledTimes(2))
})
