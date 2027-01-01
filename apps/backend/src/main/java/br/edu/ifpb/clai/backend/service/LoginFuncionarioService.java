package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.config.JwtSecurityConfig;
import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository.Conta;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoginFuncionarioService {
    private static final long VIDA_MAXIMA_MINIMA_JWT_SEGUNDOS = 28800L;

    private final FuncionarioContaRepository contas;
    private final FuncionarioSessaoService sessoes;
    private final PasswordEncoder senhas;
    private final JwtEncoder jwt;
    private final long validadeSegundos;
    private final String hashInexistente;

    public LoginFuncionarioService(FuncionarioContaRepository contas, FuncionarioSessaoService sessoes,
                                   PasswordEncoder senhas, JwtEncoder jwt,
                                   @Value("${JWT_TTL_SECONDS:1800}") long validadeSegundos) {
        if (validadeSegundos <= 0) {
            throw new IllegalArgumentException("JWT_TTL_SECONDS precisa ser positivo.");
        }
        this.contas = contas;
        this.sessoes = sessoes;
        this.senhas = senhas;
        this.jwt = jwt;
        this.validadeSegundos = validadeSegundos;
        this.hashInexistente = senhas.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public Token autenticar(String matricula, String senha) {
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadCredentialsException("Credenciais inválidas.");
        }

        var conta = contas.buscarPorMatricula(matricula.strip());
        boolean senhaValida = senhas.matches(senha, conta.map(Conta::senhaHash).orElse(hashInexistente));
        if (!senhaValida || conta.isEmpty()) {
            throw new BadCredentialsException("Credenciais inválidas.");
        }

        IdentidadeAutenticada identidade = conta.get().identidade();
        Instant agora = sessoes.obterRelogio().instant();
        String jti = UUID.randomUUID().toString();
        long expiracaoCriptograficaSegundos = Math.max(validadeSegundos * 16, VIDA_MAXIMA_MINIMA_JWT_SEGUNDOS);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(JwtSecurityConfig.ISSUER)
                .id(jti)
                .subject(Long.toString(identidade.id()))
                .issuedAt(agora)
                .expiresAt(agora.plusSeconds(expiracaoCriptograficaSegundos))
                .claim("matricula", identidade.matricula())
                .claim("papeisSetoriais", identidade.papeisSetoriais())
                .claim("role", identidade.role())
                .claims(valores -> {
                    if (identidade.nome() != null) valores.put("nome", identidade.nome());
                })
                .claim("nivelRestricao", identidade.nivelRestricao())
                .claim("autorizacaoSaude", identidade.autorizacaoSaude())
                .build();
        String token = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
        sessoes.registrar(jti, identidade.matricula(), agora);
        return new Token(token, "Bearer", validadeSegundos);
    }

    public record Token(String token, String tipo, long expiraEmSegundos) {}
}
