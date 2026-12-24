import { CAMPOS_TEXTO_ESTUDO_CASO } from '@/lib/camposEstudoCaso'

/**
 * Banco de dados falso do modo demonstração. Fica em memória e é gravado no navegador
 * (localStorage), então o que você cadastra continua lá depois de recarregar a página.
 * Para voltar aos dados iniciais rode  resetarDb()  ou apague a chave "clai.mock.db.v2".
 * O formato segue o do back end: cada estudo de caso guarda `campos`, `profissionais` e as
 * marcas de arquivamento, trancamento e fechamento; a situação (status) é calculada.
 */
const CHAVE = 'clai.mock.db.v2'
const CHAVE_V1 = 'clai.mock.db.v1'

const cursos = [
  { idCurso: 1, nomeCurso: 'Técnico Integrado em Informática' },
  { idCurso: 2, nomeCurso: 'Técnico Integrado em Edificações' },
  { idCurso: 3, nomeCurso: 'Técnico Integrado em Eletromecânica' },
  { idCurso: 4, nomeCurso: 'Bacharelado em Engenharia Civil' },
  { idCurso: 5, nomeCurso: 'Bacharelado em Engenharia de Computação' },
  { idCurso: 6, nomeCurso: 'Licenciatura em Matemática' },
]

const profissionais = [
  { idProfissional: 1, nomeProfissional: 'Coordenação CLAI', papelCargo: 'Coordenador(a) da CLAI' },
  { idProfissional: 2, nomeProfissional: 'Equipe Psicopedagógica', papelCargo: 'Psicopedagogo(a)' },
]

const estudo = (id, matricula, campos, extras = {}) => ({
  idEstudoCaso: id,
  matriculaEstudante: matricula,
  campos: {
    ...Object.fromEntries(CAMPOS_TEXTO_ESTUDO_CASO.map((chave) => [chave, null])),
    origemEncaminhamentoOutro: null,
    docsComprobatoriosFlagQuais: 'Não',
    condicaoAssociadaFlagQuais: 'Não',
    medicacaoContinuaFlagQuais: 'Não',
    ...campos,
  },
  profissionais: {
    idProfissionalResponsavel: 1,
    idPsicopedagogoAssinatura: null,
    idCoordenadorClaiAssinatura: null,
  },
  arquivado: false,
  dataArquivamento: null,
  motivoArquivamento: null,
  trancado: false,
  dataTrancamento: null,
  justificativaTrancamento: null,
  dataFechamento: null,
  ...extras,
})

