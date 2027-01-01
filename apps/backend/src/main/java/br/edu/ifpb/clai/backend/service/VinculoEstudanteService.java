package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.VinculoResumo;
import br.edu.ifpb.clai.backend.entity.VinculoEstudante;
import br.edu.ifpb.clai.backend.exception.EstudanteNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.UsuarioNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.VinculoNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repository.VinculoEstudanteRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class VinculoEstudanteService {
    private final AuditoriaService auditoria;
    private final FuncionarioContaRepository contas;
    private final VinculoEstudanteRepository vinculos;

    public VinculoEstudanteService(FuncionarioContaRepository contas, VinculoEstudanteRepository vinculos, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.contas = contas;
        this.vinculos = vinculos;
    }

    public List<VinculoResumo> listar(Long usuarioId, String matricula) {
        return vinculos.listar(usuarioId, matricula).stream().map(VinculoResumo::de).toList();
    }

    @Transactional
    public VinculoResumo criar(long usuarioId, String matricula) {
        validar(usuarioId, Set.of(matricula));
        if (vinculos.existsByUsuarioIdAndMatriculaEstudante(usuarioId, matricula)) {
            throw new DataIntegrityViolationException("Vínculo já cadastrado.");
        }
        return VinculoResumo.de(inserir(usuarioId, matricula));
    }

    @Transactional
    public List<VinculoResumo> sincronizar(long usuarioId, List<String> matriculas) {
        var novas = new HashSet<String>();
        for (String matricula : matriculas) {
            if (!novas.add(matricula.strip())) throw new IllegalArgumentException("Há matrículas repetidas.");
        }
        validar(usuarioId, novas);
        for (var atual : vinculos.listar(usuarioId, null)) {
            if (!novas.remove(atual.getMatriculaEstudante())) excluir(atual);
        }
        for (String matricula : novas) inserir(usuarioId, matricula);
        return listar(usuarioId, null);
    }

    @Transactional
    public void remover(long id) {
        var vinculo = vinculos.findById(id).orElseThrow(VinculoNaoEncontradoException::new);
        contas.buscar(vinculo.getUsuarioId(), true).orElseThrow(UsuarioNaoEncontradoException::new);
        excluir(vinculo);
    }

    private VinculoEstudante inserir(long usuarioId, String matricula) {
        var vinculo = vinculos.save(new VinculoEstudante(usuarioId, matricula));
        auditoria.registrar(Entidade.VINCULO, vinculo.getId(), Acao.CRIAR);
        return vinculo;
    }

    @Transactional
    void removerDaConta(long usuarioId) {
        vinculos.listar(usuarioId, null).forEach(this::excluir);
    }

    private void excluir(VinculoEstudante vinculo) {
        vinculos.delete(vinculo);
        auditoria.registrar(Entidade.VINCULO, vinculo.getId(), Acao.EXCLUIR);
    }

    private void validar(long usuarioId, Set<String> matriculas) {
        var conta = contas.buscar(usuarioId, true).orElseThrow(UsuarioNaoEncontradoException::new);
        if (!conta.isAcessoAtivo()) throw new IllegalArgumentException("Usuário inativo.");
        if (!matriculas.isEmpty() && vinculos.contarEstudantes(matriculas) != matriculas.size()) {
            throw new EstudanteNaoEncontradoException();
        }
    }
}
