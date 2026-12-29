package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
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
@Table(name = "pea")
public class Pea {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_pea")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_id_pei", updatable = false)
    private Pei pei;

    @Embedded
    private ConteudoPea conteudo;

    @Column(nullable = false)
    private boolean ativo = true;

    @Version
    private long versao;

    protected Pea() {}

    public Pea(Pei pei, ConteudoPea conteudo) {
        this.pei = pei;
        this.conteudo = conteudo;
    }

    public UUID getId() { return id; }
    public Pei getPei() { return pei; }
    public ConteudoPea getConteudo() { return conteudo; }
    public void atualizar(ConteudoPea conteudo) { this.conteudo = conteudo; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
}
