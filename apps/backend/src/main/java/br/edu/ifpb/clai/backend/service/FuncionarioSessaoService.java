package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.exception.SessaoFuncionarioNaoEncontradaException;
import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FuncionarioSessaoService {
    private final FuncionarioSessaoRepository sessoes;
    private final Duration inatividadeMaxima;
    private final Map<String, Instant> ultimaAtividadePorJti = new ConcurrentHashMap<>();
    private volatile Clock relogio;

    @Autowired
    public FuncionarioSessaoService(
            FuncionarioSessaoRepository sessoes,
            @Value("${JWT_TTL_SECONDS:1800}") long inatividadeSegundos) {
        this(sessoes, Duration.ofSeconds(inatividadeSegundos), Clock.systemUTC());
    }

    public FuncionarioSessaoService(
            FuncionarioSessaoRepository sessoes,
            Duration inatividadeMaxima,
            Clock relogio) {
        if (inatividadeMaxima == null || inatividadeMaxima.isZero() || inatividadeMaxima.isNegative()) {
            throw new IllegalArgumentException("O tempo de inatividade da sessão precisa ser positivo.");
        }
        this.sessoes = sessoes;
        this.inatividadeMaxima = inatividadeMaxima;
        this.relogio = relogio != null ? relogio : Clock.systemUTC();
    }

    public void definirRelogio(Clock novoRelogio) {
        this.relogio = novoRelogio != null ? novoRelogio : Clock.systemUTC();
    }

    public Clock obterRelogio() {
        return this.relogio;
    }

    public Duration obterInatividadeMaxima() {
        return this.inatividadeMaxima;
    }

    @Transactional
    public void registrar(String jti, String matricula, Instant criadaEm) {
        Instant instanteInicial = criadaEm != null ? criadaEm : relogio.instant();
        sessoes.registrar(jti, matricula, instanteInicial);
        ultimaAtividadePorJti.put(jti, instanteInicial);
    }

    public boolean estaAtiva(String jti, String matricula) {
        return validarAcesso(jti, matricula, null, true);
    }

    @Transactional
    public boolean validarAcesso(
            String jti,
            String matricula,
            Instant emitidoEm,
            boolean renovarAtividade) {
        if (jti == null || matricula == null || !sessoes.estaAtiva(jti, matricula)) {
            if (jti != null) {
                ultimaAtividadePorJti.remove(jti);
            }
            return false;
        }

        Instant agora = relogio.instant();
        Instant ultimaAtividade = ultimaAtividadePorJti.get(jti);
        if (ultimaAtividade == null) {
            ultimaAtividade = emitidoEm != null ? emitidoEm : agora;
        }

        if (!dentroDaInatividade(ultimaAtividade, limiteInatividade(agora))) {
            ultimaAtividadePorJti.remove(jti);
            sessoes.revogar(jti, matricula, agora);
            return false;
        }

        if (renovarAtividade) {
            ultimaAtividadePorJti.put(jti, agora);
        } else {
            ultimaAtividadePorJti.putIfAbsent(jti, ultimaAtividade);
        }
        return true;
    }

    public static long validadeMaximaJwt(long inatividadeSegundos) {
        return Math.max(inatividadeSegundos * 16, 28_800);
    }

    private Instant limiteInatividade(Instant agora) {
        return agora.minus(inatividadeMaxima);
    }

    private Instant limiteEmissao(Instant agora) {
        return agora.minusSeconds(validadeMaximaJwt(inatividadeMaxima.toSeconds()));
    }

    private static boolean dentroDaInatividade(Instant ultimaAtividade, Instant limite) {
        return ultimaAtividade.isAfter(limite);
    }

    public List<SessaoConsultada> listarRecentes(String matricula) {
        Instant agora = relogio.instant();
        Instant limite = limiteInatividade(agora);
        Instant emissaoMinima = limiteEmissao(agora);
        return sessoes.listarRecentes(matricula).stream().map(sessao -> {
            Instant emissao = sessao.getCriadaEm().truncatedTo(ChronoUnit.SECONDS);
            Instant atividade = ultimaAtividadePorJti.get(sessao.getJti());
            boolean ativa = sessao.estaAtiva() && !emissao.isBefore(emissaoMinima)
                    && dentroDaInatividade(atividade == null ? emissao : atividade, limite);
            return new SessaoConsultada(sessao.getJti(), sessao.getCriadaEm(),
                    atividade == null ? sessao.getCriadaEm() : atividade, ativa);
        }).toList();
    }

    @Transactional
    public void revogarUma(String matricula, String jti) {
        if (!sessoes.revogar(jti, matricula, relogio.instant()) && !sessoes.existe(jti, matricula)) {
            throw new SessaoFuncionarioNaoEncontradaException();
        }
    }

    public record SessaoConsultada(String jti, Instant criadaEm, Instant ultimaAtividadeEm, boolean ativa) {}

    @Transactional
    public void revogarTodas(String matricula) {
        sessoes.revogarTodas(matricula, relogio.instant());
    }

    @Transactional
    public void encerrar(String jti, String matricula) {
        if (jti != null) {
            ultimaAtividadePorJti.remove(jti);
        }
        if (!sessoes.revogar(jti, matricula, relogio.instant())) {
            throw new InsufficientAuthenticationException("Autenticação necessária ou token inválido.");
        }
    }
}
