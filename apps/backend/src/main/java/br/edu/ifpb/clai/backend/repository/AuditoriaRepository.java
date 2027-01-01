package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;
import br.edu.ifpb.clai.backend.dto.ResumoAuditoria;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface AuditoriaRepository extends Repository<RegistroAuditoria, Long> {
    RegistroAuditoria save(RegistroAuditoria registro);

    @Query("""
            select new br.edu.ifpb.clai.backend.dto.ResumoAuditoria(
                a.id, a.usuarioId, a.responsavel, a.acao, a.entidade, a.entidadeId, a.registradoEm)
            from RegistroAuditoria a
            where (:usuarioId is null or a.usuarioId = :usuarioId)
              and (:acao is null or a.acao = :acao)
              and (:entidade is null or a.entidade = :entidade)
              and (:entidadeId is null or a.entidadeId = :entidadeId)
              and a.registradoEm between coalesce(:inicio, a.registradoEm) and coalesce(:fim, a.registradoEm)
            order by a.registradoEm desc, a.id desc
            """)
    Page<ResumoAuditoria> consultar(@Param("usuarioId") Long usuarioId, @Param("acao") Acao acao,
                                   @Param("entidade") Entidade entidade, @Param("entidadeId") String entidadeId,
                                   @Param("inicio") Instant inicio, @Param("fim") Instant fim, Pageable pagina);
}
