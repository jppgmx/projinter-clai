package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.VinculoEstudante;

public record VinculoResumo(long id, long usuarioId, String matriculaEstudante) {
    public static VinculoResumo de(VinculoEstudante vinculo) {
        return new VinculoResumo(vinculo.getId(), vinculo.getUsuarioId(), vinculo.getMatriculaEstudante());
    }
}
