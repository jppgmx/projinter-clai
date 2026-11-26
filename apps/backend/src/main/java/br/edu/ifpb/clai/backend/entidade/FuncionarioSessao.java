package br.edu.ifpb.clai.backend.entidade;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "funcionario_sessao")
public class FuncionarioSessao {
    @Id
    @Column(name = "jti", nullable = false, length = 36)
    private String jti;

    @Column(name = "matricula", nullable = false, length = 30)
    private String matricula;

    @Column(name = "criada_em", nullable = false)
    private Instant criadaEm;

    @Column(name = "revogada_em")
    private Instant revogadaEm;

    protected FuncionarioSessao() {
    }

    public FuncionarioSessao(String jti, String matricula, Instant criadaEm) {
        this.jti = jti;
        this.matricula = matricula;
        this.criadaEm = criadaEm;
    }

    public void revogar(Instant instante) {
        this.revogadaEm = instante;
    }

    public boolean estaAtiva() {
        return revogadaEm == null;
    }

    public String getJti() { return jti; }
    public String getMatricula() { return matricula; }
    public Instant getCriadaEm() { return criadaEm; }
    public Instant getRevogadaEm() { return revogadaEm; }
}
