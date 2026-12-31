package br.edu.ifpb.clai.backend.dto;

import java.time.LocalDate;
import java.util.UUID;

public record ResumoRai(UUID idRai, UUID idPea, UUID idPei, String matriculaEstudante, String nomeEstudante,
                        String componenteCurricular, String semestreAno, LocalDate dataRelatorio,
                        boolean peiAtivo, boolean peaAtivo, boolean ativo) {
}
