export interface ResumoEstudo {
  idEstudoCaso: number
  matriculaEstudante: string
  nomeEstudante: string
  periodoLetivo: string
  status: string
  editavel: boolean
}

export type StatusEstudo = 'EM_ANDAMENTO' | 'ARQUIVADO' | 'TRANCADO' | 'FINALIZADO'

export interface Profissional {
  idProfissional: number
  nomeProfissional: string
  papelCargo: string
}

export interface SituacaoEstudo {
  idEstudoCaso: number
  matriculaEstudante: string
  arquivado: boolean
  dataArquivamento: string | null
  motivoArquivamento: string | null
  trancado: boolean
  dataTrancamento: string | null
  justificativaTrancamento: string | null
  dataFechamento: string | null
}

export interface DocumentoEstudo {
  idDocumento: number
  nomeArquivo: string
  tipoMime: string
  tamanhoBytes: number
  dataUpload: string
}

/** Estudo completo, com os campos do formulário e o estado de edição. */
export interface EstudoCaso {
  idEstudoCaso: number
  matriculaEstudante: string
  nomeEstudante: string
  campos: Record<string, string | null>
  profissionais: Record<string, number | null>
  arquivado: boolean
  trancado: boolean
  dataFechamento: string | null
  status: StatusEstudo
  editavel: boolean
  motivoBloqueio: string | null
}

/** Só o que mudou. Mesmo formato para PATCH ou PUT (decisão pendente com o backend). */
export interface AtualizacaoEstudo {
  campos: Record<string, string | null>
  profissionais: Record<string, number | null>
}

export interface NovoEstudo {
  matriculaEstudante: string
  idProfissionalResponsavel: number
  periodoLetivo: string
  datasAtendimentoAnamnese: string
  origemEncaminhamento: string
  origemEncaminhamentoOutro: string | null
  motivoPrincipal: string
  demandaEstudante: string | null
  demandaFamiliaResponsavel: string | null
  demandaEquipeEscolar: string | null
  deficienciaNecessidadeInformada: string
  docsComprobatoriosFlagQuais: string
  condicaoAssociadaFlagQuais: string
  medicacaoContinuaFlagQuais: string
}

export interface EstudoAberto {
  idEstudoCaso: number
  matriculaEstudante: string
  periodoLetivo: string
  profissionalResponsavel: string
  status: StatusEstudo
  statusDescricao: string
}

/** Tudo o que o servidor guardaria de um estudo (usado só pelos dados fictícios). */
export interface RegistroEstudo {
  idEstudoCaso: number
  matriculaEstudante: string
  nomeEstudante: string
  campos: Record<string, string | null>
  profissionais: Record<string, number | null>
  situacao: Omit<SituacaoEstudo, 'idEstudoCaso' | 'matriculaEstudante'>
  documentos: DocumentoEstudo[]
}
