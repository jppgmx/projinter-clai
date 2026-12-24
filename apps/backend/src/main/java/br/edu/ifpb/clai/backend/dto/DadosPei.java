package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.Pei;
import jakarta.validation.constraints.Size;

public record DadosPei(
        @Size(max = 10000) String historico,
        @Size(max = 10000) String necessidadesEspecificas,
        @Size(max = 10000) String conhecimentosHabilidadesInteresses,
        @Size(max = 10000) String dificuldadesApresentadas,
        @Size(max = 10000) String propostasAdaptacoes) {

    public static DadosPei de(Pei pei) {
        return new DadosPei(pei.getHistorico(), pei.getNecessidadesEspecificas(),
                pei.getConhecimentosHabilidadesInteresses(), pei.getDificuldadesApresentadas(),
                pei.getPropostasAdaptacoes());
    }
}
