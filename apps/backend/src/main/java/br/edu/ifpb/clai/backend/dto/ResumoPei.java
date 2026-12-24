package br.edu.ifpb.clai.backend.dto;

import java.util.UUID;

public record ResumoPei(UUID idPei, String matriculaEstudante, String nomeEstudante,
                        String nomeCurso, String periodoLetivo, boolean ativo) {
}
