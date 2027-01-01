package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.PlanoAcaoClai;
import java.time.LocalDate;

public record PlanoAcaoClaiDetalhes(
        Integer idPlanoAcao,
        String matriculaEstudante,
        Integer idEstudoCaso,
        LocalDate dataEmissao,
        String periodoLetivo,
        String comorbidadeRelevanteFlagQuais,
        String medicacaoContinuaFlagQuais,
        String frequentaServicosApoioFlagQuais,
        String apresentouDocsComprobatoriosFlagQuais,
        String identificacaoNecessidadesConsideracoes,
        String relatoAvancosDificuldadesPotencialidades,
        String principaisDemandasCaso,
        String propostasIniciaisIntervencao,
        String assinaturaCoordenadorClai) {

    public static PlanoAcaoClaiDetalhes de(PlanoAcaoClai plano) {
        return de(plano, true);
    }

    public static PlanoAcaoClaiDetalhes de(PlanoAcaoClai plano, boolean incluirDadosClinicos) {
        return new PlanoAcaoClaiDetalhes(
                plano.getIdPlanoAcao(), plano.getEstudante().getMatricula(),
                plano.getEstudoCaso().getIdEstudoCaso(), plano.getDataEmissao(),
                plano.getPeriodoLetivo(),
                incluirDadosClinicos ? plano.getComorbidadeRelevanteFlagQuais() : null,
                incluirDadosClinicos ? plano.getMedicacaoContinuaFlagQuais() : null,
                incluirDadosClinicos ? plano.getFrequentaServicosApoioFlagQuais() : null,
                incluirDadosClinicos ? plano.getApresentouDocsComprobatoriosFlagQuais() : null,
                plano.getIdentificacaoNecessidadesConsideracoes(),
                plano.getRelatoAvancosDificuldadesPotencialidades(), plano.getPrincipaisDemandasCaso(),
                plano.getPropostasIniciaisIntervencao(), plano.getAssinaturaCoordenadorClai());
    }
}
