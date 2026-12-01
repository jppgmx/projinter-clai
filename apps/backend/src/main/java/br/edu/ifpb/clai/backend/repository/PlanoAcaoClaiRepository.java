package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.PlanoAcaoClai;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface PlanoAcaoClaiRepository extends JpaRepository<PlanoAcaoClai, Integer> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PlanoAcaoClai> findByIdPlanoAcao(Integer idPlanoAcao);
}
