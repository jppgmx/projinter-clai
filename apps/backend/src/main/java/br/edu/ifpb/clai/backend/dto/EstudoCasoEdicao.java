package br.edu.ifpb.clai.backend.dto;

import java.time.LocalDate;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

public record EstudoCasoEdicao(Integer idEstudoCaso, String matriculaEstudante, String nomeEstudante,
        Map<String, String> campos, Map<String, Integer> profissionais, boolean arquivado, boolean trancado,
        LocalDate dataFechamento, String status, boolean editavel, String motivoBloqueio) {
    private static final Set<String> CAMPOS_FUNCIONAIS = Set.of(
            "periodoLetivo", "historicoEscolar", "experienciasEscolaresPositivas",
            "adaptacoesRecursosUtilizadosResultados", "objetivosConhecimentosConsolidados",
            "areasDisciplinasMaiorFacilidade", "areasDisciplinasMaiorDificuldade",
            "estrategiasFavorecemAprendizagem", "potencialidadesAcademicas", "interessesHabilidades",
            "formasPreferenciaisAprender", "checklistAcessibilidadeAmbiente", "checklistComunicacaoMateriais",
            "checklistMetodologia", "checklistAvaliacao", "checklistCurriculo", "checklistApoiosInstitucionais");

    public EstudoCasoEdicao funcional() {
        var permitidos = new LinkedHashMap<>(campos);
        permitidos.keySet().retainAll(CAMPOS_FUNCIONAIS);
        return new EstudoCasoEdicao(idEstudoCaso, matriculaEstudante, nomeEstudante, permitidos, Map.of(),
                arquivado, trancado, dataFechamento, status, false, "Acesso somente para consulta.");
    }

    public EstudoCasoEdicao {
        campos = Collections.unmodifiableMap(new LinkedHashMap<>(campos));
        profissionais = Collections.unmodifiableMap(new LinkedHashMap<>(profissionais));
    }

    public static EstudoCasoEdicao de(Integer id, String matricula, String nome,
            Map<String, String> campos, Map<String, Integer> profissionais,
            boolean arquivado, boolean trancado, LocalDate dataFechamento) {
        String motivo = arquivado ? "Estudo de caso arquivado não pode ser alterado."
                : trancado ? "Estudo de caso trancado não pode ser alterado."
                : dataFechamento != null ? "Estudo de caso finalizado não pode ser alterado." : null;
        String status = arquivado ? "ARQUIVADO" : trancado ? "TRANCADO" : dataFechamento != null ? "FINALIZADO" : "EM_ANDAMENTO";
        return new EstudoCasoEdicao(id, matricula, nome, campos, profissionais, arquivado, trancado,
                dataFechamento, status, motivo == null, motivo);
    }
}