const SEMENTE = {
  proximoIdEstudoCaso: 5,
  proximoIdPlanoAcao: 3,
  proximoIdDocumento: 3,
  proximoIdConta: 5,
  cursos,
  profissionais,
  contas: [
    { id: 1, matricula: 'admin', role: 'ADMIN', papeisSetoriais: ['Coordenação CLAI'], ativa: true },
    { id: 2, matricula: 'psicopedagoga', role: 'USER', papeisSetoriais: ['Equipe Psicopedagógica'], ativa: true },
    { id: 3, matricula: 'coordenacao', role: 'USER', papeisSetoriais: ['Coordenação de Curso', 'CLAI'], ativa: true },
    { id: 4, matricula: 'estagiario', role: 'USER', papeisSetoriais: ['CLAI'], ativa: false },
  ],
  // Sessões de login das contas (revogada = encerrada por um administrador ou pela própria conta).
  sessoes: [
    { id: 'sessao-admin-1', matricula: 'admin', criadaEm: '2026-12-20T08:15:00Z', ultimaAtividadeEm: '2026-12-20T09:40:00Z', revogada: false },
    { id: 'sessao-psico-2', matricula: 'psicopedagoga', criadaEm: '2026-12-19T13:00:00Z', ultimaAtividadeEm: '2026-12-19T17:25:00Z', revogada: true },
    { id: 'sessao-psico-1', matricula: 'psicopedagoga', criadaEm: '2026-12-20T07:50:00Z', ultimaAtividadeEm: '2026-12-20T09:10:00Z', revogada: false },
    { id: 'sessao-coord-1', matricula: 'coordenacao', criadaEm: '2026-12-18T10:30:00Z', ultimaAtividadeEm: '2026-12-18T11:05:00Z', revogada: false },
    { id: 'sessao-estag-1', matricula: 'estagiario', criadaEm: '2026-11-30T14:00:00Z', ultimaAtividadeEm: '2026-11-30T15:20:00Z', revogada: true },
  ],
  estudantes: [
    {
      matricula: '2024101001', nomeEstudante: 'Ana Beatriz Souza', curso: cursos[0], turma: '3A',
      periodoIngresso: '2024.1', dataNascimentoIdade: '12/03/2008 (18 anos)',
      telefoneEstudante: '(83) 99999-1001', emailEstudante: 'ana.souza@exemplo.com',
      nomeResponsavel: 'Maria Souza', grauParentesco: 'Mãe', telefoneResponsavel: '(83) 98888-1001',
      emailResponsavel: 'maria.souza@exemplo.com',
    },
    {
      matricula: '2024101002', nomeEstudante: 'Carlos Eduardo Lima', curso: cursos[0], turma: '3A',
      periodoIngresso: '2024.1', dataNascimentoIdade: '25/07/2007 (19 anos)',
      telefoneEstudante: null, emailEstudante: null,
      nomeResponsavel: 'José Lima', grauParentesco: 'Pai', telefoneResponsavel: '(83) 98888-1002',
      emailResponsavel: null,
    },
    {
      matricula: '2025201003', nomeEstudante: 'Mariana Alves Pereira', curso: cursos[1], turma: '2B',
      periodoIngresso: '2025.1', dataNascimentoIdade: '03/11/2008 (18 anos)',
      telefoneEstudante: '(83) 99999-1003', emailEstudante: null,
      nomeResponsavel: 'Helena Alves', grauParentesco: 'Avó', telefoneResponsavel: null,
      emailResponsavel: null,
    },
    {
      matricula: '2023301005', nomeEstudante: 'Luiza Ferreira Costa', curso: cursos[5], turma: '5',
      periodoIngresso: '2023.2', dataNascimentoIdade: '30/01/2004 (22 anos)',
      telefoneEstudante: '(83) 99999-1005', emailEstudante: 'luiza.costa@exemplo.com',
      nomeResponsavel: null, grauParentesco: null, telefoneResponsavel: null, emailResponsavel: null,
    },
    {
      matricula: '2026101006', nomeEstudante: 'Rafael Mendes Araújo', curso: cursos[0], turma: '1A',
      periodoIngresso: '2026.1', dataNascimentoIdade: '09/09/2010 (16 anos)',
      telefoneEstudante: null, emailEstudante: null,
      nomeResponsavel: 'Paula Mendes', grauParentesco: 'Mãe', telefoneResponsavel: '(83) 98888-1006',
      emailResponsavel: 'paula.mendes@exemplo.com',
    },
  ],
  estudosCaso: [
    estudo(1, '2024101001', {
      periodoLetivo: '2026.2', datasAtendimentoAnamnese: '10/08/2026 e 17/08/2026',
      origemEncaminhamento: 'Família', motivoPrincipal: 'Dificuldade de concentração nas aulas.',
      demandaEstudante: 'Quer apoio para organizar os estudos.',
      deficienciaNecessidadeInformada: 'Não informada.',
    }),
    estudo(2, '2025201003', {
      periodoLetivo: '2026.2', datasAtendimentoAnamnese: '12/08/2026',
      origemEncaminhamento: 'Docente', motivoPrincipal: 'Faltas frequentes.',
      demandaFamiliaResponsavel: 'Acompanhamento do transporte.',
      deficienciaNecessidadeInformada: 'Não informada.',
    }, { profissionais: { idProfissionalResponsavel: 2, idPsicopedagogoAssinatura: 2, idCoordenadorClaiAssinatura: null } }),
    estudo(3, '2023301005', {
      periodoLetivo: '2026.1', datasAtendimentoAnamnese: '04/03/2026',
      origemEncaminhamento: 'CLAI', motivoPrincipal: 'Afastamento por motivo pessoal.',
      deficienciaNecessidadeInformada: 'Não informada.',
    }, {
      trancado: true, dataTrancamento: '2026-06-20T10:30:00',
      justificativaTrancamento: 'Afastamento temporário solicitado pela estudante.',
    }),
    estudo(4, '2024101002', {
      periodoLetivo: '2025.2', datasAtendimentoAnamnese: '15/09/2025',
      origemEncaminhamento: 'Outro', origemEncaminhamentoOutro: 'Orientação de estágio',
      motivoPrincipal: 'Adaptação ao estágio.', deficienciaNecessidadeInformada: 'Não informada.',
    }, { dataFechamento: '2025-12-12' }),
  ],
  planosAcao: [
    {
      idPlanoAcao: 2, matriculaEstudante: '2025201003', idEstudoCaso: 2, dataEmissao: '2026-08-20',
      periodoLetivo: '2026.2', comorbidadeRelevanteFlagQuais: 'Não',
      medicacaoContinuaFlagQuais: 'Não', frequentaServicosApoioFlagQuais: 'Sim: acompanhamento no CRAS.',
      apresentouDocsComprobatoriosFlagQuais: 'Não',
      identificacaoNecessidadesConsideracoes: 'Necessita de flexibilização de prazos em períodos de provas.',
      relatoAvancosDificuldadesPotencialidades: 'Boa participação em atividades em grupo; dificuldade com a frequência.',
      principaisDemandasCaso: 'Faltas frequentes e transporte.',
      propostasIniciaisIntervencao: 'Reunião com a família e acompanhamento quinzenal.',
      assinaturaCoordenadorClai: 'Coordenação do CLAI',
    },
    {
      idPlanoAcao: 1, matriculaEstudante: '2024101001', idEstudoCaso: 1, dataEmissao: '2026-08-18',
      periodoLetivo: '2026.2', comorbidadeRelevanteFlagQuais: 'Não',
      medicacaoContinuaFlagQuais: 'Não', frequentaServicosApoioFlagQuais: 'Não',
      apresentouDocsComprobatoriosFlagQuais: 'Não',
      identificacaoNecessidadesConsideracoes: 'Apoio para organização de rotina de estudos.',
      relatoAvancosDificuldadesPotencialidades: 'Facilidade com disciplinas técnicas; dificuldade de concentração em aulas longas.',
      principaisDemandasCaso: 'Concentração nas aulas.',
      propostasIniciaisIntervencao: 'Plano semanal de estudos e pausas orientadas.',
      assinaturaCoordenadorClai: null,
    },
  ],
  // Metadados dos documentos anexados (o conteúdo fica só na memória, ver server.js).
  documentos: [
    {
      idDocumento: 1, idEstudoCaso: 1, nomeArquivo: 'laudo-exemplo.pdf', tipoMime: 'application/pdf',
      tamanhoBytes: 2048, dataUpload: '2026-08-12T14:05:00',
    },
    {
      idDocumento: 2, idEstudoCaso: 2, nomeArquivo: 'relatorio-medico.pdf', tipoMime: 'application/pdf',
      tamanhoBytes: 4096, dataUpload: '2026-08-13T09:40:00',
    },
  ],
}

