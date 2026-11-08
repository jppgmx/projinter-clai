package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.controller.LoginFuncionarioController;
import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.repositorio.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repositorio.FuncionarioContaRepository.Conta;
import br.edu.ifpb.clai.backend.seguranca.JwtSecurityConfig;
import br.edu.ifpb.clai.backend.servico.LoginFuncionarioService;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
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

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(LoginFuncionarioController.class)
@Import({JwtSecurityConfig.class, LoginFuncionarioService.class})
class LoginFuncionarioTests {
    @Autowired MockMvc mvc;
    @Autowired PasswordEncoder senhas;
    @Autowired JwtEncoder jwt;
    @Autowired ObjectMapper json;
    @MockitoBean FuncionarioContaRepository contas;

    @DynamicPropertySource
    static void configurarJwt(DynamicPropertyRegistry registry) {
        String chave = PostgresIntegrationSupport.gerarChaveJwtDeTeste();
        registry.add("JWT_SECRET", () -> chave);
    }

    @Test
    void loginEmiteTokenEConsultaIdentidadeEmOutraRequisicao() throws Exception {
        String senha = UUID.randomUUID().toString();
        var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "ADMIN");
        when(contas.buscarPorMatricula("TESTE-42"))
                .thenReturn(Optional.of(new Conta(identidade, senhas.encode(senha))));

        String resposta = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(new LoginFuncionarioController.Login("TESTE-42", senha))))
                .andExpect(status().isOk())
                .andExpect(cookie().doesNotExist("JSESSIONID"))
                .andExpect(jsonPath("$.tipo").value("Bearer"))
                .andReturn().getResponse().getContentAsString();
        String token = json.readTree(resposta).get("token").asString();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(42))
                .andExpect(jsonPath("$.matricula").value("TESTE-42"))
                .andExpect(jsonPath("$.papeisSetoriais[0]").value("SETOR_DE_TESTE"))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.senhaHash").doesNotExist())
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void retornaMesmoErroParaSenhaIncorretaEMatriculaInexistente() throws Exception {
        var identidade = new IdentidadeAutenticada(42, "TESTE-42", List.of("SETOR_DE_TESTE"), "USER");
        when(contas.buscarPorMatricula("TESTE-42")).thenReturn(Optional.of(
                new Conta(identidade, senhas.encode(UUID.randomUUID().toString()))));

        for (String matricula : List.of("TESTE-42", "INEXISTENTE")) {
            var login = new LoginFuncionarioController.Login(matricula, UUID.randomUUID().toString());
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                            .content(json.writeValueAsString(login)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.erro").value("Credenciais inválidas."));
        }
    }

    @Test
    void bloqueiaAcessoAnonimoETokenInvalido() throws Exception {
        mvc.perform(get("/api/estudantes"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.erro").isString());

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalido"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.erro").isString());
    }

    @Test
    void bloqueiaTokenExpiradoMesmoComAssinaturaValida() throws Exception {
        Instant agora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(JwtSecurityConfig.ISSUER).subject("42")
                .issuedAt(agora.minusSeconds(600)).expiresAt(agora.minusSeconds(1))
                .build();
        String token = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.erro").isString());
    }
}
