package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.ResumoPei;
import br.edu.ifpb.clai.backend.entity.Pei;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PeiRepository extends JpaRepository<Pei, UUID> {
    boolean existsByEstudanteMatriculaAndAtivoTrue(String matricula);

    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("select p from Pei p where p.id = :id")
    Optional<Pei> buscarParaCriarPea(@Param("id") UUID id);

    @Query("""
            select new br.edu.ifpb.clai.backend.dto.ResumoPei(
                p.id, e.matricula, e.nomeEstudante, c.nomeCurso, p.periodoLetivo, p.ativo)
            from Pei p join p.estudante e join e.curso c
            where locate(:nome, translate(lower(e.nomeEstudante), 'áàãâéêíóôõúüç', 'aaaaeeiooouuc')) > 0
              and (:usuarioId is null or exists (
                  select 1 from VinculoEstudante v
                  where v.usuarioId = :usuarioId and v.matriculaEstudante = e.matricula))
              and locate(:matricula, lower(e.matricula)) > 0
              and (:ativo is null or p.ativo = :ativo)
            order by lower(e.nomeEstudante), e.matricula, p.periodoLetivo desc, p.id
            """)
    Page<ResumoPei> consultar(@Param("nome") String nome, @Param("matricula") String matricula,
                              @Param("ativo") Boolean ativo, @Param("usuarioId") Long usuarioId, Pageable pagina);
}
