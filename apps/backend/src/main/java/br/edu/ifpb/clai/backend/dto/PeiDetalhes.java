package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Pei;
import java.util.UUID;

public record PeiDetalhes(UUID idPei, String matriculaEstudante, String nomeEstudante,
                          String nomeCurso, String periodoLetivo, boolean ativo, DadosPei dados) {
    public static PeiDetalhes de(Pei pei) {
        var estudante = pei.getEstudante();
        return new PeiDetalhes(pei.getId(), estudante.getMatricula(), estudante.getNomeEstudante(),
                estudante.getCurso().getNomeCurso(), pei.getPeriodoLetivo(), pei.isAtivo(), DadosPei.de(pei));
    }
}
