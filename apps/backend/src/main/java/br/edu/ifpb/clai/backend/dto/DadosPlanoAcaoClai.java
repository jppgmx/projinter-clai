package br.edu.ifpb.clai.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DadosPlanoAcaoClai(
        @NotBlank @Size(max = 20) String periodoLetivo,
        @NotBlank String comorbidadeRelevanteFlagQuais,
        @NotBlank String medicacaoContinuaFlagQuais,
        @NotBlank String frequentaServicosApoioFlagQuais,
        @NotBlank String apresentouDocsComprobatoriosFlagQuais,
        @NotBlank String identificacaoNecessidadesConsideracoes,
        @NotBlank String relatoAvancosDificuldadesPotencialidades,
        @NotBlank String principaisDemandasCaso,
        @NotBlank String propostasIniciaisIntervencao,
        String assinaturaCoordenadorClai) {
}
