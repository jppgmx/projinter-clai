package br.edu.ifpb.clai.backend.dto;

import java.util.List;

public record IdentidadeAutenticada(long id, String matricula, List<String> papeisSetoriais, String role,
                                    String nome, String nivelRestricao, boolean autorizacaoSaude) {
    public IdentidadeAutenticada(long id, String matricula, List<String> papeisSetoriais, String role) {
        this(id, matricula, papeisSetoriais, role, null, "ACESSO_FUNCIONAL", false);
    }
}
