package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.repository.VinculoEstudanteRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AcessoEstudanteService {
    private final VinculoEstudanteRepository vinculos;

    public AcessoEstudanteService(VinculoEstudanteRepository vinculos) {
        this.vinculos = vinculos;
    }

    public Long filtroUsuario() {
        if (possui("ROLE_ADMIN") || possui("ROLE_COORDENADOR") || possui("ROLE_USER")) return null;
        var autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao == null || !autenticacao.isAuthenticated()) throw negado();
        long id;
        try {
            id = Long.parseLong(autenticacao.getName());
        } catch (NumberFormatException e) {
            throw negado();
        }
        if (possui("ROLE_PROFESSOR") || possui("ROLE_ALUNO_APOIADOR")) return id;
        if (possui("ROLE_CLAI_PSICOPEDAGOGO")) return vinculos.existsByUsuarioId(id) ? id : null;
        throw negado();
    }

    public void exigirVinculo(String matricula) {
        Long usuarioId = filtroUsuario();
        if (usuarioId != null && !vinculos.existsByUsuarioIdAndMatriculaEstudante(usuarioId, matricula)) {
            throw negado();
        }
    }

    public boolean acessoFuncional() {
        return (possui("ROLE_PROFESSOR") || possui("ROLE_ALUNO_APOIADOR"))
                && !possui("RESTRICAO_MODERADA") && !possui("SUPER_RESTRICAO");
    }

    private boolean possui(String autoridade) {
        var autenticacao = SecurityContextHolder.getContext().getAuthentication();
        return autenticacao != null && autenticacao.isAuthenticated()
                && autenticacao.getAuthorities().stream().anyMatch(a -> autoridade.equals(a.getAuthority()));
    }

    private AccessDeniedException negado() {
        return new AccessDeniedException("Acesso ao estudante não autorizado.");
    }
}
