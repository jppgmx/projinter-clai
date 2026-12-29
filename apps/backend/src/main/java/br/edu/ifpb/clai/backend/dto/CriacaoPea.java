package br.edu.ifpb.clai.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CriacaoPea(
        @NotBlank @Size(max = 30) String matriculaEstudante,
        @NotNull UUID idPei,
        @NotNull @Valid DadosPea dados) {
}
