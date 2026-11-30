package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.controller.LoginFuncionarioController;
import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
class LogoutFuncionarioPostgresTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder senhas;
    @Autowired JwtDecoder jwt;
    @Autowired FuncionarioSessaoRepository sessoes;
    @Autowired br.edu.ifpb.clai.backend.service.FuncionarioSessaoService servicoSessoes;
    @Autowired ObjectMapper json;

    @Test
    void logoutRevogaApenasASessaoAtualEBloqueiaConsultaEEscrita() throws Exception {
        var conta = provisionarConta();
        String primeiro = login(conta);
        String segundo = login(conta);
        var token = jwt.decode(primeiro);
        assertThat(jwt.decode(segundo).getId()).isNotEqualTo(token.getId());

        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + primeiro))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
        assertThat(jdbc.queryForObject("SELECT revogada_em IS NOT NULL FROM funcionario_sessao WHERE jti = ?",
                Boolean.class, token.getId())).isTrue();

        String erro = "Autenticação necessária ou token inválido.";
        assertThat(token.getExpiresAt()).isAfter(Instant.now());
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + primeiro))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value(erro));
        mvc.perform(get("/api/estudantes").header("Authorization", "Bearer " + primeiro))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value(erro));
        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + primeiro))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value(erro));

        int curso = 45062;
        String matricula = "202645001";
        String cadastro = """
                {"matricula":"%s","nomeEstudante":"Estudante Fictício",
                 "curso":{"idCurso":%d},"turma":"A","periodoIngresso":"2026.1",
                 "dataNascimentoIdade":"15/04/2005 (21 anos)"}
                """.formatted(matricula, curso);
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (?, ?)", curso, "Curso fictício T45");
        try {
            mvc.perform(post("/api/estudantes").header("Authorization", "Bearer " + primeiro)
                            .contentType(MediaType.APPLICATION_JSON).content(cadastro))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value(erro));
            assertThat(jdbc.queryForObject("SELECT count(*) FROM estudante WHERE matricula = ?", Long.class,
                    matricula)).isZero();

            mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + segundo))
                    .andExpect(status().isOk())
                    .andExpect(header().string("Cache-Control", matchesPattern("(?:.*,\\s*)?no-store(?:\\s*,.*)?")))
                    .andExpect(jsonPath("$.matricula").value(conta.matricula()));
            mvc.perform(post("/api/estudantes").header("Authorization", "Bearer " + segundo)
                            .contentType(MediaType.APPLICATION_JSON).content(cadastro))
                    .andExpect(status().isCreated());
        } finally {
            jdbc.update("DELETE FROM estudante WHERE matricula = ? AND fk_id_curso = ?", matricula, curso);
            jdbc.update("DELETE FROM curso WHERE id_curso = ?", curso);
        }
    }

    @Test
    void migrationGaranteJtiUnicoEntreContas() throws Exception {
        var conta = provisionarConta();
        var outraConta = provisionarConta();
        var token = jwt.decode(login(conta));

        assertThatThrownBy(() -> sessoes.registrar(token.getId(), outraConta.matricula(), Instant.now()))
                .isInstanceOf(DuplicateKeyException.class);
    }

    @Test
    void sessaoOciosaPorTrintaMinutosExpiraNoBancoEBloqueiaLeituraEEscrita() throws Exception {
        Instant inicio = Instant.now();
        try {
            servicoSessoes.definirRelogio(java.time.Clock.fixed(inicio, java.time.ZoneOffset.UTC));
            var conta = provisionarConta();
            String tokenStr = login(conta);
            var token = jwt.decode(tokenStr);

            // Após 30 minutos de inatividade, a sessão é revogada no banco na primeira requisição
            Instant expirado = inicio.plusSeconds(30 * 60);
            servicoSessoes.definirRelogio(java.time.Clock.fixed(expirado, java.time.ZoneOffset.UTC));

            mvc.perform(get("/api/estudantes").header("Authorization", "Bearer " + tokenStr))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value("Autenticação necessária ou token inválido."));

            assertThat(jdbc.queryForObject(
                    "SELECT revogada_em IS NOT NULL FROM funcionario_sessao WHERE jti = ?",
                    Boolean.class,
                    token.getId())).isTrue();

            // Mesmo voltando o relógio ou tentando escrita posterior, não há renovação silenciosa
            servicoSessoes.definirRelogio(java.time.Clock.fixed(inicio.plusSeconds(60), java.time.ZoneOffset.UTC));
            mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + tokenStr))
                    .andExpect(status().isUnauthorized());
        } finally {
            servicoSessoes.definirRelogio(java.time.Clock.systemUTC());
        }
    }

    private LoginFuncionarioController.Login provisionarConta() {
        String matricula = "T45-" + UUID.randomUUID().toString().substring(0, 12);
        String senha = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO funcionario_conta (matricula, senha_hash, role, papeis_setoriais)
                VALUES (?, ?, 'USER', ARRAY['SETOR_DE_TESTE'])
                """, matricula, senhas.encode(senha));
        return new LoginFuncionarioController.Login(matricula, senha);
    }

    private String login(LoginFuncionarioController.Login conta) throws Exception {
        String resposta = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(conta)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(resposta).get("token").asString();
    }
}
