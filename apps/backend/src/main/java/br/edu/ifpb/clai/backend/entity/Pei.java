package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.util.UUID;

@Entity
@Table(name = "pei")
public class Pei {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_pei")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_matricula_estudante", updatable = false)
    private Estudante estudante;

    @Column(name = "periodo_letivo", nullable = false, length = 20, updatable = false)
    private String periodoLetivo;

    @Column(columnDefinition = "text")
    private String historico;

    @Column(name = "necessidades_especificas", columnDefinition = "text")
    private String necessidadesEspecificas;

    @Column(name = "conhecimentos_habilidades_interesses", columnDefinition = "text")
    private String conhecimentosHabilidadesInteresses;

    @Column(name = "dificuldades_apresentadas", columnDefinition = "text")
    private String dificuldadesApresentadas;

    @Column(name = "propostas_adaptacoes", columnDefinition = "text")
    private String propostasAdaptacoes;

    @Column(nullable = false)
    private boolean ativo;

    @Version
    private long versao;

    protected Pei() {}

    public Pei(Estudante estudante, String periodoLetivo, boolean ativo) {
        this.estudante = estudante;
        this.periodoLetivo = periodoLetivo;
        this.ativo = ativo;
    }

    public void atualizar(String historico, String necessidades, String habilidades,
                          String dificuldades, String adaptacoes) {
        if (historico != null) this.historico = historico.strip();
        if (necessidades != null) necessidadesEspecificas = necessidades.strip();
        if (habilidades != null) conhecimentosHabilidadesInteresses = habilidades.strip();
        if (dificuldades != null) dificuldadesApresentadas = dificuldades.strip();
        if (adaptacoes != null) propostasAdaptacoes = adaptacoes.strip();
    }

    public UUID getId() { return id; }
    public Estudante getEstudante() { return estudante; }
    public String getPeriodoLetivo() { return periodoLetivo; }
    public String getHistorico() { return historico; }
    public String getNecessidadesEspecificas() { return necessidadesEspecificas; }
    public String getConhecimentosHabilidadesInteresses() { return conhecimentosHabilidadesInteresses; }
    public String getDificuldadesApresentadas() { return dificuldadesApresentadas; }
    public String getPropostasAdaptacoes() { return propostasAdaptacoes; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
}
