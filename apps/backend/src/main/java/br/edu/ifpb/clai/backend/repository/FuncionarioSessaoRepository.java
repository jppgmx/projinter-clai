package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.FuncionarioSessao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceException;
import java.time.Instant;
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
                  and exists (select 1 from FuncionarioConta c
                              where c.matricula = s.matricula and c.acessoAtivo = true and c.excluida = false)
                """, Long.class)
                .setParameter("jti", jti)
                .setParameter("matricula", matricula)
                .getSingleResult();
        return total != null && total > 0;
    }

    @Transactional
    public void revogarTodas(String matricula, Instant instante) {
        entityManager.createQuery("""
                update FuncionarioSessao s set s.revogadaEm = :instante
                where s.matricula = :matricula and s.revogadaEm is null
                """)
                .setParameter("instante", instante)
                .setParameter("matricula", matricula)
                .executeUpdate();
    }

    @Transactional
    public boolean revogar(String jti, String matricula, Instant revogadaEm) {
        FuncionarioSessao sessao = entityManager.find(FuncionarioSessao.class, jti);
        if (sessao == null || !sessao.getMatricula().equals(matricula) || !sessao.estaAtiva()) {
            return false;
        }
        sessao.revogar(revogadaEm);
        entityManager.flush();
        return true;
    }
}
