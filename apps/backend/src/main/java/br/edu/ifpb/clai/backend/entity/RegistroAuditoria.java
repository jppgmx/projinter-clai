package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "auditoria_alteracao")
public class RegistroAuditoria {
    public enum Acao {
        CRIAR, EDITAR, EXCLUIR, ATIVAR, DESATIVAR, ARQUIVAR, DESARQUIVAR, TRANCAR, REVOGAR_ACESSO
    }

    public enum Entidade {
        ESTUDANTE, ESTUDO_CASO, DOCUMENTO_MEDICO, PLANO_ACAO, PEI, PEA, RAI, USUARIO, VINCULO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(nullable = false, length = 100)
    private String responsavel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Acao acao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Entidade entidade;

    @Column(name = "entidade_id", nullable = false, length = 64)
    private String entidadeId;

    @Column(name = "registrado_em", nullable = false)
    private Instant registradoEm;

    protected RegistroAuditoria() {}

    public RegistroAuditoria(Long usuarioId, String responsavel, Acao acao, Entidade entidade, String entidadeId) {
        this.usuarioId = usuarioId;
        this.responsavel = responsavel;
        this.acao = acao;
        this.entidade = entidade;
        this.entidadeId = entidadeId;
        this.registradoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public String getResponsavel() { return responsavel; }
    public Acao getAcao() { return acao; }
    public Entidade getEntidade() { return entidade; }
    public String getEntidadeId() { return entidadeId; }
    public Instant getRegistradoEm() { return registradoEm; }
}
