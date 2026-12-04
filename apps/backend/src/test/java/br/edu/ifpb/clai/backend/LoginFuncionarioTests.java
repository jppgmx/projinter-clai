package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.controller.LoginFuncionarioController;
import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository.Conta;
import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import br.edu.ifpb.clai.backend.config.JwtSecurityConfig;
import br.edu.ifpb.clai.backend.service.FuncionarioSessaoService;
import br.edu.ifpb.clai.backend.service.LoginFuncionarioService;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.hamcrest.Matchers.matchesPattern;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(LoginFuncionarioController.class)
@Import({JwtSecurityConfig.class, LoginFuncionarioService.class, FuncionarioSessaoService.class})
class LoginFuncionarioTests {
    @Autowired MockMvc mvc;
    @Autowired PasswordEncoder senhas;
    @Autowired JwtEncoder jwt;
    @Autowired ObjectMapper json;
    @Autowired FuncionarioSessaoService servicoSessoes;
    @MockitoBean FuncionarioContaRepository contas;
    @MockitoBean FuncionarioSessaoRepository sessoes;

    @DynamicPropertySource
    static void configurarJwt(DynamicPropertyRegistry registry) {
        String chave = PostgresIntegrationSupport.gerarChaveJwtDeTeste();
        registry.add("JWT_SECRET", () -> chave);
    }

    @Test
    void loginEmiteTokenEConsultaIdentidadeEmOutraRequisicao() throws Exception {
        String senha = UUID.randomUUID().toString();
        var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "ADMIN");
        when(contas.buscarParaLogin("TESTE-42"))
                .thenReturn(Optional.of(new Conta(identidade, senhas.encode(senha), true)));

