package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Rai;
import java.util.UUID;

public record RaiDetalhes(UUID idRai, UUID idPea, UUID idPei, String matriculaEstudante, String nomeEstudante,
                          String nomeCurso, String componenteCurricular, String semestreAno, String docente,
                          boolean peiAtivo, boolean peaAtivo, boolean ativo, DadosRai dados) {
    public static RaiDetalhes de(Rai rai) {
        var pea = rai.getPea();
        var pei = pea.getPei();
        var estudante = pei.getEstudante();
        var plano = pea.getConteudo();
        return new RaiDetalhes(rai.getId(), pea.getId(), pei.getId(), estudante.getMatricula(),
                estudante.getNomeEstudante(), estudante.getCurso().getNomeCurso(), plano.componenteCurricular(),
                plano.semestreAno(), plano.docente(), pei.isAtivo(), pea.isAtivo(), rai.isAtivo(), DadosRai.de(rai));
    }
}
