package br.edu.ifpb.clai.backend.entidade;

import jakarta.persistence.*;

@Entity
@Table(name = "setor")
public class Setor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_setor")
    private Integer idSetor;

    @Column(name = "sigla_nome", nullable = false, length = 100)
    private String siglaNome;

    @Column(name = "sigla_nome_outro", length = 150)
    private String siglaNomeOutro;

    @Column(name = "campus", nullable = false, length = 150)
    private String campus = "IFPB - Campus Cajazeiras";

    protected Setor() {
    }

    public Setor(String siglaNome, String siglaNomeOutro, String campus) {
        this.siglaNome = siglaNome;
        this.siglaNomeOutro = siglaNomeOutro;
        if (campus != null && !campus.isBlank()) {
            this.campus = campus;
        }
    }

    public Integer getIdSetor() { return idSetor; }
    public String getSiglaNome() { return siglaNome; }
    public String getSiglaNomeOutro() { return siglaNomeOutro; }
    public String getCampus() { return campus; }
}
