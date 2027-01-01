package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.ResumoRai;
import br.edu.ifpb.clai.backend.entity.Rai;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RaiRepository extends JpaRepository<Rai, UUID> {
    boolean existsByPeaId(UUID idPea);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Rai r join fetch r.pea a join fetch a.pei where r.id = :id")
    Optional<Rai> buscarParaAlteracao(@Param("id") UUID id);

    @Query("""
            select new br.edu.ifpb.clai.backend.dto.ResumoRai(
                r.id, a.id, p.id, e.matricula, e.nomeEstudante, a.conteudo.componenteCurricular,
                a.conteudo.semestreAno, r.conteudo.dataRelatorio, p.ativo, a.ativo, r.ativo)
            from Rai r join r.pea a join a.pei p join p.estudante e
            where locate(:nome, translate(lower(e.nomeEstudante), 'áàãâéêíóôõúüç', 'aaaaeeiooouuc')) > 0
              and (:usuarioId is null or exists (
                  select 1 from VinculoEstudante v
                  where v.usuarioId = :usuarioId and v.matriculaEstudante = e.matricula))
              and locate(:matricula, lower(e.matricula)) > 0
              and (:idPei is null or p.id = :idPei)
              and (:idPea is null or a.id = :idPea)
              and (:ativo is null or r.ativo = :ativo)
            order by lower(e.nomeEstudante), e.matricula, a.conteudo.semestreAno desc,
                     lower(a.conteudo.componenteCurricular), r.id
            """)
    Page<ResumoRai> consultar(@Param("nome") String nome, @Param("matricula") String matricula,
                              @Param("idPei") UUID idPei, @Param("idPea") UUID idPea,
                              @Param("ativo") Boolean ativo, @Param("usuarioId") Long usuarioId, Pageable pagina);
}
