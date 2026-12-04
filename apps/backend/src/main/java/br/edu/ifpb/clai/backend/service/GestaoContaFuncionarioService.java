package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Conta;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.ContaListada;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Criacao;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Edicao;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Filtros;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Pagina;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Sessao;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import br.edu.ifpb.clai.backend.exception.ConflitoContaFuncionarioException;
import br.edu.ifpb.clai.backend.exception.ContaFuncionarioInvalidaException;
import br.edu.ifpb.clai.backend.exception.ContaFuncionarioNaoEncontradaException;
import br.edu.ifpb.clai.backend.exception.MatriculaDuplicadaException;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import jakarta.persistence.LockModeType;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GestaoContaFuncionarioService {
    private final FuncionarioContaRepository contas;
    private final FuncionarioSessaoService sessoes;
    private final PasswordEncoder senhas;
    private final IdentificadorSessaoAdmin identificadores;

    public GestaoContaFuncionarioService(
            FuncionarioContaRepository contas, FuncionarioSessaoService sessoes, PasswordEncoder senhas,
            IdentificadorSessaoAdmin identificadores) {
        this.contas = contas;
        this.sessoes = sessoes;
        this.senhas = senhas;
        this.identificadores = identificadores;
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Pagina listar(Filtros filtros) {
        int inicio = filtros.pagina() * filtros.tamanho();
        var pagina = contas.listar(filtros.busca(), filtros.role(), filtros.ativa(), inicio, filtros.tamanho());
        var acessos = contas.ultimosAcessos(pagina.stream().map(FuncionarioConta::getMatricula).toList());
        var conteudo = pagina.stream().map(conta -> new ContaListada(conta.getId(), conta.getMatricula(),
                conta.getRole(), conta.getPapeisSetoriais(), conta.isAtiva(), acessos.get(conta.getMatricula()))).toList();
        long total = contas.contar(filtros.busca(), filtros.role(), filtros.ativa());
        return new Pagina(conteudo, filtros.pagina(), filtros.tamanho(), total);
    }

    @Transactional
    public Conta criar(long administrador, Criacao dados) {
        String hash = codificarSenha(dados.senha(), "senha");
        iniciarAlteracao(administrador);
        if (contas.existeMatricula(dados.matricula())) {
            throw new MatriculaDuplicadaException();
        }
        var conta = new FuncionarioConta(dados.matricula(), hash, dados.role(), dados.papeisSetoriais());
        contas.salvarNova(conta);
        return resposta(conta);
    }

    @Transactional
    public Conta editar(long administrador, long id, Edicao dados) {
        iniciarAlteracao(administrador);
        FuncionarioConta conta = buscarParaAlteracao(id);
        if ("ADMIN".equals(conta.getRole()) && !"ADMIN".equals(dados.role())) {
            protegerUltimoAdministrador(conta);
            if (administrador == id) {
                throw new ConflitoContaFuncionarioException("Você não pode retirar de si mesmo o perfil ADMIN.");
            }
        }

        if (!conta.getRole().equals(dados.role()) || !conta.getPapeisSetoriais().equals(dados.papeisSetoriais())) {
            conta.atualizarPerfil(dados.role(), dados.papeisSetoriais());
            sessoes.revogarTodas(conta.getMatricula());
        }
        return resposta(conta);
    }

    @Transactional
    public Conta definirAtiva(long administrador, long id, boolean ativa) {
        iniciarAlteracao(administrador);
        FuncionarioConta conta = buscarParaAlteracao(id);
        if (!ativa) {
            protegerUltimoAdministrador(conta);
            if (administrador == id) {
                throw new ConflitoContaFuncionarioException("Você não pode desativar sua própria conta.");
            }
        }
        if (conta.isAtiva() != ativa) {
            conta.definirAtiva(ativa);
            if (!ativa) {
                sessoes.revogarTodas(conta.getMatricula());
            }
        }
        return resposta(conta);
    }

    @Transactional(readOnly = true)
    public List<Sessao> listarSessoes(long id) {
        FuncionarioConta conta = buscarConta(id, LockModeType.NONE);
        return sessoes.listarRecentes(conta.getMatricula()).stream()
                .map(sessao -> new Sessao(identificadores.criar(sessao.jti()), sessao.criadaEm(),
                        sessao.ultimaAtividadeEm(), sessao.ativa()))
                .toList();
    }

    @Transactional
    public void encerrarSessoes(long administrador, long id) {
        FuncionarioConta conta = prepararEncerramento(administrador, id);
        sessoes.revogarTodas(conta.getMatricula());
    }

    @Transactional
    public void encerrarSessao(long administrador, long id, String sessaoId) {
        FuncionarioConta conta = prepararEncerramento(administrador, id);
        sessoes.revogarUma(conta.getMatricula(), identificadores.recuperar(sessaoId));
    }

    @Transactional
    public void redefinirSenha(long administrador, long id, String novaSenha) {
        if (administrador == id) {
            throw new ConflitoContaFuncionarioException("Você não pode redefinir sua própria senha por esta operação.");
        }
        String hash = codificarSenha(novaSenha, "novaSenha");
        iniciarAlteracao(administrador);
        FuncionarioConta conta = buscarParaAlteracao(id);
        conta.atualizarSenhaHash(hash);
        sessoes.revogarTodas(conta.getMatricula());
    }

    private String codificarSenha(String senha, String campo) {
        if (!LoginFuncionarioService.senhaDentroDoLimite(senha)) {
            throw new ContaFuncionarioInvalidaException(campo, "A senha deve ter até 72 bytes em UTF-8.");
        }
        return senhas.encode(senha);
    }

    private FuncionarioConta prepararEncerramento(long administrador, long id) {
        if (administrador == id) {
            throw new ConflitoContaFuncionarioException("Use Sair para encerrar sua própria sessão.");
        }
        iniciarAlteracao(administrador);
        return buscarParaAlteracao(id);
    }

    private void iniciarAlteracao(long administrador) {
        contas.serializarAlteracoes();
        boolean autorizado = contas.buscarPorId(administrador, LockModeType.NONE)
                .filter(conta -> conta.isAtiva() && "ADMIN".equals(conta.getRole()))
                .isPresent();
        if (!autorizado) {
            throw new AccessDeniedException("Acesso negado.");
        }
    }

    private FuncionarioConta buscarParaAlteracao(long id) {
        return buscarConta(id, LockModeType.PESSIMISTIC_WRITE);
    }

    private FuncionarioConta buscarConta(long id, LockModeType bloqueio) {
        return contas.buscarPorId(id, bloqueio).orElseThrow(ContaFuncionarioNaoEncontradaException::new);
    }

    private void protegerUltimoAdministrador(FuncionarioConta conta) {
        if (conta.isAtiva() && "ADMIN".equals(conta.getRole()) && contas.contarAdministradoresAtivos() == 1) {
            throw new ConflitoContaFuncionarioException("A operação deve manter ao menos um administrador ativo.");
        }
    }

    private static Conta resposta(FuncionarioConta conta) {
        return new Conta(conta.getId(), conta.getMatricula(), conta.getRole(), conta.getPapeisSetoriais(), conta.isAtiva());
    }
}
