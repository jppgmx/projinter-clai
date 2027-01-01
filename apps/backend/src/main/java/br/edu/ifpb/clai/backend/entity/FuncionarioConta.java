package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "funcionario_conta")
public class FuncionarioConta {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "matricula", nullable = false, unique = true, length = 30)
    private String matricula;

    @Column(name = "senha_hash", nullable = false, length = 60)
    private String senhaHash;

    @Column(name = "role", nullable = false, length = 32)
    private String role;

    @Column(name = "papeis_setoriais", nullable = false, columnDefinition = "text[]")
    private String[] papeisSetoriais;

    @Column(length = 100)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "nivel_restricao", nullable = false, length = 24)
    private NivelRestricao nivelRestricao = NivelRestricao.ACESSO_FUNCIONAL;

    @Column(name = "autorizacao_saude", nullable = false)
    private boolean autorizacaoSaude;

    @Column(name = "acesso_ativo", nullable = false)
    private boolean acessoAtivo = true;

    @Column(nullable = false)
    private boolean excluida;

    protected FuncionarioConta() {
    }

    public FuncionarioConta(String matricula, String senhaHash, String role, List<String> papeisSetoriais) {
        this.matricula = matricula;
        this.senhaHash = senhaHash;
        this.role = role;
        this.papeisSetoriais = papeisSetoriais == null ? new String[0] : papeisSetoriais.toArray(String[]::new);
    }

    public void configurar(String nome, Perfil perfil, NivelRestricao nivel, boolean saude, List<String> papeis) {
        this.nome = nome.strip();
        this.role = perfil.name();
        this.nivelRestricao = nivel;
        this.autorizacaoSaude = saude;
        this.papeisSetoriais = papeis.stream().map(String::strip).distinct().toArray(String[]::new);
    }

    public void alterarSenha(String hash) { this.senhaHash = hash; }
    public void definirAcesso(boolean ativo) { this.acessoAtivo = ativo; }
    public void excluir() {
        acessoAtivo = false;
        excluida = true;
    }

    public String getNome() { return nome; }
    public NivelRestricao getNivelRestricao() { return nivelRestricao; }
    public boolean isAutorizacaoSaude() { return autorizacaoSaude; }
    public boolean isAcessoAtivo() { return acessoAtivo; }
    public Long getId() { return id; }
    public String getMatricula() { return matricula; }
    public String getSenhaHash() { return senhaHash; }
    public String getRole() { return role; }
    public List<String> getPapeisSetoriais() {
        return papeisSetoriais == null ? List.of() : List.of(papeisSetoriais);
    }
}
