export interface CursoEstudante {
  idCurso: number
  nomeCurso: string
}

export interface ResumoEstudante {
  matricula: string
  nomeEstudante: string
  curso?: CursoEstudante
  turma: string
  periodoIngresso: string
}

export interface PaginaEstudantes {
  itens: ResumoEstudante[]
  pagina: number
  tamanho: number
  totalRegistros: number
  totalPaginas: number
}

export interface HistoricoEstudoCaso {
  idEstudoCaso: number
  periodoLetivo: string
  datasAtendimentoAnamnese: string
  origemEncaminhamento: string
  origemEncaminhamentoOutro: string | null
  motivoPrincipal: string
  demandaEstudante: string | null
  demandaFamiliaResponsavel: string | null
  demandaEquipeEscolar: string | null
  dataFechamento: string | null
}

export interface DetalhesEstudante {
  matricula: string
  nomeEstudante: string
  curso: CursoEstudante
  turma: string
  periodoIngresso: string
  dataNascimentoIdade: string
  telefoneEstudante: string | null
  emailEstudante: string | null
  nomeResponsavel: string | null
  grauParentesco: string | null
  telefoneResponsavel: string | null
  emailResponsavel: string | null
  estudosDeCaso: HistoricoEstudoCaso[]
}

export interface RegistroEstudantePayload {
  matricula: string | null
  nomeEstudante: string | null
  curso: { idCurso: number }
  turma: string | null
  periodoIngresso: string | null
  dataNascimentoIdade: string | null
  telefoneEstudante: string | null
  emailEstudante: string | null
  nomeResponsavel: string | null
  grauParentesco: string | null
  telefoneResponsavel: string | null
  emailResponsavel: string | null
}
