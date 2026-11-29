package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.entidade.Curso;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CursoRepository extends JpaRepository<Curso, Integer> {
    List<Curso> findAllByOrderByNomeCursoAsc();
}
