import type { DadosPlano, NovoPlanoAcao, PlanoAcao } from '@/types/planos-acao'
import { ApiError } from '@/utils/api-client'
import { listarEstudos } from '@/utils/estudos-caso'

let proximoId = 1
let planos: PlanoAcao[] = []

export async function listarPlanos() {
  return [...planos]
}

export async function criarPlano({ idEstudoCaso, dados }: NovoPlanoAcao) {
  const estudo = (await listarEstudos()).find((item) => item.idEstudoCaso === idEstudoCaso)
  if (!estudo) throw new ApiError('Estudo de caso não encontrado.', 404)
  const plano: PlanoAcao = {
    ...dados,
    idPlanoAcao: proximoId++,
    matriculaEstudante: estudo.matriculaEstudante,
    idEstudoCaso,
    dataEmissao: new Date().toISOString().slice(0, 10),
  }
  planos = [plano, ...planos]
  return plano
}

function obterPlano(id: number) {
  const plano = planos.find((item) => item.idPlanoAcao === id)
  if (!plano) throw new ApiError('Plano de ação não encontrado.', 404)
  return plano
}

export async function atualizarPlano(id: number, dados: DadosPlano) {
  const plano = { ...obterPlano(id), ...dados }
  planos = planos.map((item) => item.idPlanoAcao === id ? plano : item)
  return plano
}

export async function excluirPlano(id: number) {
  obterPlano(id)
  planos = planos.filter((item) => item.idPlanoAcao !== id)
}
