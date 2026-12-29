package br.edu.ifpb.clai.backend.dto;

import java.util.UUID;

public record ResumoPea(UUID idPea, UUID idPei, String matriculaEstudante, String nomeEstudante,
                        String nomeCurso, String componenteCurricular, String semestreAno,
                        String docente, boolean peiAtivo, boolean ativo) {
}
