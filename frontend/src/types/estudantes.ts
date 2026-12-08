export interface Curso {
  idCurso: number
  nomeCurso: string
}

export interface Estudante {
  matricula: string
  nomeEstudante: string
  curso: Curso
  turma: string
  periodoIngresso: string
  dataNascimentoIdade: string
  telefoneEstudante: string | null
  emailEstudante: string | null
  nomeResponsavel: string | null
  grauParentesco: string | null
  telefoneResponsavel: string | null
  emailResponsavel: string | null
}

export type ResumoEstudante = Pick<Estudante, 'matricula' | 'nomeEstudante' | 'curso' | 'turma' | 'periodoIngresso'>

export interface DetalhesEstudanteApi extends Estudante {
  estudosDeCaso: unknown[]
}

export type CampoEstudante = Exclude<keyof Estudante, 'matricula' | 'curso'>

export interface NovoEstudante {
  matricula: string
  nomeEstudante: string
  idCurso: number
  turma: string
  periodoIngresso: string
  dataNascimentoIdade: string
}
