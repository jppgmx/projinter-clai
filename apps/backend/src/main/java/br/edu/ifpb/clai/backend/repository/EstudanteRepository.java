package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.Estudante;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class EstudanteRepository {
    private final EntityManager entityManager;

    public EstudanteRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public boolean existe(String matricula) {
        Long total = entityManager.createQuery(
                "select count(e) from Estudante e where e.matricula = :matricula", Long.class)
                .setParameter("matricula", matricula)
                .getSingleResult();
        return total != null && total > 0;
    }

    private static final String FILTROS = """
            where (:busca = ''
                or locate(:busca, lower(e.nomeEstudante)) > 0
                or locate(:busca, lower(e.matricula)) > 0)
              and (:usuarioId is null or exists (
                  select 1 from VinculoEstudante v
                  where v.usuarioId = :usuarioId and v.matriculaEstudante = e.matricula))
              and (:turma = '' or lower(e.turma) = :turma)
              and e.curso.idCurso = coalesce(:idCurso, e.curso.idCurso)
            """;

    public Page<Estudante> consultar(String busca, String turma, Integer idCurso, Long usuarioId, Pageable paginacao) {
        var consulta = entityManager.createQuery("select e from Estudante e join fetch e.curso " + FILTROS
                + "order by lower(e.nomeEstudante), e.matricula", Estudante.class);
        aplicarFiltros(consulta, busca, turma, idCurso, usuarioId);
        if (paginacao.isUnpaged()) return new PageImpl<>(consulta.getResultList());

        var contagem = entityManager.createQuery("select count(e) from Estudante e " + FILTROS, Long.class);
        aplicarFiltros(contagem, busca, turma, idCurso, usuarioId);
        var itens = consulta.setFirstResult(Math.toIntExact(paginacao.getOffset()))
                .setMaxResults(paginacao.getPageSize())
                .getResultList();
        return new PageImpl<>(itens, paginacao, contagem.getSingleResult());
    }

    private static void aplicarFiltros(TypedQuery<?> consulta, String busca, String turma, Integer idCurso, Long usuarioId) {
        consulta.setParameter("usuarioId", usuarioId)
                .setParameter("busca", busca)
                .setParameter("turma", turma)
                .setParameter("idCurso", idCurso);
    }

    public Optional<Estudante> buscarComCurso(String matricula) {
        return entityManager.createQuery("""
                select e from Estudante e join fetch e.curso
                where e.matricula = :matricula
                """, Estudante.class)
                .setParameter("matricula", matricula)
                .getResultStream().findFirst();
    }

    public void cadastrar(Estudante estudante) {
        // Matrícula é atribuída pelo cliente: persist garante INSERT, nunca merge/UPDATE.
        // A PK também impede sobrescrita em duas requisições simultâneas.
        entityManager.persist(estudante);
        entityManager.flush();
    }
}
