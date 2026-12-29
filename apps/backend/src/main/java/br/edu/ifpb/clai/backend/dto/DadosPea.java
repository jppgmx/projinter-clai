package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.ConteudoPea;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record DadosPea(
        @NotBlank @Size(max = 200) String componenteCurricular,
        @NotBlank
        @Pattern(regexp = "(19[0-9]{2}|20[0-9]{2}|2100)[.][12]",
                message = "Informe o semestre no formato AAAA.1 ou AAAA.2, entre 1900 e 2100.")
        String semestreAno,
        @NotBlank @Size(max = 255) String docente,
        @NotBlank @Size(max = 10000) String objetivoGeral,
        @NotBlank @Size(max = 10000) String objetivosEspecificos,
        @NotBlank @Size(max = 10000) String conteudosProgramaticos,
        @NotBlank @Size(max = 10000) String metodologia,
        @NotBlank @Size(max = 10000) String avaliacao,
        @NotBlank @Size(max = 10000) String bibliografiaBasica,
        @Size(max = 10000) String bibliografiaComplementar,
        @Size(max = 255) String assinaturaDocente,
        LocalDate dataAssinatura) {

    public DadosPea {
        if (semestreAno != null) semestreAno = semestreAno.strip();
    }

    public ConteudoPea paraConteudo() {
        if (dataAssinatura != null && (dataAssinatura.getYear() < 1900 || dataAssinatura.getYear() > 2100)) {
            throw new IllegalArgumentException("O ano da assinatura deve estar entre 1900 e 2100.");
        }
        return new ConteudoPea(componenteCurricular.strip(), semestreAno, docente.strip(), objetivoGeral.strip(),
                objetivosEspecificos.strip(), conteudosProgramaticos.strip(), metodologia.strip(), avaliacao.strip(),
                bibliografiaBasica.strip(), opcional(bibliografiaComplementar), opcional(assinaturaDocente), dataAssinatura);
    }

    private static String opcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    public static DadosPea de(ConteudoPea conteudo) {
        return new DadosPea(conteudo.componenteCurricular(), conteudo.semestreAno(), conteudo.docente(),
                conteudo.objetivoGeral(), conteudo.objetivosEspecificos(), conteudo.conteudosProgramaticos(),
                conteudo.metodologia(), conteudo.avaliacao(), conteudo.bibliografiaBasica(),
                conteudo.bibliografiaComplementar(), conteudo.assinaturaDocente(), conteudo.dataAssinatura());
    }
}
