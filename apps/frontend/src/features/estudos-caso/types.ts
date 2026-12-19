export type StatusEstudoCaso = 'EM_ANDAMENTO' | 'ARQUIVADO' | 'TRANCADO' | 'FINALIZADO';

export interface ResumoEstudoCaso {
  idEstudoCaso: number;
  matriculaEstudante: string;
  nomeEstudante: string;
  periodoLetivo: string;
  status: StatusEstudoCaso;
  editavel: boolean;
}

export interface ProfissionalResponsavel {
  idProfissional: number;
  nomeProfissional: string;
  papelCargo: string;
}

export interface AberturaEstudoCasoPayload {
  matriculaEstudante: string;
  idProfissionalResponsavel: number;
  periodoLetivo: string;
  datasAtendimentoAnamnese: string;
  origemEncaminhamento: string;
  origemEncaminhamentoOutro: string | null;
  motivoPrincipal: string;
  demandaEstudante: string | null;
  demandaFamiliaResponsavel: string | null;
  demandaEquipeEscolar: string | null;
  deficienciaNecessidadeInformada: string;
  docsComprobatoriosFlagQuais: string;
  condicaoAssociadaFlagQuais: string;
  medicacaoContinuaFlagQuais: string;
}

export interface EstudoCasoAberto {
  idEstudoCaso: number;
  matriculaEstudante: string;
  periodoLetivo: string;
  profissionalResponsavel: ProfissionalResponsavel;
  status: string;
  statusDescricao: string;
}

export interface EstudoCasoEdicao {
  idEstudoCaso: number;
  matriculaEstudante: string;
  nomeEstudante: string;
  campos: Record<string, string | null>;
  profissionais: Record<string, number | null>;
  arquivado: boolean;
  trancado: boolean;
  dataFechamento: string | null;
  status: StatusEstudoCaso;
  editavel: boolean;
  motivoBloqueio: string | null;
}

export interface AtualizacaoEstudoCasoPayload {
  campos: Record<string, string | null>;
  profissionais: Record<string, number | null>;
}

export interface SituacaoEstudoCaso {
  idEstudoCaso: number;
  matriculaEstudante: string;
  arquivado: boolean;
  dataArquivamento: string | null;
  motivoArquivamento: string | null;
  trancado: boolean;
  dataTrancamento: string | null;
  justificativaTrancamento: string | null;
  dataFechamento: string | null;
}

export interface DocumentoResumo {
  idDocumento: number;
  nomeArquivo: string;
  tipoMime: string;
  tamanhoBytes: number;
  dataUpload: string;
}
