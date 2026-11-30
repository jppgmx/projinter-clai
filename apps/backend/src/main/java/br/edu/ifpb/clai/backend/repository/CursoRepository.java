package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.entity.Curso;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CursoRepository extends JpaRepository<Curso, Integer> {
    List<Curso> findAllByOrderByNomeCursoAsc();
}
