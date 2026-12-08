import type { StatusEstudo } from '@/types/estudos'

export const ORIGENS_ENCAMINHAMENTO = [
  'CLAI', 'COPED', 'CAEST', 'Coordenação de Curso', 'Docente', 'Família', 'Estudante', 'Outro',
] as const

export type TipoCampo = 'texto' | 'area' | 'origem' | 'profissional'

export interface CampoDef {
  chave: string
  label: string
  tipo: TipoCampo
  obrigatorio?: boolean
  dica?: string
  max?: number
  /** Só aparece (e só vale) quando a origem do encaminhamento é "Outro". */
  soSeOrigemOutro?: boolean
}

export interface SecaoDef {
  titulo: string
  campos: CampoDef[]
}

const area = (chave: string, label: string, extra: Partial<CampoDef> = {}): CampoDef => ({ chave, label, tipo: 'area', ...extra })
const simNao = { obrigatorio: true, dica: 'Se informar Sim, descreva quais.' }

// Os títulos e a numeração seguem o código antigo, que pula da Seção 7 para a 9
// (não há Seção 8). Confirmar com o produto se é intencional.
export const SECOES: SecaoDef[] = [
  {
    titulo: 'Seção 1 — Dados do atendimento',
    campos: [
      { chave: 'idProfissionalResponsavel', label: 'Profissional responsável', tipo: 'profissional', obrigatorio: true },
      { chave: 'periodoLetivo', label: 'Período letivo', tipo: 'texto', obrigatorio: true, max: 20 },
      area('datasAtendimentoAnamnese', 'Datas de atendimento / anamnese', { obrigatorio: true }),
    ],
  },
  {
    titulo: 'Seção 2 — Motivo do encaminhamento e demanda inicial',
    campos: [
      { chave: 'origemEncaminhamento', label: 'Origem do encaminhamento', tipo: 'origem', obrigatorio: true },
      { chave: 'origemEncaminhamentoOutro', label: 'Especifique a origem', tipo: 'texto', obrigatorio: true, max: 150, soSeOrigemOutro: true },
      area('motivoPrincipal', 'Motivo principal do encaminhamento', { obrigatorio: true }),
      area('demandaEstudante', 'Demanda do(a) estudante'),
      area('demandaFamiliaResponsavel', 'Demanda da família / responsável'),
      area('demandaEquipeEscolar', 'Demanda da equipe escolar'),
    ],
  },
  {
    titulo: 'Seção 3 — Necessidade específica e documentação',
    campos: [
      area('deficienciaNecessidadeInformada', 'Deficiência / necessidade informada', { obrigatorio: true }),
      area('diagnosticos', 'Diagnósticos'),
      area('docsComprobatoriosFlagQuais', 'Documentos comprobatórios', simNao),
      area('dataProfissionalDocs', 'Data e profissional dos documentos'),
      area('condicaoAssociadaFlagQuais', 'Condição associada', simNao),
      area('medicacaoContinuaFlagQuais', 'Medicação contínua', simNao),
      area('encaminhamentosAnteriores', 'Encaminhamentos anteriores'),
      area('servicosApoioAtuaisAnteriores', 'Serviços de apoio atuais e anteriores'),
    ],
  },
  {
    titulo: 'Seção 4 — Anamnese: histórico de desenvolvimento e vida escolar',
    campos: [
      area('historicoEscolar', 'Histórico escolar'),
      area('experienciasEscolaresPositivas', 'Experiências escolares positivas'),
      area('experienciasNegativasBarreiras', 'Experiências negativas e barreiras'),
      area('adaptacoesRecursosUtilizadosResultados', 'Adaptações e recursos utilizados (e resultados)'),
      area('objetivosConhecimentosConsolidados', 'Objetivos e conhecimentos consolidados'),
      area('areasDisciplinasMaiorFacilidade', 'Áreas / disciplinas de maior facilidade'),
      area('areasDisciplinasMaiorDificuldade', 'Áreas / disciplinas de maior dificuldade'),
    ],
  },
  {
    titulo: 'Seção 5 — Perfil de aprendizagem, comunicação, participação e autonomia',
    campos: [
      area('comunicacaoCompreensaoOrientacoes', 'Comunicação e compreensão de orientações'),
      area('leituraEscritaLinguagem', 'Leitura, escrita e linguagem'),
      area('raciocinioLogicoMatematico', 'Raciocínio lógico-matemático'),
      area('atencaoMemoriaFuncoesExecutivas', 'Atenção, memória e funções executivas'),
      area('organizacaoPlanejamentoTarefas', 'Organização e planejamento de tarefas'),
      area('interacaoSocialParticipacaoSala', 'Interação social e participação em sala'),
      area('aspectosSensoriaisRelevantes', 'Aspectos sensoriais relevantes'),
      area('mobilidadeAcessoFisicoTecnologias', 'Mobilidade, acesso físico e tecnologias'),
      area('autonomiaContextoFamiliar', 'Autonomia no contexto familiar'),
      area('autonomiaContextoEscolar', 'Autonomia no contexto escolar'),
      area('estrategiasFavorecemAprendizagem', 'Estratégias que favorecem a aprendizagem'),
      area('situacoesDificultamDesorganizamAprendizagem', 'Situações que dificultam / desorganizam a aprendizagem'),
    ],
  },
  {
    titulo: 'Seção 6 — Contexto psicossocial e pertencimento ao curso',
    campos: [
      area('relacaoCursoExpectativas', 'Relação com o curso e expectativas'),
      area('redeApoioFamiliarSocial', 'Rede de apoio familiar e social'),
      area('conflitosFatoresPsicossociais', 'Conflitos e fatores psicossociais'),
      area('observacoesFrequenciaRotinaPermanencia', 'Observações sobre frequência, rotina e permanência'),
    ],
  },
  {
    titulo: 'Seção 7 — Potencialidades, interesses e recursos do(a) estudante',
    campos: [
      area('potencialidadesAcademicas', 'Potencialidades acadêmicas'),
      area('interessesHabilidades', 'Interesses e habilidades'),
      area('formasPreferenciaisAprender', 'Formas preferenciais de aprender'),
      area('recursosPessoaisTecnologicos', 'Recursos pessoais e tecnológicos'),
    ],
  },
  {
    titulo: 'Seção 9 — Síntese psicopedagógica',
    campos: [
      area('sinteseAIdentificacaoNecessidades', 'A) Identificação de necessidades'),
      area('sinteseBAvancosObjetivosAlcancados', 'B) Avanços e objetivos alcançados'),
      area('sinteseCDificuldadesBarreirasEducacionais', 'C) Dificuldades e barreiras educacionais'),
      area('sinteseDPotencialidadesCondicoesFacilitadoras', 'D) Potencialidades e condições facilitadoras'),
      area('sinteseEPrincipaisDemandasIdentificadas', 'E) Principais demandas identificadas'),
    ],
  },
  {
    titulo: 'Seção 10 — Checklist de apoios/adaptações e assinaturas',
    campos: [
      area('checklistAcessibilidadeAmbiente', 'Checklist: acessibilidade e ambiente'),
      area('checklistComunicacaoMateriais', 'Checklist: comunicação e materiais'),
      area('checklistMetodologia', 'Checklist: metodologia'),
      area('checklistAvaliacao', 'Checklist: avaliação'),
      area('checklistCurriculo', 'Checklist: currículo'),
      area('checklistApoiosInstitucionais', 'Checklist: apoios institucionais'),
      area('apoiosExternosEncaminhamentos', 'Apoios externos e encaminhamentos'),
      { chave: 'idPsicopedagogoAssinatura', label: 'Psicopedagogo(a) responsável pela assinatura', tipo: 'profissional' },
      area('assinaturaPsicopedagogo', 'Assinatura do(a) psicopedagogo(a)'),
      { chave: 'idCoordenadorClaiAssinatura', label: 'Coordenador(a) da CLAI responsável pela assinatura', tipo: 'profissional' },
      area('assinaturaCoordenadorClai', 'Assinatura do(a) coordenador(a) da CLAI'),
    ],
  },
]

