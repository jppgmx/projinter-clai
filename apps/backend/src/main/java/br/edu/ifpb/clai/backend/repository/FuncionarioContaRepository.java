package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class FuncionarioContaRepository {
    private final EntityManager entityManager;

    public FuncionarioContaRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional
    public Optional<Conta> buscarPorMatricula(String matricula) {
        return entityManager.createQuery("""
                select c from FuncionarioConta c
                where c.matricula = :matricula and c.acessoAtivo = true and c.excluida = false
                """, FuncionarioConta.class)
                .setParameter("matricula", matricula)
                .setLockMode(LockModeType.PESSIMISTIC_READ)
                .getResultStream().findFirst()
                .map(c -> new Conta(
                        new IdentidadeAutenticada(c.getId(), c.getMatricula(), c.getPapeisSetoriais(), c.getRole(),
                                c.getNome(), c.getNivelRestricao().name(), c.isAutorizacaoSaude()),
                        c.getSenhaHash()));
    }

    public record Conta(IdentidadeAutenticada identidade, String senhaHash) {}
}
