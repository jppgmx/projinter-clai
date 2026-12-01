package br.edu.ifpb.clai.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CriacaoPlanoAcaoClai(
        @NotNull @Positive Integer idEstudoCaso,
        @NotNull @Valid DadosPlanoAcaoClai dados) {
}