let db = null

function copiaDaSemente() {
  return JSON.parse(JSON.stringify(SEMENTE))
}

/** Traz estudantes e planos de ação gravados pela versão anterior do modo demonstração. */
function migrarDaV1(nova) {
  try {
    const antigo = JSON.parse(localStorage.getItem(CHAVE_V1) ?? 'null')
    if (!antigo) return nova
    if (Array.isArray(antigo.estudantes)) {
      nova.estudantes = antigo.estudantes.map((e) => ({
        ...e,
        curso: nova.cursos.find((c) => c.idCurso === e.curso?.idCurso) ?? nova.cursos[0],
      }))
    }
    if (Array.isArray(antigo.planosAcao)) {
      nova.planosAcao = antigo.planosAcao
      nova.proximoIdPlanoAcao = antigo.proximoIdPlanoAcao ?? nova.proximoIdPlanoAcao
    }
  } catch {
    // banco antigo ilegível: segue com os dados iniciais
  }
  return nova
}

export function lerDb() {
  if (db) return db
  try {
    const salvo = localStorage.getItem(CHAVE)
    db = salvo ? JSON.parse(salvo) : migrarDaV1(copiaDaSemente())
    // Banco gravado por uma versão anterior: acrescenta o que a semente ganhou depois (ex.: contas).
    const nova = copiaDaSemente()
    for (const chave of Object.keys(nova)) if (!(chave in db)) db[chave] = nova[chave]
  } catch {
    db = copiaDaSemente()
  }
  return db
}

export function salvarDb() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(db))
  } catch {
    // sem armazenamento: os dados valem só até recarregar a página
  }
}

export function resetarDb() {
  db = copiaDaSemente()
  salvarDb()
}
