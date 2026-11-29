package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.entidade.Profissional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProfissionalRepository extends JpaRepository<Profissional, Integer> {
    List<Profissional> findAllByOrderByNomeProfissionalAsc();
}
