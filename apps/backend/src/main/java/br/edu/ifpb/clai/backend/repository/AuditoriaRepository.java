package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria;
import org.springframework.data.repository.Repository;

public interface AuditoriaRepository extends Repository<RegistroAuditoria, Long> {
    RegistroAuditoria save(RegistroAuditoria registro);
}
