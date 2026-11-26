package br.edu.ifpb.clai.backend.entidade;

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

    @Column(name = "role", nullable = false, length = 5)
    private String role;

    @Column(name = "papeis_setoriais", nullable = false, columnDefinition = "text[]")
    private String[] papeisSetoriais;

    protected FuncionarioConta() {
    }

    public FuncionarioConta(String matricula, String senhaHash, String role, List<String> papeisSetoriais) {
        this.matricula = matricula;
        this.senhaHash = senhaHash;
        this.role = role;
        this.papeisSetoriais = papeisSetoriais == null ? new String[0] : papeisSetoriais.toArray(String[]::new);
    }

    public Long getId() { return id; }
    public String getMatricula() { return matricula; }
    public String getSenhaHash() { return senhaHash; }
    public String getRole() { return role; }
    public List<String> getPapeisSetoriais() {
        return papeisSetoriais == null ? List.of() : List.of(papeisSetoriais);
    }
}
