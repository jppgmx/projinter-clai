package br.edu.ifpb.clai.backend.entity;

import br.edu.ifpb.clai.backend.model.CampoEstudoCaso;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Entity
@Table(name = "estudo_de_caso")
public class EstudoCaso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_estudo_caso")
    private Integer idEstudoCaso;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_matricula_estudante", nullable = false)
    private Estudante estudante;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_profissional_responsavel", nullable = false)
    private Profissional profissionalResponsavel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fk_psicopedagogo_assinatura")
    private Profissional psicopedagogoAssinatura;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fk_coordenador_clai_assinatura")
    private Profissional coordenadorClaiAssinatura;

    // Seção 1: Dados do Atendimento
    @Column(name = "periodo_letivo", nullable = false, length = 20)
    private String periodoLetivo;

    @Column(name = "datas_atendimento_anamnese", nullable = false, columnDefinition = "text")
    private String datasAtendimentoAnamnese;

    // Seção 2: Motivo do Encaminhamento e Demanda Inicial
    @Column(name = "origem_encaminhamento", nullable = false, length = 50)
    private String origemEncaminhamento;

    @Column(name = "origem_encaminhamento_outro", length = 150)
    private String origemEncaminhamentoOutro;

    @Column(name = "motivo_principal", nullable = false, columnDefinition = "text")
    private String motivoPrincipal;

    @Column(name = "demanda_estudante", columnDefinition = "text")
    private String demandaEstudante;

    @Column(name = "demanda_familia_responsavel", columnDefinition = "text")
    private String demandaFamiliaResponsavel;

    @Column(name = "demanda_equipe_escolar", columnDefinition = "text")
    private String demandaEquipeEscolar;

    // Seção 3: Dados sobre a Necessidade Específica e Documentação
    @Column(name = "deficiencia_necessidade_informada", nullable = false, columnDefinition = "text")
    private String deficienciaNecessidadeInformada;

    @Column(name = "diagnosticos", columnDefinition = "text")
    private String diagnosticos;

    @Column(name = "docs_comprobatorios_flag_quais", nullable = false, columnDefinition = "text")
    private String docsComprobatoriosFlagQuais;

    @Column(name = "data_profissional_docs", columnDefinition = "text")
    private String dataProfissionalDocs;

    @Column(name = "condicao_associada_flag_quais", nullable = false, columnDefinition = "text")
    private String condicaoAssociadaFlagQuais;

    @Column(name = "medicacao_continua_flag_quais", nullable = false, columnDefinition = "text")
    private String medicacaoContinuaFlagQuais;

    @Column(name = "encaminhamentos_anteriores", columnDefinition = "text")
    private String encaminhamentosAnteriores;

    @Column(name = "servicos_apoio_atuais_anteriores", columnDefinition = "text")
    private String servicosApoioAtuaisAnteriores;

    // Seção 4: Anamnese - Histórico de Desenvolvimento e Vida Escolar
    @Column(name = "historico_escolar", columnDefinition = "text")
    private String historicoEscolar;

    @Column(name = "experiencias_escolares_positivas", columnDefinition = "text")
    private String experienciasEscolaresPositivas;

    @Column(name = "experiencias_negativas_barreiras", columnDefinition = "text")
    private String experienciasNegativasBarreiras;

    @Column(name = "adaptacoes_recursos_utilizados_resultados", columnDefinition = "text")
    private String adaptacoesRecursosUtilizadosResultados;

    @Column(name = "objetivos_conhecimentos_consolidados", columnDefinition = "text")
    private String objetivosConhecimentosConsolidados;

    @Column(name = "areas_disciplinas_maior_facilidade", columnDefinition = "text")
    private String areasDisciplinasMaiorFacilidade;

    @Column(name = "areas_disciplinas_maior_dificuldade", columnDefinition = "text")
    private String areasDisciplinasMaiorDificuldade;

    // Seção 5: Perfil de Aprendizagem, Comunicação, Participação e Autonomia
    @Column(name = "comunicacao_compreensao_orientacoes", columnDefinition = "text")
    private String comunicacaoCompreensaoOrientacoes;

    @Column(name = "leitura_escrita_linguagem", columnDefinition = "text")
    private String leituraEscritaLinguagem;

    @Column(name = "raciocinio_logico_matematico", columnDefinition = "text")
    private String raciocinioLogicoMatematico;

    @Column(name = "atencao_memoria_funcoes_executivas", columnDefinition = "text")
    private String atencaoMemoriaFuncoesExecutivas;

    @Column(name = "organizacao_planejamento_tarefas", columnDefinition = "text")
    private String organizacaoPlanejamentoTarefas;

    @Column(name = "interacao_social_participacao_sala", columnDefinition = "text")
    private String interacaoSocialParticipacaoSala;

    @Column(name = "aspectos_sensoriais_relevantes", columnDefinition = "text")
    private String aspectosSensoriaisRelevantes;

    @Column(name = "mobilidade_acesso_fisico_tecnologias", columnDefinition = "text")
    private String mobilidadeAcessoFisicoTecnologias;

    @Column(name = "autonomia_contexto_familiar", columnDefinition = "text")
    private String autonomiaContextoFamiliar;

    @Column(name = "autonomia_contexto_escolar", columnDefinition = "text")
    private String autonomiaContextoEscolar;

    @Column(name = "estrategias_favorecem_aprendizagem", columnDefinition = "text")
    private String estrategiasFavorecemAprendizagem;

    @Column(name = "situacoes_dificultam_desorganizam_aprendizagem", columnDefinition = "text")
    private String situacoesDificultamDesorganizamAprendizagem;

    // Seção 6: Contexto Psicossocial e Escolha/Pertencimento ao Curso
    @Column(name = "relacao_curso_expectativas", columnDefinition = "text")
    private String relacaoCursoExpectativas;

    @Column(name = "rede_apoio_familiar_social", columnDefinition = "text")
    private String redeApoioFamiliarSocial;

    @Column(name = "conflitos_fatores_psicossociais", columnDefinition = "text")
    private String conflitosFatoresPsicossociais;

    @Column(name = "observacoes_frequencia_rotina_permanencia", columnDefinition = "text")
    private String observacoesFrequenciaRotinaPermanencia;

    // Seção 7: Potencialidades, Interesses e Recursos do(a) Estudante
    @Column(name = "potencialidades_academicas", columnDefinition = "text")
    private String potencialidadesAcademicas;

    @Column(name = "interesses_habilidades", columnDefinition = "text")
    private String interessesHabilidades;

    @Column(name = "formas_preferenciais_aprender", columnDefinition = "text")
    private String formasPreferenciaisAprender;

    @Column(name = "recursos_pessoais_tecnologicos", columnDefinition = "text")
    private String recursosPessoaisTecnologicos;

    // Seção 9: Síntese Psicopedagógica do Estudo de Caso
    @Column(name = "sintese_a_identificacao_necessidades", columnDefinition = "text")
    private String sinteseAIdentificacaoNecessidades;

    @Column(name = "sintese_b_avancos_objetivos_alcancados", columnDefinition = "text")
    private String sinteseBAvancosObjetivosAlcancados;

    @Column(name = "sintese_c_dificuldades_barreiras_educacionais", columnDefinition = "text")
    private String sinteseCDificuldadesBarreirasEducacionais;

    @Column(name = "sintese_d_potencialidades_condicoes_facilitadoras", columnDefinition = "text")
    private String sinteseDPotencialidadesCondicoesFacilitadoras;

    @Column(name = "sintese_e_principais_demandas_identificadas", columnDefinition = "text")
    private String sinteseEPrincipaisDemandasIdentificadas;

    // Seção 10: Checklist de Apoios/Adaptações a Considerar e Assinaturas
    @Column(name = "checklist_acessibilidade_ambiente", columnDefinition = "text")
    private String checklistAcessibilidadeAmbiente;

    @Column(name = "checklist_comunicacao_materiais", columnDefinition = "text")
    private String checklistComunicacaoMateriais;

    @Column(name = "checklist_metodologia", columnDefinition = "text")
    private String checklistMetodologia;

    @Column(name = "checklist_avaliacao", columnDefinition = "text")
    private String checklistAvaliacao;

    @Column(name = "checklist_curriculo", columnDefinition = "text")
    private String checklistCurriculo;

    @Column(name = "checklist_apoios_institucionais", columnDefinition = "text")
    private String checklistApoiosInstitucionais;

    @Column(name = "apoios_externos_encaminhamentos", columnDefinition = "text")
    private String apoiosExternosEncaminhamentos;

    @Column(name = "assinatura_psicopedagogo", columnDefinition = "text")
    private String assinaturaPsicopedagogo;

    @Column(name = "assinatura_coordenador_clai", columnDefinition = "text")
    private String assinaturaCoordenadorClai;

    @Column(name = "data_fechamento")
    private LocalDate dataFechamento;

    // Situação do Estudo de Caso (Arquivamento e Trancamento)
    @Column(name = "arquivado", nullable = false)
    private boolean arquivado = false;

    @Column(name = "data_arquivamento")
    private LocalDateTime dataArquivamento;

    @Column(name = "motivo_arquivamento", columnDefinition = "text")
    private String motivoArquivamento;

    @Column(name = "trancado", nullable = false)
    private boolean trancado = false;

    @Column(name = "data_trancamento")
    private LocalDateTime dataTrancamento;

    @Column(name = "justificativa_trancamento", columnDefinition = "text")
    private String justificativaTrancamento;

    protected EstudoCaso() {
    }

    public EstudoCaso(Estudante estudante, Profissional profissionalResponsavel,
                     String periodoLetivo,
                     String datasAtendimentoAnamnese,
                     String origemEncaminhamento,
                     String origemEncaminhamentoOutro,
                     String motivoPrincipal,
                     String demandaEstudante,
                     String demandaFamiliaResponsavel,
                     String demandaEquipeEscolar,
                     String deficienciaNecessidadeInformada,
                     String docsComprobatoriosFlagQuais,
                     String condicaoAssociadaFlagQuais,
                     String medicacaoContinuaFlagQuais) {
        this.estudante = estudante;
        this.profissionalResponsavel = profissionalResponsavel;
        this.periodoLetivo = periodoLetivo;
        this.datasAtendimentoAnamnese = datasAtendimentoAnamnese;
        this.origemEncaminhamento = origemEncaminhamento;
        this.origemEncaminhamentoOutro = origemEncaminhamentoOutro;
        this.motivoPrincipal = motivoPrincipal;
        this.demandaEstudante = demandaEstudante;
        this.demandaFamiliaResponsavel = demandaFamiliaResponsavel;
        this.demandaEquipeEscolar = demandaEquipeEscolar;
        this.deficienciaNecessidadeInformada = deficienciaNecessidadeInformada;
        this.docsComprobatoriosFlagQuais = docsComprobatoriosFlagQuais;
        this.condicaoAssociadaFlagQuais = condicaoAssociadaFlagQuais;
        this.medicacaoContinuaFlagQuais = medicacaoContinuaFlagQuais;
    }

    public String obterCampo(CampoEstudoCaso campo) {
        return switch (campo) {
            case PERIODO_LETIVO -> periodoLetivo;
            case DATAS_ATENDIMENTO_ANAMNESE -> datasAtendimentoAnamnese;
            case ORIGEM_ENCAMINHAMENTO -> origemEncaminhamento;
            case ORIGEM_ENCAMINHAMENTO_OUTRO -> origemEncaminhamentoOutro;
            case MOTIVO_PRINCIPAL -> motivoPrincipal;
            case DEMANDA_ESTUDANTE -> demandaEstudante;
            case DEMANDA_FAMILIA_RESPONSAVEL -> demandaFamiliaResponsavel;
            case DEMANDA_EQUIPE_ESCOLAR -> demandaEquipeEscolar;
            case DEFICIENCIA_NECESSIDADE_INFORMADA -> deficienciaNecessidadeInformada;
            case DIAGNOSTICOS -> diagnosticos;
            case DOCS_COMPROBATORIOS_FLAG_QUAIS -> docsComprobatoriosFlagQuais;
            case DATA_PROFISSIONAL_DOCS -> dataProfissionalDocs;
            case CONDICAO_ASSOCIADA_FLAG_QUAIS -> condicaoAssociadaFlagQuais;
            case MEDICACAO_CONTINUA_FLAG_QUAIS -> medicacaoContinuaFlagQuais;
            case ENCAMINHAMENTOS_ANTERIORES -> encaminhamentosAnteriores;
            case SERVICOS_APOIO_ATUAIS_ANTERIORES -> servicosApoioAtuaisAnteriores;
            case HISTORICO_ESCOLAR -> historicoEscolar;
            case EXPERIENCIAS_ESCOLARES_POSITIVAS -> experienciasEscolaresPositivas;
            case EXPERIENCIAS_NEGATIVAS_BARREIRAS -> experienciasNegativasBarreiras;
            case ADAPTACOES_RECURSOS_UTILIZADOS_RESULTADOS -> adaptacoesRecursosUtilizadosResultados;
            case OBJETIVOS_CONHECIMENTOS_CONSOLIDADOS -> objetivosConhecimentosConsolidados;
            case AREAS_DISCIPLINAS_MAIOR_FACILIDADE -> areasDisciplinasMaiorFacilidade;
            case AREAS_DISCIPLINAS_MAIOR_DIFICULDADE -> areasDisciplinasMaiorDificuldade;
            case COMUNICACAO_COMPREENSAO_ORIENTACOES -> comunicacaoCompreensaoOrientacoes;
            case LEITURA_ESCRITA_LINGUAGEM -> leituraEscritaLinguagem;
            case RACIOCINIO_LOGICO_MATEMATICO -> raciocinioLogicoMatematico;
            case ATENCAO_MEMORIA_FUNCOES_EXECUTIVAS -> atencaoMemoriaFuncoesExecutivas;
            case ORGANIZACAO_PLANEJAMENTO_TAREFAS -> organizacaoPlanejamentoTarefas;
            case INTERACAO_SOCIAL_PARTICIPACAO_SALA -> interacaoSocialParticipacaoSala;
            case ASPECTOS_SENSORIAIS_RELEVANTES -> aspectosSensoriaisRelevantes;
            case MOBILIDADE_ACESSO_FISICO_TECNOLOGIAS -> mobilidadeAcessoFisicoTecnologias;
            case AUTONOMIA_CONTEXTO_FAMILIAR -> autonomiaContextoFamiliar;
            case AUTONOMIA_CONTEXTO_ESCOLAR -> autonomiaContextoEscolar;
            case ESTRATEGIAS_FAVORECEM_APRENDIZAGEM -> estrategiasFavorecemAprendizagem;
            case SITUACOES_DIFICULTAM_DESORGANIZAM_APRENDIZAGEM -> situacoesDificultamDesorganizamAprendizagem;
            case RELACAO_CURSO_EXPECTATIVAS -> relacaoCursoExpectativas;
            case REDE_APOIO_FAMILIAR_SOCIAL -> redeApoioFamiliarSocial;
            case CONFLITOS_FATORES_PSICOSSOCIAIS -> conflitosFatoresPsicossociais;
            case OBSERVACOES_FREQUENCIA_ROTINA_PERMANENCIA -> observacoesFrequenciaRotinaPermanencia;
            case POTENCIALIDADES_ACADEMICAS -> potencialidadesAcademicas;
            case INTERESSES_HABILIDADES -> interessesHabilidades;
            case FORMAS_PREFERENCIAIS_APRENDER -> formasPreferenciaisAprender;
            case RECURSOS_PESSOAIS_TECNOLOGICOS -> recursosPessoaisTecnologicos;
            case SINTESE_A_IDENTIFICACAO_NECESSIDADES -> sinteseAIdentificacaoNecessidades;
            case SINTESE_B_AVANCOS_OBJETIVOS_ALCANCADOS -> sinteseBAvancosObjetivosAlcancados;
            case SINTESE_C_DIFICULDADES_BARREIRAS_EDUCACIONAIS -> sinteseCDificuldadesBarreirasEducacionais;
            case SINTESE_D_POTENCIALIDADES_CONDICOES_FACILITADORAS -> sinteseDPotencialidadesCondicoesFacilitadoras;
            case SINTESE_E_PRINCIPAIS_DEMANDAS_IDENTIFICADAS -> sinteseEPrincipaisDemandasIdentificadas;
            case CHECKLIST_ACESSIBILIDADE_AMBIENTE -> checklistAcessibilidadeAmbiente;
            case CHECKLIST_COMUNICACAO_MATERIAIS -> checklistComunicacaoMateriais;
            case CHECKLIST_METODOLOGIA -> checklistMetodologia;
            case CHECKLIST_AVALIACAO -> checklistAvaliacao;
            case CHECKLIST_CURRICULO -> checklistCurriculo;
            case CHECKLIST_APOIOS_INSTITUCIONAIS -> checklistApoiosInstitucionais;
            case APOIOS_EXTERNOS_ENCAMINHAMENTOS -> apoiosExternosEncaminhamentos;
            case ASSINATURA_PSICOPEDAGOGO -> assinaturaPsicopedagogo;
            case ASSINATURA_COORDENADOR_CLAI -> assinaturaCoordenadorClai;
        };
    }

    public void definirCampo(CampoEstudoCaso campo, String valor) {
        switch (campo) {
            case PERIODO_LETIVO -> periodoLetivo = valor;
            case DATAS_ATENDIMENTO_ANAMNESE -> datasAtendimentoAnamnese = valor;
            case ORIGEM_ENCAMINHAMENTO -> origemEncaminhamento = valor;
            case ORIGEM_ENCAMINHAMENTO_OUTRO -> origemEncaminhamentoOutro = valor;
            case MOTIVO_PRINCIPAL -> motivoPrincipal = valor;
            case DEMANDA_ESTUDANTE -> demandaEstudante = valor;
            case DEMANDA_FAMILIA_RESPONSAVEL -> demandaFamiliaResponsavel = valor;
            case DEMANDA_EQUIPE_ESCOLAR -> demandaEquipeEscolar = valor;
            case DEFICIENCIA_NECESSIDADE_INFORMADA -> deficienciaNecessidadeInformada = valor;
            case DIAGNOSTICOS -> diagnosticos = valor;
            case DOCS_COMPROBATORIOS_FLAG_QUAIS -> docsComprobatoriosFlagQuais = valor;
            case DATA_PROFISSIONAL_DOCS -> dataProfissionalDocs = valor;
            case CONDICAO_ASSOCIADA_FLAG_QUAIS -> condicaoAssociadaFlagQuais = valor;
            case MEDICACAO_CONTINUA_FLAG_QUAIS -> medicacaoContinuaFlagQuais = valor;
            case ENCAMINHAMENTOS_ANTERIORES -> encaminhamentosAnteriores = valor;
            case SERVICOS_APOIO_ATUAIS_ANTERIORES -> servicosApoioAtuaisAnteriores = valor;
            case HISTORICO_ESCOLAR -> historicoEscolar = valor;
            case EXPERIENCIAS_ESCOLARES_POSITIVAS -> experienciasEscolaresPositivas = valor;
            case EXPERIENCIAS_NEGATIVAS_BARREIRAS -> experienciasNegativasBarreiras = valor;
            case ADAPTACOES_RECURSOS_UTILIZADOS_RESULTADOS -> adaptacoesRecursosUtilizadosResultados = valor;
            case OBJETIVOS_CONHECIMENTOS_CONSOLIDADOS -> objetivosConhecimentosConsolidados = valor;
            case AREAS_DISCIPLINAS_MAIOR_FACILIDADE -> areasDisciplinasMaiorFacilidade = valor;
            case AREAS_DISCIPLINAS_MAIOR_DIFICULDADE -> areasDisciplinasMaiorDificuldade = valor;
            case COMUNICACAO_COMPREENSAO_ORIENTACOES -> comunicacaoCompreensaoOrientacoes = valor;
            case LEITURA_ESCRITA_LINGUAGEM -> leituraEscritaLinguagem = valor;
            case RACIOCINIO_LOGICO_MATEMATICO -> raciocinioLogicoMatematico = valor;
            case ATENCAO_MEMORIA_FUNCOES_EXECUTIVAS -> atencaoMemoriaFuncoesExecutivas = valor;
            case ORGANIZACAO_PLANEJAMENTO_TAREFAS -> organizacaoPlanejamentoTarefas = valor;
            case INTERACAO_SOCIAL_PARTICIPACAO_SALA -> interacaoSocialParticipacaoSala = valor;
            case ASPECTOS_SENSORIAIS_RELEVANTES -> aspectosSensoriaisRelevantes = valor;
            case MOBILIDADE_ACESSO_FISICO_TECNOLOGIAS -> mobilidadeAcessoFisicoTecnologias = valor;
            case AUTONOMIA_CONTEXTO_FAMILIAR -> autonomiaContextoFamiliar = valor;
            case AUTONOMIA_CONTEXTO_ESCOLAR -> autonomiaContextoEscolar = valor;
            case ESTRATEGIAS_FAVORECEM_APRENDIZAGEM -> estrategiasFavorecemAprendizagem = valor;
            case SITUACOES_DIFICULTAM_DESORGANIZAM_APRENDIZAGEM -> situacoesDificultamDesorganizamAprendizagem = valor;
            case RELACAO_CURSO_EXPECTATIVAS -> relacaoCursoExpectativas = valor;
            case REDE_APOIO_FAMILIAR_SOCIAL -> redeApoioFamiliarSocial = valor;
            case CONFLITOS_FATORES_PSICOSSOCIAIS -> conflitosFatoresPsicossociais = valor;
            case OBSERVACOES_FREQUENCIA_ROTINA_PERMANENCIA -> observacoesFrequenciaRotinaPermanencia = valor;
            case POTENCIALIDADES_ACADEMICAS -> potencialidadesAcademicas = valor;
            case INTERESSES_HABILIDADES -> interessesHabilidades = valor;
            case FORMAS_PREFERENCIAIS_APRENDER -> formasPreferenciaisAprender = valor;
            case RECURSOS_PESSOAIS_TECNOLOGICOS -> recursosPessoaisTecnologicos = valor;
            case SINTESE_A_IDENTIFICACAO_NECESSIDADES -> sinteseAIdentificacaoNecessidades = valor;
            case SINTESE_B_AVANCOS_OBJETIVOS_ALCANCADOS -> sinteseBAvancosObjetivosAlcancados = valor;
            case SINTESE_C_DIFICULDADES_BARREIRAS_EDUCACIONAIS -> sinteseCDificuldadesBarreirasEducacionais = valor;
            case SINTESE_D_POTENCIALIDADES_CONDICOES_FACILITADORAS -> sinteseDPotencialidadesCondicoesFacilitadoras = valor;
            case SINTESE_E_PRINCIPAIS_DEMANDAS_IDENTIFICADAS -> sinteseEPrincipaisDemandasIdentificadas = valor;
            case CHECKLIST_ACESSIBILIDADE_AMBIENTE -> checklistAcessibilidadeAmbiente = valor;
            case CHECKLIST_COMUNICACAO_MATERIAIS -> checklistComunicacaoMateriais = valor;
            case CHECKLIST_METODOLOGIA -> checklistMetodologia = valor;
            case CHECKLIST_AVALIACAO -> checklistAvaliacao = valor;
            case CHECKLIST_CURRICULO -> checklistCurriculo = valor;
            case CHECKLIST_APOIOS_INSTITUCIONAIS -> checklistApoiosInstitucionais = valor;
            case APOIOS_EXTERNOS_ENCAMINHAMENTOS -> apoiosExternosEncaminhamentos = valor;
            case ASSINATURA_PSICOPEDAGOGO -> assinaturaPsicopedagogo = valor;
            case ASSINATURA_COORDENADOR_CLAI -> assinaturaCoordenadorClai = valor;
        }
    }

    public Map<String, String> exportarCampos() {
        Map<String, String> mapa = new LinkedHashMap<>();
        for (CampoEstudoCaso campo : CampoEstudoCaso.values()) {
            mapa.put(campo.chave(), obterCampo(campo));
        }
        return mapa;
    }

    public void aplicarCampos(Map<String, String> campos) {
        for (CampoEstudoCaso campo : CampoEstudoCaso.values()) {
            if (campos.containsKey(campo.chave())) {
                definirCampo(campo, campos.get(campo.chave()));
            }
        }
    }

    public void atualizarProfissionais(Profissional responsavel, Profissional psicopedagogo, Profissional coordenadorClai) {
        this.profissionalResponsavel = responsavel;
        this.psicopedagogoAssinatura = psicopedagogo;
        this.coordenadorClaiAssinatura = coordenadorClai;
    }

    public void arquivar(String motivo, LocalDateTime data) {
        this.arquivado = true;
        this.dataArquivamento = data;
        this.motivoArquivamento = motivo;
    }

    public void desarquivar() {
        this.arquivado = false;
        this.dataArquivamento = null;
        this.motivoArquivamento = null;
    }

    public void trancar(String justificativa, LocalDateTime data) {
        this.trancado = true;
        this.dataTrancamento = data;
        this.justificativaTrancamento = justificativa;
    }

    public Integer getIdEstudoCaso() { return idEstudoCaso; }
    public Estudante getEstudante() { return estudante; }
    public Profissional getProfissionalResponsavel() { return profissionalResponsavel; }
    public Profissional getPsicopedagogoAssinatura() { return psicopedagogoAssinatura; }
    public Profissional getCoordenadorClaiAssinatura() { return coordenadorClaiAssinatura; }
    public String getPeriodoLetivo() { return periodoLetivo; }
    public String getDatasAtendimentoAnamnese() { return datasAtendimentoAnamnese; }
    public String getOrigemEncaminhamento() { return origemEncaminhamento; }
    public String getOrigemEncaminhamentoOutro() { return origemEncaminhamentoOutro; }
    public String getMotivoPrincipal() { return motivoPrincipal; }
    public String getDemandaEstudante() { return demandaEstudante; }
    public String getDemandaFamiliaResponsavel() { return demandaFamiliaResponsavel; }
    public String getDemandaEquipeEscolar() { return demandaEquipeEscolar; }
    public String getDeficienciaNecessidadeInformada() { return deficienciaNecessidadeInformada; }
    public String getDiagnosticos() { return diagnosticos; }
    public String getDocsComprobatoriosFlagQuais() { return docsComprobatoriosFlagQuais; }
    public String getDataProfissionalDocs() { return dataProfissionalDocs; }
    public String getCondicaoAssociadaFlagQuais() { return condicaoAssociadaFlagQuais; }
    public String getMedicacaoContinuaFlagQuais() { return medicacaoContinuaFlagQuais; }
    public String getEncaminhamentosAnteriores() { return encaminhamentosAnteriores; }
    public String getServicosApoioAtuaisAnteriores() { return servicosApoioAtuaisAnteriores; }
    public String getHistoricoEscolar() { return historicoEscolar; }
    public String getExperienciasEscolaresPositivas() { return experienciasEscolaresPositivas; }
    public String getExperienciasNegativasBarreiras() { return experienciasNegativasBarreiras; }
    public String getAdaptacoesRecursosUtilizadosResultados() { return adaptacoesRecursosUtilizadosResultados; }
    public String getObjetivosConhecimentosConsolidados() { return objetivosConhecimentosConsolidados; }
    public String getAreasDisciplinasMaiorFacilidade() { return areasDisciplinasMaiorFacilidade; }
    public String getAreasDisciplinasMaiorDificuldade() { return areasDisciplinasMaiorDificuldade; }
    public String getComunicacaoCompreensaoOrientacoes() { return comunicacaoCompreensaoOrientacoes; }
    public String getLeituraEscritaLinguagem() { return leituraEscritaLinguagem; }
    public String getRaciocinioLogicoMatematico() { return raciocinioLogicoMatematico; }
    public String getAtencaoMemoriaFuncoesExecutivas() { return atencaoMemoriaFuncoesExecutivas; }
    public String getOrganizacaoPlanejamentoTarefas() { return organizacaoPlanejamentoTarefas; }
    public String getInteracaoSocialParticipacaoSala() { return interacaoSocialParticipacaoSala; }
    public String getAspectosSensoriaisRelevantes() { return aspectosSensoriaisRelevantes; }
    public String getMobilidadeAcessoFisicoTecnologias() { return mobilidadeAcessoFisicoTecnologias; }
    public String getAutonomiaContextoFamiliar() { return autonomiaContextoFamiliar; }
    public String getAutonomiaContextoEscolar() { return autonomiaContextoEscolar; }
    public String getEstrategiasFavorecemAprendizagem() { return estrategiasFavorecemAprendizagem; }
    public String getSituacoesDificultamDesorganizamAprendizagem() { return situacoesDificultamDesorganizamAprendizagem; }
    public String getRelacaoCursoExpectativas() { return relacaoCursoExpectativas; }
    public String getRedeApoioFamiliarSocial() { return redeApoioFamiliarSocial; }
    public String getConflitosFatoresPsicossociais() { return conflitosFatoresPsicossociais; }
    public String getObservacoesFrequenciaRotinaPermanencia() { return observacoesFrequenciaRotinaPermanencia; }
    public String getPotencialidadesAcademicas() { return potencialidadesAcademicas; }
    public String getInteressesHabilidades() { return interessesHabilidades; }
    public String getFormasPreferenciaisAprender() { return formasPreferenciaisAprender; }
    public String getRecursosPessoaisTecnologicos() { return recursosPessoaisTecnologicos; }
    public String getSinteseAIdentificacaoNecessidades() { return sinteseAIdentificacaoNecessidades; }
    public String getSinteseBAvancosObjetivosAlcancados() { return sinteseBAvancosObjetivosAlcancados; }
    public String getSinteseCDificuldadesBarreirasEducacionais() { return sinteseCDificuldadesBarreirasEducacionais; }
    public String getSinteseDPotencialidadesCondicoesFacilitadoras() { return sinteseDPotencialidadesCondicoesFacilitadoras; }
    public String getSinteseEPrincipaisDemandasIdentificadas() { return sinteseEPrincipaisDemandasIdentificadas; }
    public String getChecklistAcessibilidadeAmbiente() { return checklistAcessibilidadeAmbiente; }
    public String getChecklistComunicacaoMateriais() { return checklistComunicacaoMateriais; }
    public String getChecklistMetodologia() { return checklistMetodologia; }
    public String getChecklistAvaliacao() { return checklistAvaliacao; }
    public String getChecklistCurriculo() { return checklistCurriculo; }
    public String getChecklistApoiosInstitucionais() { return checklistApoiosInstitucionais; }
    public String getApoiosExternosEncaminhamentos() { return apoiosExternosEncaminhamentos; }
    public String getAssinaturaPsicopedagogo() { return assinaturaPsicopedagogo; }
    public String getAssinaturaCoordenadorClai() { return assinaturaCoordenadorClai; }
    public LocalDate getDataFechamento() { return dataFechamento; }
    public boolean isArquivado() { return arquivado; }
    public LocalDateTime getDataArquivamento() { return dataArquivamento; }
    public String getMotivoArquivamento() { return motivoArquivamento; }
    public boolean isTrancado() { return trancado; }
    public LocalDateTime getDataTrancamento() { return dataTrancamento; }
    public String getJustificativaTrancamento() { return justificativaTrancamento; }
}
