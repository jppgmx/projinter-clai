package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "vinculo_estudante")
public class VinculoEstudante {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false, updatable = false)
    private Long usuarioId;

    @Column(name = "matricula_estudante", length = 30, nullable = false, updatable = false)
    private String matriculaEstudante;

    protected VinculoEstudante() {}

    public VinculoEstudante(long usuarioId, String matriculaEstudante) {
        this.usuarioId = usuarioId;
        this.matriculaEstudante = matriculaEstudante;
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public String getMatriculaEstudante() { return matriculaEstudante; }
}
