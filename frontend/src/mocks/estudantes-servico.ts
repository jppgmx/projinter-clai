import { CURSOS, ESTUDANTES } from '@/mocks/estudantes'
import type { CampoEstudante, Estudante, NovoEstudante } from '@/types/estudantes'
import { atraso, falha } from '@/utils/simulacao'

const REQUERIDOS: CampoEstudante[] = ['nomeEstudante', 'turma', 'periodoIngresso', 'dataNascimentoIdade']


let base: Estudante[] = structuredClone(ESTUDANTES)

export const listarCursos = () => atraso(CURSOS)

export function listarEstudantes(busca = '') {
  const termo = busca.trim().toLowerCase()
  return atraso(
    base.filter((e) => !termo || e.nomeEstudante.toLowerCase().includes(termo) || e.matricula.includes(termo)),
  )
}

export async function listarResumosEstudantes(busca = '') {
  const estudantes = await listarEstudantes(busca)
  return estudantes.map(({ matricula, nomeEstudante, curso, turma, periodoIngresso }) => ({
    matricula, nomeEstudante, curso, turma, periodoIngresso,
  }))
}

export function detalharEstudante(matricula: string) {
  const estudante = base.find((e) => e.matricula === matricula)
  return estudante ? atraso(estudante) : falha('Estudante não encontrado.')
}

export function atualizarCampo(matricula: string, campo: CampoEstudante, valor: string) {
  const estudante = base.find((e) => e.matricula === matricula)
  if (!estudante) return falha('Estudante não encontrado.')
  const limpo = valor.trim()
  if (!limpo && REQUERIDOS.includes(campo)) return falha('Este campo é obrigatório.')
  return atraso(Object.assign(estudante, { [campo]: limpo || null }))
}

export function criarEstudante(dados: NovoEstudante) {
  const matricula = dados.matricula.trim()
  const obrigatorios = [matricula, dados.nomeEstudante, dados.turma, dados.periodoIngresso, dados.dataNascimentoIdade]
  if (obrigatorios.some((v) => !v.trim())) return falha('Preencha todos os campos obrigatórios.')
  if (base.some((e) => e.matricula === matricula)) return falha('Já existe um estudante com esta matrícula.')
  const curso = CURSOS.find((c) => c.idCurso === dados.idCurso)
  if (!curso) return falha('Selecione um curso válido.')

  const novo: Estudante = {
    matricula,
    nomeEstudante: dados.nomeEstudante.trim(),
    curso,
    turma: dados.turma.trim(),
    periodoIngresso: dados.periodoIngresso.trim(),
    dataNascimentoIdade: dados.dataNascimentoIdade.trim(),
    telefoneEstudante: null,
    emailEstudante: null,
    nomeResponsavel: null,
    grauParentesco: null,
    telefoneResponsavel: null,
    emailResponsavel: null,
  }
  base = [...base, novo]
  return atraso(novo)
}
