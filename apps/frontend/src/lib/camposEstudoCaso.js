export const ORIGENS_ENCAMINHAMENTO = [
  'CLAI',
  'COPED',
  'CAEST',
  'Coordenação de Curso',
  'Docente',
  'Família',
  'Estudante',
  'Outro',
]
export const CAMPOS_SIM_NAO = [
  'docsComprobatoriosFlagQuais',
  'condicaoAssociadaFlagQuais',
  'medicacaoContinuaFlagQuais',
]
export const CAMPOS_PROFISSIONAIS = [
  'idProfissionalResponsavel',
  'idPsicopedagogoAssinatura',
  'idCoordenadorClaiAssinatura',
]
export const CAMPOS_TEXTO_ESTUDO_CASO = [
  'periodoLetivo',
  'datasAtendimentoAnamnese',
  'origemEncaminhamento',
  'origemEncaminhamentoOutro',
  'motivoPrincipal',
  'demandaEstudante',
  'demandaFamiliaResponsavel',
  'demandaEquipeEscolar',
  'deficienciaNecessidadeInformada',
  'diagnosticos',
  'docsComprobatoriosFlagQuais',
  'dataProfissionalDocs',
  'condicaoAssociadaFlagQuais',
  'medicacaoContinuaFlagQuais',
  'encaminhamentosAnteriores',
  'servicosApoioAtuaisAnteriores',
  'historicoEscolar',
  'experienciasEscolaresPositivas',
  'experienciasNegativasBarreiras',
  'adaptacoesRecursosUtilizadosResultados',
  'objetivosConhecimentosConsolidados',
  'areasDisciplinasMaiorFacilidade',
  'areasDisciplinasMaiorDificuldade',
  'comunicacaoCompreensaoOrientacoes',
  'leituraEscritaLinguagem',
  'raciocinioLogicoMatematico',
  'atencaoMemoriaFuncoesExecutivas',
  'organizacaoPlanejamentoTarefas',
  'interacaoSocialParticipacaoSala',
  'aspectosSensoriaisRelevantes',
  'mobilidadeAcessoFisicoTecnologias',
  'autonomiaContextoFamiliar',
  'autonomiaContextoEscolar',
  'estrategiasFavorecemAprendizagem',
  'situacoesDificultamDesorganizamAprendizagem',
  'relacaoCursoExpectativas',
  'redeApoioFamiliarSocial',
  'conflitosFatoresPsicossociais',
  'observacoesFrequenciaRotinaPermanencia',
  'potencialidadesAcademicas',
  'interessesHabilidades',
  'formasPreferenciaisAprender',
  'recursosPessoaisTecnologicos',
  'sinteseAIdentificacaoNecessidades',
  'sinteseBAvancosObjetivosAlcancados',
  'sinteseCDificuldadesBarreirasEducacionais',
  'sinteseDPotencialidadesCondicoesFacilitadoras',
  'sinteseEPrincipaisDemandasIdentificadas',
  'checklistAcessibilidadeAmbiente',
  'checklistComunicacaoMateriais',
  'checklistMetodologia',
  'checklistAvaliacao',
  'checklistCurriculo',
  'checklistApoiosInstitucionais',
  'apoiosExternosEncaminhamentos',
  'assinaturaPsicopedagogo',
  'assinaturaCoordenadorClai',
]
export const SECOES_ESTUDO_CASO = [
  {
    titulo: 'Seção 1 — Dados do atendimento',
    campos: [
      {
        key: 'idProfissionalResponsavel',
        label: 'Profissional responsável',
        required: true,
        type: 'select-profissional',
      },
      {
        key: 'periodoLetivo',
        label: 'Período letivo',
        required: true,
        type: 'input',
        maxLength: 20,
      },
      {
        key: 'datasAtendimentoAnamnese',
        label: 'Datas de atendimento / anamnese',
        required: true,
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 2 — Motivo do encaminhamento e demanda inicial',
    campos: [
      {
        key: 'origemEncaminhamento',
        label: 'Origem do encaminhamento',
        required: true,
        type: 'select-origem',
      },
      {
        key: 'origemEncaminhamentoOutro',
        label: 'Especifique a origem',
        required: true,
        type: 'input',
        maxLength: 150,
        conditionalOnOrigemOutro: true,
      },
      {
        key: 'motivoPrincipal',
        label: 'Motivo principal do encaminhamento',
        required: true,
        type: 'textarea',
      },
      {
        key: 'demandaEstudante',
        label: 'Demanda do(a) estudante',
        type: 'textarea',
      },
      {
        key: 'demandaFamiliaResponsavel',
        label: 'Demanda da família / responsável',
        type: 'textarea',
      },
      {
        key: 'demandaEquipeEscolar',
        label: 'Demanda da equipe escolar',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 3 — Necessidade específica e documentação',
    campos: [
      {
        key: 'deficienciaNecessidadeInformada',
        label: 'Deficiência / necessidade informada',
        required: true,
        type: 'textarea',
      },
      {
        key: 'diagnosticos',
        label: 'Diagnósticos',
        type: 'textarea',
      },
      {
        key: 'docsComprobatoriosFlagQuais',
        label: 'Documentos comprobatórios',
        required: true,
        hint: 'Se informar Sim, descreva quais.',
        type: 'textarea',
      },
      {
        key: 'dataProfissionalDocs',
        label: 'Data e profissional dos documentos',
        type: 'textarea',
      },
      {
        key: 'condicaoAssociadaFlagQuais',
        label: 'Condição associada',
        required: true,
        hint: 'Se informar Sim, descreva quais.',
        type: 'textarea',
      },
      {
        key: 'medicacaoContinuaFlagQuais',
        label: 'Medicação contínua',
        required: true,
        hint: 'Se informar Sim, descreva quais.',
        type: 'textarea',
      },
      {
        key: 'encaminhamentosAnteriores',
        label: 'Encaminhamentos anteriores',
        type: 'textarea',
      },
      {
        key: 'servicosApoioAtuaisAnteriores',
        label: 'Serviços de apoio atuais e anteriores',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 4 — Anamnese: histórico de desenvolvimento e vida escolar',
    campos: [
      { key: 'historicoEscolar', label: 'Histórico escolar', type: 'textarea' },
      {
        key: 'experienciasEscolaresPositivas',
        label: 'Experiências escolares positivas',
        type: 'textarea',
      },
      {
        key: 'experienciasNegativasBarreiras',
        label: 'Experiências negativas e barreiras',
        type: 'textarea',
      },
      {
        key: 'adaptacoesRecursosUtilizadosResultados',
        label: 'Adaptações e recursos utilizados (e resultados)',
        type: 'textarea',
      },
      {
        key: 'objetivosConhecimentosConsolidados',
        label: 'Objetivos e conhecimentos consolidados',
        type: 'textarea',
      },
      {
        key: 'areasDisciplinasMaiorFacilidade',
        label: 'Áreas / disciplinas de maior facilidade',
        type: 'textarea',
      },
      {
        key: 'areasDisciplinasMaiorDificuldade',
        label: 'Áreas / disciplinas de maior dificuldade',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 5 — Perfil de aprendizagem, comunicação, participação e autonomia',
    campos: [
      {
        key: 'comunicacaoCompreensaoOrientacoes',
        label: 'Comunicação e compreensão de orientações',
        type: 'textarea',
      },
      { key: 'leituraEscritaLinguagem', label: 'Leitura, escrita e linguagem', type: 'textarea' },
      {
        key: 'raciocinioLogicoMatematico',
        label: 'Raciocínio lógico-matemático',
        type: 'textarea',
      },
      {
        key: 'atencaoMemoriaFuncoesExecutivas',
        label: 'Atenção, memória e funções executivas',
        type: 'textarea',
      },
      {
        key: 'organizacaoPlanejamentoTarefas',
        label: 'Organização e planejamento de tarefas',
        type: 'textarea',
      },
      {
        key: 'interacaoSocialParticipacaoSala',
        label: 'Interação social e participação em sala',
        type: 'textarea',
      },
      {
        key: 'aspectosSensoriaisRelevantes',
        label: 'Aspectos sensoriais relevantes',
        type: 'textarea',
      },
      {
        key: 'mobilidadeAcessoFisicoTecnologias',
        label: 'Mobilidade, acesso físico e tecnologias',
        type: 'textarea',
      },
      {
        key: 'autonomiaContextoFamiliar',
        label: 'Autonomia no contexto familiar',
        type: 'textarea',
      },
      { key: 'autonomiaContextoEscolar', label: 'Autonomia no contexto escolar', type: 'textarea' },
      {
        key: 'estrategiasFavorecemAprendizagem',
        label: 'Estratégias que favorecem a aprendizagem',
        type: 'textarea',
      },
      {
        key: 'situacoesDificultamDesorganizamAprendizagem',
        label: 'Situações que dificultam / desorganizam a aprendizagem',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 6 — Contexto psicossocial e pertencimento ao curso',
    campos: [
      {
        key: 'relacaoCursoExpectativas',
        label: 'Relação com o curso e expectativas',
        type: 'textarea',
      },
      {
        key: 'redeApoioFamiliarSocial',
        label: 'Rede de apoio familiar e social',
        type: 'textarea',
      },
      {
        key: 'conflitosFatoresPsicossociais',
        label: 'Conflitos e fatores psicossociais',
        type: 'textarea',
      },
      {
        key: 'observacoesFrequenciaRotinaPermanencia',
        label: 'Observações sobre frequência, rotina e permanência',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 7 — Potencialidades, interesses e recursos do(a) estudante',
    campos: [
      { key: 'potencialidadesAcademicas', label: 'Potencialidades acadêmicas', type: 'textarea' },
      { key: 'interessesHabilidades', label: 'Interesses e habilidades', type: 'textarea' },
      {
        key: 'formasPreferenciaisAprender',
        label: 'Formas preferenciais de aprender',
        type: 'textarea',
      },
      {
        key: 'recursosPessoaisTecnologicos',
        label: 'Recursos pessoais e tecnológicos',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 9 — Síntese psicopedagógica',
    campos: [
      {
        key: 'sinteseAIdentificacaoNecessidades',
        label: 'A) Identificação de necessidades',
        type: 'textarea',
      },
      {
        key: 'sinteseBAvancosObjetivosAlcancados',
        label: 'B) Avanços e objetivos alcançados',
        type: 'textarea',
      },
      {
        key: 'sinteseCDificuldadesBarreirasEducacionais',
        label: 'C) Dificuldades e barreiras educacionais',
        type: 'textarea',
      },
      {
        key: 'sinteseDPotencialidadesCondicoesFacilitadoras',
        label: 'D) Potencialidades e condições facilitadoras',
        type: 'textarea',
      },
      {
        key: 'sinteseEPrincipaisDemandasIdentificadas',
        label: 'E) Principais demandas identificadas',
        type: 'textarea',
      },
    ],
  },
  {
    titulo: 'Seção 10 — Checklist de apoios/adaptações e assinaturas',
    campos: [
      {
        key: 'checklistAcessibilidadeAmbiente',
        label: 'Checklist: acessibilidade e ambiente',
        type: 'textarea',
      },
      {
        key: 'checklistComunicacaoMateriais',
        label: 'Checklist: comunicação e materiais',
        type: 'textarea',
      },
      { key: 'checklistMetodologia', label: 'Checklist: metodologia', type: 'textarea' },
      { key: 'checklistAvaliacao', label: 'Checklist: avaliação', type: 'textarea' },
      { key: 'checklistCurriculo', label: 'Checklist: currículo', type: 'textarea' },
      {
        key: 'checklistApoiosInstitucionais',
        label: 'Checklist: apoios institucionais',
        type: 'textarea',
      },
      {
        key: 'apoiosExternosEncaminhamentos',
        label: 'Apoios externos e encaminhamentos',
        type: 'textarea',
      },
      {
        key: 'idPsicopedagogoAssinatura',
        label: 'Psicopedagogo(a) responsável pela assinatura',
        type: 'select-profissional',
      },
      {
        key: 'assinaturaPsicopedagogo',
        label: 'Assinatura do(a) psicopedagogo(a)',
        type: 'textarea',
      },
      {
        key: 'idCoordenadorClaiAssinatura',
        label: 'Coordenador(a) da CLAI responsável pela assinatura',
        type: 'select-profissional',
      },
      {
        key: 'assinaturaCoordenadorClai',
        label: 'Assinatura do(a) coordenador(a) da CLAI',
        type: 'textarea',
      },
    ],
  },
]
export const SITUACOES_LABEL = {
  EM_ANDAMENTO: 'Em andamento',
  ARQUIVADO: 'Arquivado',
  TRANCADO: 'Trancado',
  FINALIZADO: 'Finalizado',
}
export function validarSimComDescricao(valor) {
  return !/^sim[\s:–—,;-]*$/i.test(valor.trim())
}

// --- Auxiliares compartilhados pelas telas de estudo de caso ------------------------------

/** Campos do formulário de abertura (subconjunto de SECOES_ESTUDO_CASO). */
export const CHAVES_ABERTURA = [
  'idProfissionalResponsavel',
  'periodoLetivo',
  'datasAtendimentoAnamnese',
  'origemEncaminhamento',
  'origemEncaminhamentoOutro',
  'motivoPrincipal',
  'demandaEstudante',
  'demandaFamiliaResponsavel',
  'demandaEquipeEscolar',
  'deficienciaNecessidadeInformada',
  'docsComprobatoriosFlagQuais',
  'condicaoAssociadaFlagQuais',
  'medicacaoContinuaFlagQuais',
]

/** Campos sem os quais o estudo não pode ser aberto nem salvo. */
export const OBRIGATORIOS_ESTUDO_CASO = [
  'idProfissionalResponsavel',
  'periodoLetivo',
  'datasAtendimentoAnamnese',
  'origemEncaminhamento',
  'motivoPrincipal',
  'deficienciaNecessidadeInformada',
  'docsComprobatoriosFlagQuais',
  'condicaoAssociadaFlagQuais',
  'medicacaoContinuaFlagQuais',
]

/** Seções da abertura: as mesmas da edição, só com os campos de CHAVES_ABERTURA. */
export const SECOES_ABERTURA = SECOES_ESTUDO_CASO.map((secao) => ({
  titulo: secao.titulo,
  campos: secao.campos.filter((campo) => CHAVES_ABERTURA.includes(campo.key)),
})).filter((secao) => secao.campos.length > 0)

const texto = (valor) => String(valor ?? '').trim()

/** Validação local de abertura e edição. Devolve { campo: mensagem }. */
export function validarEstudoCaso(valores) {
  const erros = {}
  for (const chave of OBRIGATORIOS_ESTUDO_CASO) {
    if (!texto(valores[chave])) erros[chave] = 'Preencha este campo.'
  }
  if (valores.origemEncaminhamento === 'Outro' && !texto(valores.origemEncaminhamentoOutro)) {
    erros.origemEncaminhamentoOutro = 'Preencha este campo.'
  }
  for (const chave of CAMPOS_SIM_NAO) {
    if (texto(valores[chave]) && !validarSimComDescricao(valores[chave])) {
      erros[chave] = 'Se informar Sim, descreva quais.'
    }
  }
  return erros
}

/** Valores iniciais do formulário de edição, tudo como texto. */
export function valoresDoEstudo(estudo) {
  const valores = {}
  for (const chave of CAMPOS_TEXTO_ESTUDO_CASO) valores[chave] = estudo.campos[chave] ?? ''
  for (const chave of CAMPOS_PROFISSIONAIS) {
    valores[chave] = estudo.profissionais[chave] != null ? String(estudo.profissionais[chave]) : ''
  }
  return valores
}

/** Só o que mudou em relação ao estudo carregado, no formato que a API espera. */
export function alteracoesDoEstudo(valores, estudo) {
  const campos = {}
  const profissionais = {}
  for (const chave of CAMPOS_TEXTO_ESTUDO_CASO) {
    const atual = valores[chave] ?? ''
    if (atual !== (estudo.campos[chave] ?? '')) campos[chave] = atual
  }
  for (const chave of CAMPOS_PROFISSIONAIS) {
    const id = valores[chave] ? Number(valores[chave]) : null
    if (id !== (estudo.profissionais[chave] ?? null)) profissionais[chave] = id
  }
  return { campos, profissionais }
}

/** Corpo do POST de abertura a partir dos valores do formulário. */
export function payloadAbertura(valores) {
  const opcional = (chave) => texto(valores[chave]) || null
  const payload = {
    matriculaEstudante: texto(valores.matriculaEstudante),
    idProfissionalResponsavel: Number(valores.idProfissionalResponsavel),
    origemEncaminhamentoOutro:
      valores.origemEncaminhamento === 'Outro' ? opcional('origemEncaminhamentoOutro') : null,
  }
  for (const chave of OBRIGATORIOS_ESTUDO_CASO.filter((c) => c !== 'idProfissionalResponsavel')) {
    payload[chave] = texto(valores[chave])
  }
  for (const chave of ['demandaEstudante', 'demandaFamiliaResponsavel', 'demandaEquipeEscolar']) {
    payload[chave] = opcional(chave)
  }
  return payload
}
