import type { Profissional, RegistroEstudo } from '@/types/estudos'

export const PROFISSIONAIS: Profissional[] = [
  { idProfissional: 1, nomeProfissional: 'Marina Alves', papelCargo: 'Psicopedagoga' },
  { idProfissional: 2, nomeProfissional: 'Paulo Nogueira', papelCargo: 'Coordenador da CLAI' },
  { idProfissional: 3, nomeProfissional: 'Helena Costa', papelCargo: 'Psicopedagoga' },
]

const emAndamento = {
  arquivado: false, dataArquivamento: null, motivoArquivamento: null,
  trancado: false, dataTrancamento: null, justificativaTrancamento: null, dataFechamento: null,
}

const semProfissionais = { idPsicopedagogoAssinatura: null, idCoordenadorClaiAssinatura: null }

export const ESTUDOS: RegistroEstudo[] = [
  {
    idEstudoCaso: 1, matriculaEstudante: '2024001', nomeEstudante: 'Ana Beatriz Souza',
    campos: {
      periodoLetivo: '2026.1', datasAtendimentoAnamnese: '18/02/2026 e 25/02/2026',
      origemEncaminhamento: 'Coordenação de Curso',
      motivoPrincipal: 'Dificuldade de organização nas tarefas e na entrega de trabalhos.',
      demandaEstudante: 'Quer ajuda para planejar os estudos.',
      deficienciaNecessidadeInformada: 'TDAH informado pela família.',
      docsComprobatoriosFlagQuais: 'Sim: laudo neuropsicológico de 2025.',
      condicaoAssociadaFlagQuais: 'Não',
      medicacaoContinuaFlagQuais: 'Não informado',
    },
    profissionais: { idProfissionalResponsavel: 1, ...semProfissionais },
    situacao: { ...emAndamento },
    documentos: [
      { idDocumento: 1, nomeArquivo: 'laudo-neuropsicologico.pdf', tipoMime: 'application/pdf', tamanhoBytes: 245760, dataUpload: '2026-02-20' },
    ],
  },
  {
    idEstudoCaso: 2, matriculaEstudante: '2023005', nomeEstudante: 'Camila Ferreira',
    campos: {
      periodoLetivo: '2026.1', datasAtendimentoAnamnese: '10/02/2026',
      origemEncaminhamento: 'Outro', origemEncaminhamentoOutro: 'Indicação de uma colega de turma.',
      motivoPrincipal: 'Dificuldade com leitura de textos longos.',
      deficienciaNecessidadeInformada: 'Dislexia informada pela estudante.',
      docsComprobatoriosFlagQuais: 'Não',
      condicaoAssociadaFlagQuais: 'Não informado',
      medicacaoContinuaFlagQuais: 'Não',
    },
    profissionais: { idProfissionalResponsavel: 3, ...semProfissionais },
    situacao: { ...emAndamento, trancado: true, dataTrancamento: '2026-03-10', justificativaTrancamento: 'Afastamento temporário do curso.' },
    documentos: [],
  },
  {
    idEstudoCaso: 3, matriculaEstudante: '2024002', nomeEstudante: 'Bruno Lima',
    campos: {
      periodoLetivo: '2025.2', datasAtendimentoAnamnese: '05/09/2025',
      origemEncaminhamento: 'Docente',
      motivoPrincipal: 'Professor percebeu dificuldade de atenção em aula.',
      deficienciaNecessidadeInformada: 'Não informado',
      docsComprobatoriosFlagQuais: 'Não informado',
      condicaoAssociadaFlagQuais: 'Não informado',
      medicacaoContinuaFlagQuais: 'Não informado',
    },
    profissionais: { idProfissionalResponsavel: 1, ...semProfissionais },
    situacao: { ...emAndamento, arquivado: true, dataArquivamento: '2025-12-15', motivoArquivamento: 'Estudante concluiu o acompanhamento.' },
    documentos: [],
  },
]
