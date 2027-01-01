package br.edu.ifpb.clai.backend.config;

import br.edu.ifpb.clai.backend.exception.ApiExceptionHandler;
import br.edu.ifpb.clai.backend.service.FuncionarioSessaoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tools.jackson.databind.ObjectMapper;

@Configuration
public class JwtSecurityConfig {
    public static final String ISSUER = "clai";
    public static final String HEADER_VERIFICACAO_AUTOMATICA = "X-Session-Check";

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http, ObjectMapper json) throws Exception {
        JwtGrantedAuthoritiesConverter authorities = new JwtGrantedAuthoritiesConverter();
        authorities.setAuthoritiesClaimName("role");
        authorities.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter authentication = new JwtAuthenticationConverter();
        authentication.setJwtGrantedAuthoritiesConverter(jwt -> {
            var permissoes = new ArrayList<>(authorities.convert(jwt));
            String nivel = jwt.getClaimAsString("nivelRestricao");
            if ("RESTRICAO_MODERADA".equals(nivel) || "SUPER_RESTRICAO".equals(nivel)) {
                permissoes.add(new SimpleGrantedAuthority(nivel));
            }
            if (Boolean.TRUE.equals(jwt.getClaimAsBoolean("autorizacaoSaude"))) {
                permissoes.add(new SimpleGrantedAuthority("AUTH_SAUDE"));
            }
            return permissoes;
        });

        String[] leitura = {"ADMIN", "COORDENADOR", "CLAI_PSICOPEDAGOGO", "USER", "PROFESSOR", "ALUNO_APOIADOR"};
        String[] equipe = {"ROLE_ADMIN", "ROLE_COORDENADOR", "ROLE_CLAI_PSICOPEDAGOGO",
                "RESTRICAO_MODERADA", "SUPER_RESTRICAO"};
        String[] docentes = {"ADMIN", "COORDENADOR", "CLAI_PSICOPEDAGOGO", "PROFESSOR"};

        AuthenticationEntryPoint naoAutenticado = (request, response, exception) -> {
            response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
            escreverProblemDetail(
                    json,
                    request,
                    response,
                    HttpStatus.UNAUTHORIZED,
                    "Não autenticado",
                    "Autenticação necessária ou token inválido."
            );
        };

        return http.securityMatcher("/api", "/api/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/usuarios", "/api/usuarios/**").hasAnyRole("ADMIN", "COORDENADOR")
                        .requestMatchers("/api/vinculos", "/api/vinculos/**").hasRole("COORDENADOR")
                        .requestMatchers("/api/auth/me", "/api/auth/logout").authenticated()
                        .requestMatchers("/api/estudos-caso/*/documentos/**").hasAuthority("AUTH_SAUDE")
                        .requestMatchers(HttpMethod.GET, "/api/cursos", "/api/estudantes/**",
                                "/api/peis/**", "/api/peas/**", "/api/rais/**", "/api/planos-acao",
                                "/api/estudos-caso", "/api/estudos-caso/{id:[0-9]+}").hasAnyRole(leitura)
                        .requestMatchers(HttpMethod.DELETE, "/api/peas/**", "/api/rais/**").hasAnyRole(docentes)
                        .requestMatchers(HttpMethod.PATCH, "/api/peas/**", "/api/rais/**").hasAnyRole(docentes)
                        .requestMatchers("/api/peas/**", "/api/rais/**")
                                .hasAnyRole("ADMIN", "COORDENADOR", "CLAI_PSICOPEDAGOGO", "PROFESSOR", "USER")
                        .requestMatchers(HttpMethod.DELETE, "/api/peis/**").hasAnyAuthority(equipe)
                        .requestMatchers(HttpMethod.PATCH, "/api/peis/**").hasAnyAuthority(equipe)
                        .requestMatchers("/api/estudantes/**", "/api/estudos-caso/**",
                                "/api/planos-acao/**", "/api/peis/**")
                                .hasAnyAuthority("ROLE_ADMIN", "ROLE_COORDENADOR", "ROLE_CLAI_PSICOPEDAGOGO",
                                        "ROLE_USER", "RESTRICAO_MODERADA", "SUPER_RESTRICAO")
                        .anyRequest().denyAll())
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(naoAutenticado)
                        .accessDeniedHandler((request, response, exception) ->
                                escreverProblemDetail(
                                        json,
                                        request,
                                        response,
                                        HttpStatus.FORBIDDEN,
                                        "Acesso negado",
                                        "Acesso negado."
                                )))
                .oauth2ResourceServer(server -> server.authenticationEntryPoint(naoAutenticado)
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(authentication)))
                .build();
    }

    @Bean
    SecretKey jwtSecret(@Value("${JWT_SECRET:}") String segredo) {
        byte[] chave;
        try {
            chave = Base64.getDecoder().decode(segredo);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("JWT_SECRET precisa estar em Base64.");
        }
        if (chave.length < 32) {
            throw new IllegalArgumentException("JWT_SECRET precisa conter pelo menos 32 bytes após decodificação.");
        }
        return new SecretKeySpec(chave, "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder(SecretKey jwtSecret) {
        return NimbusJwtEncoder.withSecretKey(jwtSecret).build();
    }

    @Bean
    JwtDecoder jwtDecoder(SecretKey jwtSecret, FuncionarioSessaoService sessoes) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(jwtSecret).build();
        JwtTimestampValidator tempo = new JwtTimestampValidator(Duration.ZERO);
        tempo.setAllowEmptyExpiryClaim(false);
        decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(List.of(tempo, new JwtIssuerValidator(ISSUER))));
        return token -> {
            Jwt jwt = decoder.decode(token);
            boolean renovarAtividade = deveRenovarAtividadeNaRequisicaoAtual();
            if (!sessoes.validarAcesso(
                    jwt.getId(),
                    jwt.getClaimAsString("matricula"),
                    jwt.getIssuedAt(),
                    renovarAtividade)) {
                throw new BadJwtException("Autenticação necessária ou token inválido.");
            }
            return jwt;
        };
    }

    private static boolean deveRenovarAtividadeNaRequisicaoAtual() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs)) {
            return true;
        }
        HttpServletRequest request = attrs.getRequest();
        String automatica = request.getHeader(HEADER_VERIFICACAO_AUTOMATICA);
        if ("true".equalsIgnoreCase(automatica) || "1".equals(automatica)) {
            return false;
        }
        String uri = request.getRequestURI();
        if (uri == null) {
            return true;
        }
        if (uri.endsWith("/api/auth/logout")) {
            return false;
        }
        return true;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private static void escreverProblemDetail(
            ObjectMapper json,
            HttpServletRequest request,
            HttpServletResponse response,
            HttpStatus status,
            String titulo,
            String detalhe) throws IOException {
        ProblemDetail problem = ApiExceptionHandler.criarProblemDetail(status, titulo, detalhe, null);
        problem.setInstance(URI.create(request.getRequestURI()));
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        json.writeValue(response.getWriter(), problem);
    }
}
