package br.edu.ifpb.clai.backend.entidade;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "curso")
public class Curso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_curso")
    private Integer idCurso;

    @Column(name = "nome_curso", nullable = false, unique = true, length = 150)
    private String nomeCurso;

    protected Curso() {
    }

    public Curso(String nomeCurso) {
        this.nomeCurso = nomeCurso;
    }

    public Curso(Integer idCurso, String nomeCurso) {
        this.idCurso = idCurso;
        this.nomeCurso = nomeCurso;
    }

    public void atualizarNome(String nomeCurso) {
        this.nomeCurso = nomeCurso;
    }

    public Integer getIdCurso() { return idCurso; }
    public String getNomeCurso() { return nomeCurso; }
}
