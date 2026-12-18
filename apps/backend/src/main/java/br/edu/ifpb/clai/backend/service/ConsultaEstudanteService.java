package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.dto.DetalhesEstudante;
import br.edu.ifpb.clai.backend.dto.ResumoEstudante;
import br.edu.ifpb.clai.backend.repository.EstudanteRepository;
import br.edu.ifpb.clai.backend.repository.EstudoCasoRepository;
import br.edu.ifpb.clai.backend.exception.EstudanteNaoEncontradoException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class ConsultaEstudanteService {
    private final EstudanteRepository estudantes;
    private final EstudoCasoRepository estudos;

    public ConsultaEstudanteService(EstudanteRepository estudantes, EstudoCasoRepository estudos) {
        this.estudantes = estudantes;
        this.estudos = estudos;
    }

    public Page<ResumoEstudante> consultar(String busca, String turma, Integer idCurso, Pageable paginacao) {
        if (paginacao.isPaged() && paginacao.getOffset() > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Número de página muito alto.");
        }
        return estudantes.consultar(normalizar(busca), normalizar(turma), idCurso, paginacao)
                .map(ResumoEstudante::de);
    }

    private static String normalizar(String valor) {
        return valor == null ? "" : valor.strip().toLowerCase(Locale.ROOT);
    }

    public DetalhesEstudante detalhar(String matricula) {
        var estudante = estudantes.buscarComCurso(matricula)
                .orElseThrow(EstudanteNaoEncontradoException::new);
        return DetalhesEstudante.de(estudante, estudos.consultarHistorico(matricula));
    }
}
