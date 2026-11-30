package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Curso;

public record CursoEstudante(Integer idCurso, String nomeCurso) {
    public static CursoEstudante de(Curso curso) {
        return new CursoEstudante(curso.getIdCurso(), curso.getNomeCurso());
    }
}
