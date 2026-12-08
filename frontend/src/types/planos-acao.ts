export interface DadosPlano {
  periodoLetivo: string
  comorbidadeRelevanteFlagQuais: string
  medicacaoContinuaFlagQuais: string
  frequentaServicosApoioFlagQuais: string
  apresentouDocsComprobatoriosFlagQuais: string
  identificacaoNecessidadesConsideracoes: string
  relatoAvancosDificuldadesPotencialidades: string
  principaisDemandasCaso: string
  propostasIniciaisIntervencao: string
  assinaturaCoordenadorClai: string | null
}

export interface NovoPlanoAcao {
  idEstudoCaso: number
  dados: DadosPlano
}

export interface PlanoAcao extends DadosPlano {
  idPlanoAcao: number
  matriculaEstudante: string
  idEstudoCaso: number
  dataEmissao: string
}

export type FormularioPlano = Record<keyof DadosPlano, string>
