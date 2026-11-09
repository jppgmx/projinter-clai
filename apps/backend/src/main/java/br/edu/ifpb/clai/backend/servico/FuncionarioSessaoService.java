package br.edu.ifpb.clai.backend.servico;

import br.edu.ifpb.clai.backend.repositorio.FuncionarioSessaoRepository;
import java.time.Instant;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FuncionarioSessaoService {
    private final FuncionarioSessaoRepository sessoes;

    public FuncionarioSessaoService(FuncionarioSessaoRepository sessoes) {
        this.sessoes = sessoes;
    }

    @Transactional
    public void registrar(String jti, String matricula, Instant criadaEm) {
        sessoes.registrar(jti, matricula, criadaEm);
    }

    public boolean estaAtiva(String jti, String matricula) {
        return jti != null && matricula != null && sessoes.estaAtiva(jti, matricula);
    }

    @Transactional
    public void encerrar(String jti, String matricula) {
        if (!sessoes.revogar(jti, matricula, Instant.now())) {
            throw new InsufficientAuthenticationException("Autenticação necessária ou token inválido.");
        }
    }
}