const TODOS = SECOES.flatMap((secao) => secao.campos)

export const CHAVES_TEXTO = TODOS.filter((c) => c.tipo !== 'profissional').map((c) => c.chave)
export const CHAVES_PROFISSIONAL = TODOS.filter((c) => c.tipo === 'profissional').map((c) => c.chave)
export const CAMPOS_OBRIGATORIOS = TODOS.filter((c) => c.obrigatorio).map((c) => c.chave)
export const CAMPOS_SIM_NAO = TODOS.filter((c) => c.dica === simNao.dica).map((c) => c.chave)
export const LIMITES: Record<string, number> = Object.fromEntries(
  TODOS.flatMap((c) => (c.max ? [[c.chave, c.max] as const] : [])),
)

/** Campos pedidos na abertura do estudo; o restante é preenchido depois, no detalhe. */
const CHAVES_ABERTURA = [
  'idProfissionalResponsavel', 'periodoLetivo', 'datasAtendimentoAnamnese', 'origemEncaminhamento',
  'origemEncaminhamentoOutro', 'motivoPrincipal', 'demandaEstudante', 'demandaFamiliaResponsavel',
  'demandaEquipeEscolar', 'deficienciaNecessidadeInformada', 'docsComprobatoriosFlagQuais',
  'condicaoAssociadaFlagQuais', 'medicacaoContinuaFlagQuais',
]
export const CAMPOS_ABERTURA = TODOS.filter((c) => CHAVES_ABERTURA.includes(c.chave))

export const ROTULO_STATUS: Record<string, string> = {
  EM_ANDAMENTO: 'Em andamento',
  ARQUIVADO: 'Arquivado',
  TRANCADO: 'Trancado',
  FINALIZADO: 'Finalizado',
}

export function rotuloStatus(status: string): string {
  return ROTULO_STATUS[status] ?? status
}

export function variantStatus(status: StatusEstudo | string): 'progress' | 'alert' | 'neutral' {
  return status === 'EM_ANDAMENTO' ? 'progress' : status === 'TRANCADO' ? 'alert' : 'neutral'
}

/** "Sim" sozinho não vale: precisa dizer quais. */
export function validarSimComDescricao(valor: string): boolean {
  return !/^sim[\s:–—,;-]*$/i.test(valor.trim())
}

/** '2026-03-10' → '10/03/2026' (sem fuso, para não trocar o dia). */
export function dataBr(iso: string | null): string {
  return iso ? iso.slice(0, 10).split('-').reverse().join('/') : ''
}
