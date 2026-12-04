package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.Tuple;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class FuncionarioContaRepository {
    private static final String FILTROS = """
            from FuncionarioConta c
            where locate(lower(:busca), lower(c.matricula)) > 0
                and c.role = coalesce(:role, c.role)
                and c.ativa = coalesce(:ativa, c.ativa)
            """;

    private final EntityManager entityManager;

    public FuncionarioContaRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public Optional<Conta> buscarPorMatricula(String matricula) {
        return consultarMatricula(matricula, LockModeType.NONE).map(FuncionarioContaRepository::credenciais);
    }

    public Optional<Conta> buscarParaLogin(String matricula) {
        return consultarMatricula(matricula, LockModeType.PESSIMISTIC_READ)
                .map(FuncionarioContaRepository::credenciais);
    }

    private Optional<FuncionarioConta> consultarMatricula(String matricula, LockModeType bloqueio) {
        return entityManager.createQuery("""
                select c from FuncionarioConta c
                where c.matricula = :matricula
                """, FuncionarioConta.class)
                .setParameter("matricula", matricula)
                .setLockMode(bloqueio)
                .getResultList().stream().findFirst();
    }

    private static Conta credenciais(FuncionarioConta conta) {
        return new Conta(
                new IdentidadeAutenticada(conta.getId(), conta.getMatricula(), conta.getPapeisSetoriais(), conta.getRole()),
                conta.getSenhaHash(), conta.isAtiva());
    }

    public boolean existeMatricula(String matricula) {
        return consultarMatricula(matricula, LockModeType.NONE).isPresent();
    }

    public void salvarNova(FuncionarioConta conta) {
        entityManager.persist(conta);
        entityManager.flush();
    }

    public Optional<FuncionarioConta> buscarPorId(long id, LockModeType bloqueio) {
        return Optional.ofNullable(entityManager.find(FuncionarioConta.class, id, bloqueio));
    }

    public void serializarAlteracoes() {
        // Mantém a verificação do último administrador e a escrita na mesma ordem entre transações.
        entityManager.createNativeQuery("LOCK TABLE funcionario_conta IN SHARE ROW EXCLUSIVE MODE").executeUpdate();
    }

    public long contarAdministradoresAtivos() {
        return entityManager.createQuery("""
                select count(c) from FuncionarioConta c where c.ativa = true and c.role = 'ADMIN'
                """, Long.class).getSingleResult();
    }

    public List<FuncionarioConta> listar(String busca, String role, Boolean ativa, int inicio, int tamanho) {
        return entityManager.createQuery("select c " + FILTROS + " order by c.matricula", FuncionarioConta.class)
                .setParameter("busca", busca)
                .setParameter("role", role)
                .setParameter("ativa", ativa)
                .setFirstResult(inicio)
                .setMaxResults(tamanho)
                .getResultList();
    }

    public Map<String, Instant> ultimosAcessos(List<String> matriculas) {
        if (matriculas.isEmpty()) {
            return Map.of();
        }
        Map<String, Instant> acessos = new HashMap<>();
        entityManager.createQuery("""
                select s.matricula as matricula, max(s.criadaEm) as ultimoAcesso
                from FuncionarioSessao s where s.matricula in :matriculas
                group by s.matricula
                """, Tuple.class)
                .setParameter("matriculas", matriculas)
                .getResultList()
                .forEach(linha -> acessos.put(linha.get("matricula", String.class), linha.get("ultimoAcesso", Instant.class)));
        return acessos;
    }

    public long contar(String busca, String role, Boolean ativa) {
        return entityManager.createQuery("select count(c) " + FILTROS, Long.class)
                .setParameter("busca", busca)
                .setParameter("role", role)
                .setParameter("ativa", ativa)
                .getSingleResult();
    }

    public record Conta(IdentidadeAutenticada identidade, String senhaHash, boolean ativa) {}
}
