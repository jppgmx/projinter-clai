package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.util.List;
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

    public List<FuncionarioConta> listar(String busca, boolean apenasAtivos) {
        return entityManager.createQuery("""
                select c from FuncionarioConta c
                where c.excluida = false and (:ativos = false or c.acessoAtivo = true)
                  and (:busca = '' or locate(:busca, lower(c.nome)) > 0 or locate(:busca, lower(c.matricula)) > 0)
                order by lower(c.nome), c.matricula
                """, FuncionarioConta.class)
                .setParameter("ativos", apenasAtivos)
                .setParameter("busca", busca)
                .getResultList();
    }

    public Optional<FuncionarioConta> buscar(long id, boolean bloquear) {
        var consulta = entityManager.createQuery("""
                select c from FuncionarioConta c where c.id = :id and c.excluida = false
                """, FuncionarioConta.class).setParameter("id", id);
        if (bloquear) consulta.setLockMode(LockModeType.PESSIMISTIC_WRITE);
        return consulta.getResultStream().findFirst();
    }

    public void cadastrar(FuncionarioConta conta) {
        entityManager.persist(conta);
        entityManager.flush();
    }

    public record Conta(IdentidadeAutenticada identidade, String senhaHash) {}
}
