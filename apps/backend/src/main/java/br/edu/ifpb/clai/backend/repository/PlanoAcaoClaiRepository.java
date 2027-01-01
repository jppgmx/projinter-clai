package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.PlanoAcaoClai;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface PlanoAcaoClaiRepository extends JpaRepository<PlanoAcaoClai, Integer> {
    @Query("""
            select p from PlanoAcaoClai p where exists (
                select 1 from VinculoEstudante v
                where v.usuarioId = :usuarioId and v.matriculaEstudante = p.estudante.matricula)
            """)
    List<PlanoAcaoClai> listarVinculados(@Param("usuarioId") long usuarioId, Sort ordem);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PlanoAcaoClai> findByIdPlanoAcao(Integer idPlanoAcao);
}
