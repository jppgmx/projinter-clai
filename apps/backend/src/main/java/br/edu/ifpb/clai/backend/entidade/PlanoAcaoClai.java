package br.edu.ifpb.clai.backend.entidade;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "plano_acao_clai")
public class PlanoAcaoClai {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_plano_acao")
    private Integer idPlanoAcao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_matricula_estudante", nullable = false)
    private Estudante estudante;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_id_estudo_caso", nullable = false)
    private EstudoCaso estudoCaso;

    @Column(name = "periodo_letivo", nullable = false, length = 20)
    private String periodoLetivo;

    @Column(name = "comorbidade_relevante_flag_quais", nullable = false, columnDefinition = "text")
    private String comorbidadeRelevanteFlagQuais;

    @Column(name = "medicacao_continua_flag_quais", nullable = false, columnDefinition = "text")
    private String medicacaoContinuaFlagQuais;

    @Column(name = "frequenta_servicos_apoio_flag_quais", nullable = false, columnDefinition = "text")
    private String frequentaServicosApoioFlagQuais;

    @Column(name = "apresentou_docs_comprobatorios_flag_quais", nullable = false, columnDefinition = "text")
    private String apresentouDocsComprobatoriosFlagQuais;

    @Column(name = "identificacao_necessidades_consideracoes", nullable = false, columnDefinition = "text")
    private String identificacaoNecessidadesConsideracoes;

    @Column(name = "relato_avancos_dificuldades_potencialidades", nullable = false, columnDefinition = "text")
    private String relatoAvancosDificuldadesPotencialidades;

    @Column(name = "principais_demandas_caso", nullable = false, columnDefinition = "text")
    private String principaisDemandasCaso;

    @Column(name = "propostas_iniciais_intervencao", nullable = false, columnDefinition = "text")
    private String propostasIniciaisIntervencao;

    @Column(name = "assinatura_coordenador_clai", columnDefinition = "text")
    private String assinaturaCoordenadorClai;

    @Column(name = "data_emissao", nullable = false)
    private LocalDate dataEmissao = LocalDate.now();

    protected PlanoAcaoClai() {
    }

    public PlanoAcaoClai(Estudante estudante, EstudoCaso estudoCaso, String periodoLetivo,
                         String comorbidadeRelevanteFlagQuais, String medicacaoContinuaFlagQuais,
                         String frequentaServicosApoioFlagQuais, String apresentouDocsComprobatoriosFlagQuais,
                         String identificacaoNecessidadesConsideracoes, String relatoAvancosDificuldadesPotencialidades,
                         String principaisDemandasCaso, String propostasIniciaisIntervencao,
                         String assinaturaCoordenadorClai) {
        this.estudante = estudante;
        this.estudoCaso = estudoCaso;
        this.periodoLetivo = periodoLetivo;
        this.comorbidadeRelevanteFlagQuais = comorbidadeRelevanteFlagQuais;
        this.medicacaoContinuaFlagQuais = medicacaoContinuaFlagQuais;
        this.frequentaServicosApoioFlagQuais = frequentaServicosApoioFlagQuais;
        this.apresentouDocsComprobatoriosFlagQuais = apresentouDocsComprobatoriosFlagQuais;
        this.identificacaoNecessidadesConsideracoes = identificacaoNecessidadesConsideracoes;
        this.relatoAvancosDificuldadesPotencialidades = relatoAvancosDificuldadesPotencialidades;
        this.principaisDemandasCaso = principaisDemandasCaso;
        this.propostasIniciaisIntervencao = propostasIniciaisIntervencao;
        this.assinaturaCoordenadorClai = assinaturaCoordenadorClai;
        this.dataEmissao = LocalDate.now();
    }

    public void atualizar(String periodoLetivo, String comorbidadeRelevanteFlagQuais,
                          String medicacaoContinuaFlagQuais, String frequentaServicosApoioFlagQuais,
                          String apresentouDocsComprobatoriosFlagQuais, String identificacaoNecessidadesConsideracoes,
                          String relatoAvancosDificuldadesPotencialidades, String principaisDemandasCaso,
                          String propostasIniciaisIntervencao, String assinaturaCoordenadorClai) {
        this.periodoLetivo = periodoLetivo;
        this.comorbidadeRelevanteFlagQuais = comorbidadeRelevanteFlagQuais;
        this.medicacaoContinuaFlagQuais = medicacaoContinuaFlagQuais;
        this.frequentaServicosApoioFlagQuais = frequentaServicosApoioFlagQuais;
        this.apresentouDocsComprobatoriosFlagQuais = apresentouDocsComprobatoriosFlagQuais;
        this.identificacaoNecessidadesConsideracoes = identificacaoNecessidadesConsideracoes;
        this.relatoAvancosDificuldadesPotencialidades = relatoAvancosDificuldadesPotencialidades;
        this.principaisDemandasCaso = principaisDemandasCaso;
        this.propostasIniciaisIntervencao = propostasIniciaisIntervencao;
        this.assinaturaCoordenadorClai = assinaturaCoordenadorClai;
    }

    public Integer getIdPlanoAcao() { return idPlanoAcao; }
    public Estudante getEstudante() { return estudante; }
    public EstudoCaso getEstudoCaso() { return estudoCaso; }
    public String getPeriodoLetivo() { return periodoLetivo; }
    public String getComorbidadeRelevanteFlagQuais() { return comorbidadeRelevanteFlagQuais; }
    public String getMedicacaoContinuaFlagQuais() { return medicacaoContinuaFlagQuais; }
    public String getFrequentaServicosApoioFlagQuais() { return frequentaServicosApoioFlagQuais; }
    public String getApresentouDocsComprobatoriosFlagQuais() { return apresentouDocsComprobatoriosFlagQuais; }
    public String getIdentificacaoNecessidadesConsideracoes() { return identificacaoNecessidadesConsideracoes; }
    public String getRelatoAvancosDificuldadesPotencialidades() { return relatoAvancosDificuldadesPotencialidades; }
    public String getPrincipaisDemandasCaso() { return principaisDemandasCaso; }
    public String getPropostasIniciaisIntervencao() { return propostasIniciaisIntervencao; }
    public String getAssinaturaCoordenadorClai() { return assinaturaCoordenadorClai; }
    public LocalDate getDataEmissao() { return dataEmissao; }
}
