package br.edu.ifpb.clai.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.LocalDate;

@Embeddable
public record ConteudoPea(
        @Column(name = "componente_curricular", nullable = false, length = 200) String componenteCurricular,
        @Column(name = "semestre_ano", nullable = false, length = 6) String semestreAno,
        @Column(nullable = false) String docente,
        @Column(name = "objetivo_geral", nullable = false, columnDefinition = "text") String objetivoGeral,
        @Column(name = "objetivos_especificos", nullable = false, columnDefinition = "text") String objetivosEspecificos,
        @Column(name = "conteudos_programaticos", nullable = false, columnDefinition = "text") String conteudosProgramaticos,
        @Column(nullable = false, columnDefinition = "text") String metodologia,
        @Column(nullable = false, columnDefinition = "text") String avaliacao,
        @Column(name = "bibliografia_basica", nullable = false, columnDefinition = "text") String bibliografiaBasica,
        @Column(name = "bibliografia_complementar", columnDefinition = "text") String bibliografiaComplementar,
        @Column(name = "assinatura_docente") String assinaturaDocente,
        @Column(name = "data_assinatura") LocalDate dataAssinatura) {
}
