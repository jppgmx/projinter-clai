package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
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

        if (!agora.isBefore(ultimaAtividade.plus(inatividadeMaxima))) {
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
