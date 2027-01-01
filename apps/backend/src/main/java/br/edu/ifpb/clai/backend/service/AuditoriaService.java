package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;
import br.edu.ifpb.clai.backend.repository.AuditoriaRepository;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditoriaService {
    private final AuditoriaRepository registros;

    public AuditoriaService(AuditoriaRepository registros) {
        this.registros = registros;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void registrar(Entidade entidade, Object id, Acao acao) {
        var autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao == null || !autenticacao.isAuthenticated()
                || autenticacao instanceof AnonymousAuthenticationToken) {
            throw new AuthenticationCredentialsNotFoundException("Identificação do responsável obrigatória.");
        }
        Long usuarioId = null;
        String responsavel = autenticacao.getName();
        if (autenticacao.getPrincipal() instanceof Jwt jwt) {
            usuarioId = Long.valueOf(jwt.getSubject());
            String nome = jwt.getClaimAsString("nome");
            responsavel = nome == null || nome.isBlank() ? jwt.getClaimAsString("matricula") : nome;
        }
        registros.save(new RegistroAuditoria(usuarioId, responsavel, acao, entidade, id.toString()));
    }
}
