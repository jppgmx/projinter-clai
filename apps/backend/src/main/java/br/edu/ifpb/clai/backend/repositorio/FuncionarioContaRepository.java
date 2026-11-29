package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.entidade.FuncionarioConta;
import jakarta.persistence.EntityManager;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class FuncionarioContaRepository {
    private final EntityManager entityManager;

    public FuncionarioContaRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public Optional<Conta> buscarPorMatricula(String matricula) {
        return entityManager.createQuery("""
                select c from FuncionarioConta c
                where c.matricula = :matricula
                """, FuncionarioConta.class)
                .setParameter("matricula", matricula)
                .getResultStream().findFirst()
                .map(c -> new Conta(
                        new IdentidadeAutenticada(c.getId(), c.getMatricula(), c.getPapeisSetoriais(), c.getRole()),
                        c.getSenhaHash()));
    }

    public record Conta(IdentidadeAutenticada identidade, String senhaHash) {}
}
