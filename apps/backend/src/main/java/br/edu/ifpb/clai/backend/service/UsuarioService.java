package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.DadosUsuario;
import br.edu.ifpb.clai.backend.dto.UsuarioResumo;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import br.edu.ifpb.clai.backend.entity.NivelRestricao;
import br.edu.ifpb.clai.backend.entity.Perfil;
import br.edu.ifpb.clai.backend.exception.UsuarioNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class UsuarioService {
    private final AuditoriaService auditoria;
    private final FuncionarioContaRepository contas;
    private final FuncionarioSessaoRepository sessoes;
    private final PasswordEncoder senhas;
    private final VinculoEstudanteService vinculos;

    public UsuarioService(FuncionarioContaRepository contas, FuncionarioSessaoRepository sessoes,
                          PasswordEncoder senhas, VinculoEstudanteService vinculos, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.vinculos = vinculos;
        this.contas = contas;
        this.sessoes = sessoes;
        this.senhas = senhas;
    }

    public List<UsuarioResumo> listar(String busca, boolean apenasAtivos) {
        return contas.listar(busca.strip().toLowerCase(Locale.ROOT), apenasAtivos)
                .stream().map(UsuarioResumo::de).toList();
    }

    public UsuarioResumo consultar(long id) {
        return UsuarioResumo.de(contas.buscar(id, false).orElseThrow(UsuarioNaoEncontradoException::new));
    }

    @Transactional
    public UsuarioResumo criar(DadosUsuario dados) {
        validarConcessao(dados);
        var conta = new FuncionarioConta(dados.matricula(), codificar(dados.senha()),
                dados.role().name(), dados.papeisSetoriais());
        configurar(conta, dados);
        contas.cadastrar(conta);
        auditoria.registrar(Entidade.USUARIO, conta.getId(), Acao.CRIAR);
        return UsuarioResumo.de(conta);
    }

    @Transactional
    public UsuarioResumo editar(long id, DadosUsuario dados) {
        var conta = paraAlteracao(id);
        if (!conta.getMatricula().equals(dados.matricula())) {
            throw new IllegalArgumentException("A matrícula não pode ser alterada.");
        }
        validarConcessao(dados);
        configurar(conta, dados);
        if (dados.senha() != null) conta.alterarSenha(codificar(dados.senha()));
        auditoria.registrar(Entidade.USUARIO, id, Acao.EDITAR);
        sessoes.revogarTodas(conta.getMatricula(), Instant.now());
        return UsuarioResumo.de(conta);
    }

    @Transactional
    public UsuarioResumo alterarStatus(long id, boolean ativo) {
        var conta = paraAlteracao(id);
        if (conta.isAcessoAtivo() != ativo) {
            conta.definirAcesso(ativo);
            auditoria.registrar(Entidade.USUARIO, id, ativo ? Acao.ATIVAR : Acao.DESATIVAR);
        }
        if (!ativo) sessoes.revogarTodas(conta.getMatricula(), Instant.now());
        return UsuarioResumo.de(conta);
    }

    @Transactional
    public void revogarAcesso(long id) {
        var conta = paraAlteracao(id);
        conta.definirAcesso(false);
        sessoes.revogarTodas(conta.getMatricula(), Instant.now());
        auditoria.registrar(Entidade.USUARIO, id, Acao.REVOGAR_ACESSO);
    }

    @Transactional
    public void excluir(long id) {
        var conta = paraAlteracao(id);
        conta.excluir();
        vinculos.removerDaConta(id);
        auditoria.registrar(Entidade.USUARIO, id, Acao.EXCLUIR);
        sessoes.revogarTodas(conta.getMatricula(), Instant.now());
    }

    private void configurar(FuncionarioConta conta, DadosUsuario dados) {
        conta.configurar(dados.nome(), dados.role(), dados.nivelRestricao(),
                Boolean.TRUE.equals(dados.autorizacaoSaude()), dados.papeisSetoriais());
        if (dados.acessoAtivo() != null) conta.definirAcesso(dados.acessoAtivo());
    }

    private FuncionarioConta paraAlteracao(long id) {
        var autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (Long.toString(id).equals(autenticacao.getName())) {
            throw new AccessDeniedException("Não é permitido alterar o próprio acesso.");
        }
        var conta = contas.buscar(id, true).orElseThrow(UsuarioNaoEncontradoException::new);
        if (!admin() && ("ADMIN".equals(conta.getRole()) || conta.isAutorizacaoSaude()
                || conta.getNivelRestricao() == NivelRestricao.SUPER_RESTRICAO)) {
            throw new AccessDeniedException("Conta restrita à administração.");
        }
        return conta;
    }

    private void validarConcessao(DadosUsuario dados) {
        if (!admin() && (dados.role() == Perfil.ADMIN || dados.nivelRestricao() == NivelRestricao.SUPER_RESTRICAO
                || Boolean.TRUE.equals(dados.autorizacaoSaude()))) {
            throw new AccessDeniedException("Permissão restrita à administração.");
        }
    }

    private boolean admin() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String codificar(String senha) {
        if (senha == null || senha.isBlank() || senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Informe uma senha válida de até 72 bytes.");
        }
        return senhas.encode(senha);
    }
}