        String resposta = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(new LoginFuncionarioController.Login("TESTE-42", senha))))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(cookie().doesNotExist("JSESSIONID"))
                .andExpect(jsonPath("$.tipo").value("Bearer"))
                .andReturn().getResponse().getContentAsString();
        String token = json.readTree(resposta).get("token").asString();
        var jti = ArgumentCaptor.forClass(String.class);
        verify(sessoes).registrar(jti.capture(), eq("TESTE-42"), any(Instant.class));
        when(sessoes.estaAtiva(jti.getValue(), "TESTE-42")).thenReturn(true);

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.id").value(42))
                .andExpect(jsonPath("$.matricula").value("TESTE-42"))
                .andExpect(jsonPath("$.papeisSetoriais[0]").value("SETOR_DE_TESTE"))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.senhaHash").doesNotExist())
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void loginDeContaInativaComSenhaCorretaRetornaCredenciaisInvalidas() throws Exception {
        String senha = UUID.randomUUID().toString();
        var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "ADMIN");
        when(contas.buscarParaLogin("TESTE-42"))
                .thenReturn(Optional.of(new Conta(identidade, senhas.encode(senha), false)));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(new LoginFuncionarioController.Login("TESTE-42", senha))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Credenciais inválidas."))
                .andExpect(jsonPath("$.token").doesNotExist());
        verify(sessoes, never()).registrar(any(), any(), any());
    }

    @Test
    void logoutRevogaSessaoERejeitaReusoDoToken() throws Exception {
        String jti = UUID.randomUUID().toString();
        String token = emitirTokenValido(jti);
        when(sessoes.estaAtiva(jti, "TESTE-42")).thenReturn(true);
        when(sessoes.revogar(eq(jti), eq("TESTE-42"), any(Instant.class))).thenReturn(true);
        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(cookie().doesNotExist("JSESSIONID"));
        verify(sessoes).revogar(eq(jti), eq("TESTE-42"), any(Instant.class));
        when(sessoes.estaAtiva(jti, "TESTE-42")).thenReturn(false);

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Autenticação necessária ou token inválido."));
    }

    @Test
    void rejeitaLogoutSemTokenOuComTokenInvalido() throws Exception {
        String erro = "Autenticação necessária ou token inválido.";
        mvc.perform(post("/api/auth/logout"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value(erro));
        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer invalido"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value(erro));
    }

    @Test
    void rejeitaTokenNaoExpiradoSemSessaoRegistrada() throws Exception {
        String token = emitirTokenValido(UUID.randomUUID().toString());
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Autenticação necessária ou token inválido."));
    }

    private String emitirTokenValido(String jti) {
        Instant agora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(JwtSecurityConfig.ISSUER).subject("42")
                .id(jti).claim("matricula", "TESTE-42")
                .issuedAt(agora).expiresAt(agora.plusSeconds(600))
                .build();
        return jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }

    @Test
    void retornaMesmoErroParaSenhaIncorretaEMatriculaInexistente() throws Exception {
        var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "USER");
        when(contas.buscarParaLogin("TESTE-42")).thenReturn(Optional.of(
                new Conta(identidade, senhas.encode(UUID.randomUUID().toString()), true)));

        for (String matricula : List.of("TESTE-42", "INEXISTENTE")) {
            var login = new LoginFuncionarioController.Login(matricula, UUID.randomUUID().toString());
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(login)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value("Credenciais inválidas."));
        }
    }

    @Test
    void bloqueiaAcessoAnonimoETokenInvalido() throws Exception {
        mvc.perform(get("/api/estudantes"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").isString());

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalido"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").isString());
    }

    @Test
    void bloqueiaTokenExpiradoMesmoComAssinaturaValida() throws Exception {
        Instant agora = Instant.now();
        String jti = UUID.randomUUID().toString();
        when(sessoes.estaAtiva(jti, "TESTE-42")).thenReturn(true);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(JwtSecurityConfig.ISSUER).subject("42")
                .id(jti).claim("matricula", "TESTE-42")
                .issuedAt(agora.minusSeconds(600)).expiresAt(agora.minusSeconds(1))
                .build();
        String token = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();

        String erro = "Autenticação necessária ou token inválido.";
        var noStore = matchesPattern("(?:.*,\\s*)?no-store(?:\\s*,.*)?");
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("WWW-Authenticate", "Bearer"))
                .andExpect(header().string("Cache-Control", noStore))
                .andExpect(jsonPath("$.detail").value(erro));
        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("WWW-Authenticate", "Bearer"))
                .andExpect(header().string("Cache-Control", noStore))
                .andExpect(jsonPath("$.detail").value(erro));
        verify(sessoes, never()).revogar(any(), any(), any());
    }

    @Test
    void expiraSessaoAposTrintaMinutosDeInatividadeERenovaApenasComAtividadeValida() throws Exception {
        Instant inicio = Instant.now();
        try {
            servicoSessoes.definirRelogio(java.time.Clock.fixed(inicio, java.time.ZoneOffset.UTC));
            String senha = UUID.randomUUID().toString();
            var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "USER");
            when(contas.buscarParaLogin("TESTE-42"))
                    .thenReturn(Optional.of(new Conta(identidade, senhas.encode(senha), true)));

            String resposta = mvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(new LoginFuncionarioController.Login("TESTE-42", senha))))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            String token = json.readTree(resposta).get("token").asString();
            var jtiCaptor = ArgumentCaptor.forClass(String.class);
            verify(sessoes).registrar(jtiCaptor.capture(), eq("TESTE-42"), eq(inicio));
            String jti = jtiCaptor.getValue();
            when(sessoes.estaAtiva(jti, "TESTE-42")).thenReturn(true);

            // t = +20 min: atividade válida renova o prazo para t = +50 min
            Instant t20 = inicio.plusSeconds(20 * 60);
            servicoSessoes.definirRelogio(java.time.Clock.fixed(t20, java.time.ZoneOffset.UTC));
            mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk());

            // t = +35 min (35 min após login, mas apenas 15 min após a atividade em t20): continua ativa e renova para t = +65 min
            Instant t35 = inicio.plusSeconds(35 * 60);
            servicoSessoes.definirRelogio(java.time.Clock.fixed(t35, java.time.ZoneOffset.UTC));
            mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk());

            // t = +50 min: verificação automática/polling (X-Session-Check: true) passa, mas NÃO renova o prazo
            Instant t50 = inicio.plusSeconds(50 * 60);
            servicoSessoes.definirRelogio(java.time.Clock.fixed(t50, java.time.ZoneOffset.UTC));
            mvc.perform(get("/api/auth/me")
                            .header("Authorization", "Bearer " + token)
                            .header(JwtSecurityConfig.HEADER_VERIFICACAO_AUTOMATICA, "true"))
                    .andExpect(status().isOk());

            // t = +65 min (30 min sem atividade válida desde t35): expira e revoga a sessão no servidor
            Instant t65 = inicio.plusSeconds(65 * 60);
            servicoSessoes.definirRelogio(java.time.Clock.fixed(t65, java.time.ZoneOffset.UTC));
            when(sessoes.revogar(jti, "TESTE-42", t65)).thenReturn(true);

            mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isUnauthorized())
                    .andExpect(header().string("WWW-Authenticate", "Bearer"))
                    .andExpect(jsonPath("$.detail").value("Autenticação necessária ou token inválido."));
            verify(sessoes).revogar(jti, "TESTE-42", t65);
        } finally {
            servicoSessoes.definirRelogio(java.time.Clock.systemUTC());
        }
    }
}
