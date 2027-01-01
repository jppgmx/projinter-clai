package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.VinculoEstudante;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VinculoEstudanteRepository extends JpaRepository<VinculoEstudante, Long> {
    boolean existsByUsuarioId(long usuarioId);
    boolean existsByUsuarioIdAndMatriculaEstudante(long usuarioId, String matriculaEstudante);
    void deleteByUsuarioId(long usuarioId);

    @Query("""
            select v from VinculoEstudante v
            where (:usuarioId is null or v.usuarioId = :usuarioId)
            and (:matricula is null or v.matriculaEstudante = :matricula)
            order by v.usuarioId, v.matriculaEstudante
            """)
    List<VinculoEstudante> listar(@Param("usuarioId") Long usuarioId, @Param("matricula") String matricula);

    @Query("select count(e) from Estudante e where e.matricula in :matriculas")
    long contarEstudantes(@Param("matriculas") Collection<String> matriculas);
}
