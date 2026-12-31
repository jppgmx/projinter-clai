package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "rai")
public class Rai {
    public enum Relacionamento {
        AFETIVO, AGRESSIVO, SOCIALIZADO, ANTISSOCIAL, OUTROS
    }

    public enum Cognitiva {
        FOCO, MEMORIA, ATENCAO, COMPREENSAO_GERAL, CRIATIVIDADE, RESPONSABILIDADES_SOCIAIS, OUTROS
    }

    public enum Socioemocional {
        EMPATIA, AUTOESTIMA, ETICA, AUTOCONHECIMENTO, CONFIANCA, COMPROMISSO, AUTONOMIA, CRIATIVIDADE, PACIENCIA, OUTROS
    }

    public enum NivelAprendizado { SATISFATORIO, BOM, OTIMO }

    @Embeddable
    public record Habilidade(
            @Column(name = "habilidade_desenvolvida", columnDefinition = "text", nullable = false) String habilidadeDesenvolvida,
            @Enumerated(EnumType.STRING) @Column(name = "nivel_aprendizado", length = 20, nullable = false) NivelAprendizado nivelAprendizado,
            @Column(columnDefinition = "text") String observacoes) {}

    @Embeddable
    public record Conteudo(
            @Column(name = "relacionamento_outros") String relacionamentoOutros,
            @Column(name = "relacionamento_comentario", columnDefinition = "text") String relacionamentoComentario,
            @Column(name = "cognitiva_outros") String cognitivaOutros,
            @Column(name = "cognitiva_comentario", columnDefinition = "text") String cognitivaComentario,
            @Column(name = "socioemocional_outros") String socioemocionalOutros,
            @Column(name = "socioemocional_comentario", columnDefinition = "text") String socioemocionalComentario,
            @Column(name = "avancos_gerais", columnDefinition = "text") String avancosGerais,
            @Column(name = "dificuldades_aprendizagem", columnDefinition = "text") String dificuldadesAprendizagem,
            @Column(name = "fatores_externos", columnDefinition = "text") String fatoresExternos,
            @Column(columnDefinition = "text") String parecer,
            @Column(name = "data_relatorio") LocalDate dataRelatorio) {}

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_rai")
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_id_pea", nullable = false, unique = true, updatable = false)
    private Pea pea;

    @Embedded
    private Conteudo conteudo;

    @ElementCollection
    @CollectionTable(name = "rai_relacionamento", joinColumns = @JoinColumn(name = "fk_id_rai"))
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", length = 50, nullable = false)
    private Set<Relacionamento> relacionamento = new HashSet<>();

    @ElementCollection
    @CollectionTable(name = "rai_cognitiva", joinColumns = @JoinColumn(name = "fk_id_rai"))
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", length = 50, nullable = false)
    private Set<Cognitiva> habilidadesCognitivas = new HashSet<>();

    @ElementCollection
    @CollectionTable(name = "rai_socioemocional", joinColumns = @JoinColumn(name = "fk_id_rai"))
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", length = 50, nullable = false)
    private Set<Socioemocional> habilidadesSocioemocionais = new HashSet<>();

    @ElementCollection
    @CollectionTable(name = "rai_habilidade_desenvolvida", joinColumns = @JoinColumn(name = "fk_id_rai"))
    @OrderColumn(name = "ordem")
    private List<Habilidade> habilidades = new ArrayList<>();

    @Column(nullable = false)
    private boolean ativo = true;

    @Version
    private long versao;

    protected Rai() {}

    public Rai(Pea pea) {
        this.pea = pea;
    }

    public void atualizar(Conteudo conteudo, Set<Relacionamento> relacionamentos, Set<Cognitiva> cognitivas,
                          Set<Socioemocional> socioemocionais, List<Habilidade> desenvolvidas) {
        this.conteudo = conteudo;
        relacionamento.clear();
        relacionamento.addAll(relacionamentos);
        habilidadesCognitivas.clear();
        habilidadesCognitivas.addAll(cognitivas);
        habilidadesSocioemocionais.clear();
        habilidadesSocioemocionais.addAll(socioemocionais);
        habilidades.clear();
        habilidades.addAll(desenvolvidas);
    }

    public UUID getId() { return id; }
    public Pea getPea() { return pea; }
    public Conteudo getConteudo() { return conteudo; }
    public Set<Relacionamento> getRelacionamento() { return Set.copyOf(relacionamento); }
    public Set<Cognitiva> getHabilidadesCognitivas() { return Set.copyOf(habilidadesCognitivas); }
    public Set<Socioemocional> getHabilidadesSocioemocionais() { return Set.copyOf(habilidadesSocioemocionais); }
    public List<Habilidade> getHabilidades() { return List.copyOf(habilidades); }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
}
