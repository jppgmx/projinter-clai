package br.edu.ifpb.clai.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CriacaoPei(
        @NotBlank @Size(max = 30) String matriculaEstudante,
        @NotBlank @Size(max = 20) String periodoLetivo,
        Boolean ativo,
        @NotNull @Valid DadosPei dados) {
}
