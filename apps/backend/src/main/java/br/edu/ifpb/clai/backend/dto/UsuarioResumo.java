package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import br.edu.ifpb.clai.backend.entity.NivelRestricao;
import java.util.List;

public record UsuarioResumo(long id, String matricula, String nome, String role, NivelRestricao nivelRestricao,
                            List<String> papeisSetoriais, boolean autorizacaoSaude, boolean acessoAtivo) {
    public static UsuarioResumo de(FuncionarioConta conta) {
        return new UsuarioResumo(conta.getId(), conta.getMatricula(), conta.getNome(), conta.getRole(),
                conta.getNivelRestricao(), conta.getPapeisSetoriais(), conta.isAutorizacaoSaude(), conta.isAcessoAtivo());
    }
}
