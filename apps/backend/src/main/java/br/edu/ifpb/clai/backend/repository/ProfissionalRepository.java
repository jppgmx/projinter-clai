package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.Profissional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProfissionalRepository extends JpaRepository<Profissional, Integer> {
    List<Profissional> findAllByOrderByNomeProfissionalAsc();
}
