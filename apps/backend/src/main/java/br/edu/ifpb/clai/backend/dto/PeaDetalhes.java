package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Pea;
import java.util.UUID;

public record PeaDetalhes(UUID idPea, UUID idPei, String matriculaEstudante, String nomeEstudante,
                          String nomeCurso, boolean peiAtivo, boolean ativo, DadosPea dados) {
    public static PeaDetalhes de(Pea pea) {
        var pei = pea.getPei();
        var estudante = pei.getEstudante();
        return new PeaDetalhes(pea.getId(), pei.getId(), estudante.getMatricula(), estudante.getNomeEstudante(),
                estudante.getCurso().getNomeCurso(), pei.isAtivo(), pea.isAtivo(), DadosPea.de(pea.getConteudo()));
    }
}
