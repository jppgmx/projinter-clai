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
    private final AcessoEstudanteService acesso;
    private final EstudanteRepository estudantes;
    private final EstudoCasoRepository estudos;

    public ConsultaEstudanteService(EstudanteRepository estudantes, EstudoCasoRepository estudos,
            AcessoEstudanteService acesso) {
        this.acesso = acesso;
        this.estudantes = estudantes;
        this.estudos = estudos;
    }

    public Page<ResumoEstudante> consultar(String busca, String turma, Integer idCurso, Pageable paginacao) {
        if (paginacao.isPaged() && paginacao.getOffset() > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Número de página muito alto.");
        }
        return estudantes.consultar(normalizar(busca), normalizar(turma), idCurso, acesso.filtroUsuario(), paginacao)
                .map(ResumoEstudante::de);
    }

    private static String normalizar(String valor) {
        return valor == null ? "" : valor.strip().toLowerCase(Locale.ROOT);
    }

    public DetalhesEstudante detalhar(String matricula) {
        acesso.exigirVinculo(matricula);
        var estudante = estudantes.buscarComCurso(matricula)
                .orElseThrow(EstudanteNaoEncontradoException::new);
        if (acesso.acessoFuncional()) return DetalhesEstudante.funcional(estudante);
        return DetalhesEstudante.de(estudante, estudos.consultarHistorico(matricula));
    }
}
