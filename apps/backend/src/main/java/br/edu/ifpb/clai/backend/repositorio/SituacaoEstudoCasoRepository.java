package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.dto.SituacaoEstudoCaso;
import br.edu.ifpb.clai.backend.entidade.EstudoCaso;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class SituacaoEstudoCasoRepository {
    private final EntityManager entityManager;

    public SituacaoEstudoCasoRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public Optional<SituacaoEstudoCaso> buscar(Integer id, boolean bloquear) {
        LockModeType lock = bloquear ? LockModeType.PESSIMISTIC_WRITE : LockModeType.NONE;
        return Optional.ofNullable(entityManager.find(EstudoCaso.class, id, lock))
                .map(ec -> new SituacaoEstudoCaso(
                        ec.getIdEstudoCaso(),
                        ec.getEstudante().getMatricula(),
                        ec.isArquivado(),
                        ec.getDataArquivamento(),
                        ec.getMotivoArquivamento(),
                        ec.isTrancado(),
                        ec.getDataTrancamento(),
                        ec.getJustificativaTrancamento(),
                        ec.getDataFechamento()));
    }

    public int arquivar(Integer id, String motivo) {
        EstudoCaso ec = entityManager.find(EstudoCaso.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (ec == null || ec.isArquivado()) {
            return 0;
        }
        ec.arquivar(motivo, LocalDateTime.now());
        entityManager.flush();
        return 1;
    }

    public int desarquivar(Integer id) {
        EstudoCaso ec = entityManager.find(EstudoCaso.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (ec == null || !ec.isArquivado()) {
            return 0;
        }
        ec.desarquivar();
        entityManager.flush();
        return 1;
    }

    public int trancar(Integer id, String justificativa) {
        EstudoCaso ec = entityManager.find(EstudoCaso.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (ec == null || ec.isTrancado() || ec.isArquivado() || ec.getDataFechamento() != null) {
            return 0;
        }
        ec.trancar(justificativa, LocalDateTime.now());
        entityManager.flush();
        return 1;
    }
}
