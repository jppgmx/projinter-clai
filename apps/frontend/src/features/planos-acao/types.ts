export interface DadosPlanoAcao {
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

export interface PlanoAcao extends DadosPlanoAcao {
  idPlanoAcao: number
  idEstudoCaso: number
  matriculaEstudante: string
  dataEmissao: string
}
