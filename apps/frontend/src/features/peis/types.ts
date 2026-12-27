export const camposPei = {
  historico: 'Histórico do estudante',
  necessidadesEspecificas: 'Necessidades específicas',
  conhecimentosHabilidadesInteresses: 'Conhecimentos, habilidades, capacidades, interesses e necessidades',
  dificuldadesApresentadas: 'Dificuldades apresentadas',
  propostasAdaptacoes: 'Propostas de adaptações curriculares',
} as const

export type CampoPei = keyof typeof camposPei
export const secoesPei = Object.keys(camposPei) as CampoPei[]

export type DadosPei = Record<CampoPei, string | null>

export interface ResumoPei {
  idPei: string
  matriculaEstudante: string
  nomeEstudante: string
  nomeCurso: string
  periodoLetivo: string
  ativo: boolean
}

export interface Pei extends ResumoPei {
  dados: DadosPei
}

export interface PaginaPeis {
  itens: ResumoPei[]
  pagina: number
  tamanho: number
  totalRegistros: number
  totalPaginas: number
}

export interface CriacaoPei {
  matriculaEstudante: string
  periodoLetivo: string
  dados: Partial<DadosPei>
}
