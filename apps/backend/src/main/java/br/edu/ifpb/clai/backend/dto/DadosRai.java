package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Rai;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record DadosRai(
        @Valid Aspecto<Rai.Relacionamento> relacionamento,
        @Valid Aspecto<Rai.Cognitiva> habilidadesCognitivas,
        @Valid Aspecto<Rai.Socioemocional> habilidadesSocioemocionais,
        @Size(max = 10000) String avancosGerais,
        @Size(max = 10000) String dificuldadesAprendizagem,
        @Size(max = 10000) String fatoresExternos,
        List<@NotNull @Valid Habilidade> habilidadesDesenvolvidas,
        @Size(max = 10000) String parecer,
        @PastOrPresent(message = "A data do relatório não pode ser futura.") LocalDate dataRelatorio) {

    public record Aspecto<T extends Enum<T>>(
            Set<@NotNull T> tipos,
            @Size(max = 255) String outros,
            @Size(max = 10000) String comentario) {
        public Aspecto {
            tipos = tipos == null ? Set.of() : tipos;
            outros = limpar(outros);
            comentario = limpar(comentario);
        }

        @JsonIgnore
        @AssertTrue(message = "Descreva o aspecto ao selecionar Outros.")
        public boolean isOutrosDescrito() {
            return outros != null || tipos.stream().noneMatch(tipo -> tipo != null && tipo.name().equals("OUTROS"));
        }
    }

    public record Habilidade(
            @NotBlank @Size(max = 10000) String habilidadeDesenvolvida,
            @NotNull Rai.NivelAprendizado nivelAprendizado,
            @Size(max = 10000) String observacoes) {
        public Habilidade {
            habilidadeDesenvolvida = limpar(habilidadeDesenvolvida);
            observacoes = limpar(observacoes);
        }
    }

    public DadosRai {
        if (relacionamento == null) relacionamento = new Aspecto<>(null, null, null);
        if (habilidadesCognitivas == null) habilidadesCognitivas = new Aspecto<>(null, null, null);
        if (habilidadesSocioemocionais == null) habilidadesSocioemocionais = new Aspecto<>(null, null, null);
        if (habilidadesDesenvolvidas == null) habilidadesDesenvolvidas = List.of();
        avancosGerais = limpar(avancosGerais);
        dificuldadesAprendizagem = limpar(dificuldadesAprendizagem);
        fatoresExternos = limpar(fatoresExternos);
        parecer = limpar(parecer);
    }

    private static String limpar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    public void aplicarEm(Rai rai) {
        var conteudo = new Rai.Conteudo(relacionamento.outros(), relacionamento.comentario(),
                habilidadesCognitivas.outros(), habilidadesCognitivas.comentario(),
                habilidadesSocioemocionais.outros(), habilidadesSocioemocionais.comentario(),
                avancosGerais, dificuldadesAprendizagem, fatoresExternos, parecer, dataRelatorio);
        var habilidades = habilidadesDesenvolvidas.stream()
                .map(h -> new Rai.Habilidade(h.habilidadeDesenvolvida(), h.nivelAprendizado(), h.observacoes()))
                .toList();
        rai.atualizar(conteudo, relacionamento.tipos(), habilidadesCognitivas.tipos(),
                habilidadesSocioemocionais.tipos(), habilidades);
    }

    public static DadosRai de(Rai rai) {
        var c = rai.getConteudo();
        var habilidades = rai.getHabilidades().stream()
                .map(h -> new Habilidade(h.habilidadeDesenvolvida(), h.nivelAprendizado(), h.observacoes()))
                .toList();
        return new DadosRai(
                new Aspecto<>(rai.getRelacionamento(), c == null ? null : c.relacionamentoOutros(),
                        c == null ? null : c.relacionamentoComentario()),
                new Aspecto<>(rai.getHabilidadesCognitivas(), c == null ? null : c.cognitivaOutros(),
                        c == null ? null : c.cognitivaComentario()),
                new Aspecto<>(rai.getHabilidadesSocioemocionais(), c == null ? null : c.socioemocionalOutros(),
                        c == null ? null : c.socioemocionalComentario()),
                c == null ? null : c.avancosGerais(), c == null ? null : c.dificuldadesAprendizagem(),
                c == null ? null : c.fatoresExternos(), habilidades, c == null ? null : c.parecer(),
                c == null ? null : c.dataRelatorio());
    }
}
