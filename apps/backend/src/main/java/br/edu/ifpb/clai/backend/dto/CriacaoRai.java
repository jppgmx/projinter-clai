package br.edu.ifpb.clai.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CriacaoRai(
        @NotBlank @Size(max = 30) String matriculaEstudante,
        @NotNull UUID idPea,
        @NotNull @Valid DadosRai dados,
        Boolean ativo) {
    public CriacaoRai {
        if (Boolean.FALSE.equals(ativo)) {
            throw new IllegalArgumentException("O RAI deve ser criado ativo.");
        }
    }
}
