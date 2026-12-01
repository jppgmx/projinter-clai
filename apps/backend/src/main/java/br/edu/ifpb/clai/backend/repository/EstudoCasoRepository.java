package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.HistoricoEstudoCaso;
import br.edu.ifpb.clai.backend.entity.EstudoCaso;
import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class EstudoCasoRepository {
    private final EntityManager entityManager;

    public EstudoCasoRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public void cadastrar(EstudoCaso estudo) {
        entityManager.persist(estudo);
        entityManager.flush();
    }

    public Optional<EstudoCaso> buscarPorId(Integer idEstudoCaso) {
        return Optional.ofNullable(entityManager.find(EstudoCaso.class, idEstudoCaso));
    }

    public List<HistoricoEstudoCaso> consultarHistorico(String matricula) {
        // Consulta somente as colunas do histórico via JPQL projection.
        // Não filtra por situação: estudos arquivados também pertencem ao histórico.
        return entityManager.createQuery("""
                select new br.edu.ifpb.clai.backend.dto.HistoricoEstudoCaso(
                    ec.idEstudoCaso, ec.periodoLetivo, ec.datasAtendimentoAnamnese,
                    ec.origemEncaminhamento, ec.origemEncaminhamentoOutro, ec.motivoPrincipal,
                    ec.demandaEstudante, ec.demandaFamiliaResponsavel, ec.demandaEquipeEscolar,
                    ec.dataFechamento
                )
                from EstudoCaso ec
                where ec.estudante.matricula = :matricula
                order by ec.idEstudoCaso desc
                """, HistoricoEstudoCaso.class)
                .setParameter("matricula", matricula)
                .getResultList();
    }
}
