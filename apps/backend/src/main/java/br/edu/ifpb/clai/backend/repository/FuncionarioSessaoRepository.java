package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.FuncionarioSessao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceException;
import java.time.Instant;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class FuncionarioSessaoRepository {
    private final EntityManager entityManager;

    public FuncionarioSessaoRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional
    public void registrar(String jti, String matricula, Instant criadaEm) {
        if (entityManager.find(FuncionarioSessao.class, jti) != null) {
            throw new DuplicateKeyException("Sessão já registrada para o jti informado.");
        }
        try {
            entityManager.persist(new FuncionarioSessao(jti, matricula, criadaEm));
            entityManager.flush();
        } catch (PersistenceException ex) {
            throw new DuplicateKeyException("Sessão já registrada para o jti informado.", ex);
        }
    }

    @Transactional(readOnly = true)
    public boolean estaAtiva(String jti, String matricula) {
        Long total = entityManager.createQuery("""
                select count(s) from FuncionarioSessao s
                where s.jti = :jti and s.matricula = :matricula and s.revogadaEm is null
                """, Long.class)
                .setParameter("jti", jti)
                .setParameter("matricula", matricula)
                .getSingleResult();
        return total != null && total > 0;
    }

    public List<FuncionarioSessao> listarRecentes(String matricula) {
        return entityManager.createQuery("""
                select s from FuncionarioSessao s where s.matricula = :matricula
                order by s.criadaEm desc, s.jti
                """, FuncionarioSessao.class)
                .setParameter("matricula", matricula)
                .setMaxResults(50)
                .getResultList();
    }

    public boolean existe(String jti, String matricula) {
        return entityManager.createQuery("""
                select count(s) from FuncionarioSessao s where s.jti = :jti and s.matricula = :matricula
                """, Long.class)
                .setParameter("jti", jti)
                .setParameter("matricula", matricula)
                .getSingleResult() > 0;
    }

    public void revogarTodas(String matricula, Instant revogadaEm) {
        entityManager.createQuery("""
                update FuncionarioSessao s set s.revogadaEm = :revogadaEm
                where s.matricula = :matricula and s.revogadaEm is null
                """)
                .setParameter("matricula", matricula)
                .setParameter("revogadaEm", revogadaEm)
                .executeUpdate();
    }

    @Transactional
    public boolean revogar(String jti, String matricula, Instant revogadaEm) {
        return entityManager.createQuery("""
                update FuncionarioSessao s set s.revogadaEm = :revogadaEm
                where s.jti = :jti and s.matricula = :matricula and s.revogadaEm is null
                """)
                .setParameter("jti", jti)
                .setParameter("matricula", matricula)
                .setParameter("revogadaEm", revogadaEm)
                .executeUpdate() == 1;
    }
}
