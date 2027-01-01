package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.ResumoPea;
import br.edu.ifpb.clai.backend.entity.Pea;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PeaRepository extends JpaRepository<Pea, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Pea a join fetch a.pei where a.id = :id")
    Optional<Pea> buscarParaAlteracao(@Param("id") UUID id);

    @Query("""
            select new br.edu.ifpb.clai.backend.dto.ResumoPea(
                a.id, p.id, e.matricula, e.nomeEstudante, c.nomeCurso, a.conteudo.componenteCurricular,
                a.conteudo.semestreAno, a.conteudo.docente, p.ativo, a.ativo)
            from Pea a join a.pei p join p.estudante e join e.curso c
            where locate(:nome, translate(lower(e.nomeEstudante), 'áàãâéêíóôõúüç', 'aaaaeeiooouuc')) > 0
              and (:usuarioId is null or exists (
                  select 1 from VinculoEstudante v
                  where v.usuarioId = :usuarioId and v.matriculaEstudante = e.matricula))
              and locate(:matricula, lower(e.matricula)) > 0
              and (:idPei is null or p.id = :idPei)
              and (:ativo is null or a.ativo = :ativo)
              and locate(:componente, translate(lower(a.conteudo.componenteCurricular), 'áàãâéêíóôõúüç', 'aaaaeeiooouuc')) > 0
            order by lower(e.nomeEstudante), e.matricula, a.conteudo.semestreAno desc,
                     lower(a.conteudo.componenteCurricular), a.id
            """)
    Page<ResumoPea> consultar(@Param("nome") String nome, @Param("matricula") String matricula,
                              @Param("idPei") UUID idPei, @Param("ativo") Boolean ativo,
                              @Param("componente") String componente, @Param("usuarioId") Long usuarioId, Pageable pagina);
}
