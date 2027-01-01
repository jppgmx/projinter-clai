package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.RegistroEstudante;
import br.edu.ifpb.clai.backend.dto.DetalhesEstudante;
import br.edu.ifpb.clai.backend.exception.CursoInvalidoException;
import br.edu.ifpb.clai.backend.exception.EstudanteNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.CursoRepository;
import br.edu.ifpb.clai.backend.repository.EstudanteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EdicaoEstudanteService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final EstudanteRepository estudantes;
    private final CursoRepository cursos;
    private final ConsultaEstudanteService consulta;
    public EdicaoEstudanteService(EstudanteRepository estudantes, CursoRepository cursos, ConsultaEstudanteService consulta,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.estudantes = estudantes; this.cursos = cursos; this.consulta = consulta;
    }

    @Transactional
    public DetalhesEstudante atualizar(String matricula, RegistroEstudante dados) {
        if (!matricula.equals(dados.matricula())) throw new IllegalArgumentException("A matrícula não pode ser alterada.");
        acesso.exigirVinculo(matricula);
        var estudante = estudantes.buscarComCurso(matricula).orElseThrow(EstudanteNaoEncontradoException::new);
        var curso = cursos.findById(dados.curso().idCurso()).orElseThrow(CursoInvalidoException::new);
        estudante.atualizar(dados.turma(), dados.nomeEstudante(), dados.periodoIngresso(), dados.dataNascimentoIdade(),
                dados.telefoneEstudante(), dados.emailEstudante(), dados.nomeResponsavel(), dados.grauParentesco(),
                dados.telefoneResponsavel(), dados.emailResponsavel(), curso);
        auditoria.registrar(Entidade.ESTUDANTE, matricula, Acao.EDITAR);
        return consulta.detalhar(matricula);
    }
}
