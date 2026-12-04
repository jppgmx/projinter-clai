package br.edu.ifpb.clai.backend;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
class GestaoContaFuncionarioPostgresTests extends PostgresIntegrationSupport {
    private static final String ROTA = "/api/admin/contas";
    private static final String SENHA = "senha-ficticia";

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder senhas;
    @Autowired ObjectMapper json;

    @Test
    void criaListaOrdenadaEFiltraContasPelaMatriculaRoleEAtividade() throws Exception {
        String admin = login(provisionarAdmin());
        String prefixo = matriculaTeste();
        long id = criarConta(admin, prefixo + "-B");
        criarConta(admin, prefixo + "-A");

        mvc.perform(get(ROTA).header("Authorization", admin).param("busca", prefixo.toLowerCase())
                        .param("role", "USER").param("ativa", "true").param("tamanho", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].matricula").value(prefixo + "-A"))
                .andExpect(jsonPath("$.conteudo.length()").value(1))
                .andExpect(jsonPath("$.pagina").value(0))
                .andExpect(jsonPath("$.total").value(2));

        mvc.perform(get(ROTA).header("Authorization", admin).param("busca", prefixo)
                        .param("role", "").param("ativa", "").param("tamanho", "1").param("pagina", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].matricula").value(prefixo + "-B"))
                .andExpect(jsonPath("$.total").value(2));

        mvc.perform(patch(ROTA + "/{id}/desativar", id).header("Authorization", admin))
                .andExpect(status().isOk());
        mvc.perform(get(ROTA).header("Authorization", admin).param("busca", prefixo)
                        .param("role", "USER").param("ativa", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].matricula").value(prefixo + "-B"))
                .andExpect(jsonPath("$.total").value(1));
    }

    @Test
    void revogaTodasAsSessoesAoAlterarRolePapeisOuDesativar() throws Exception {
        String admin = login(provisionarAdmin());
        String matricula = matriculaTeste();
        long id = criarConta(admin, matricula);

        var tokens = List.of(login(matricula), login(matricula));
        editar(admin, id, "ADMIN", "SETOR");
        verificarRevogacao(matricula, tokens, 2);

        tokens = List.of(login(matricula), login(matricula));
        mvc.perform(get(ROTA).header("Authorization", tokens.getFirst())).andExpect(status().isOk());
        editar(admin, id, "ADMIN", "OUTRO_SETOR");
        verificarRevogacao(matricula, tokens, 4);

        tokens = List.of(login(matricula), login(matricula));
        mvc.perform(patch(ROTA + "/{id}/desativar", id).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativa").value(false));
        verificarRevogacao(matricula, tokens, 6);

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(dadosLogin(matricula)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Credenciais inválidas."));

        mvc.perform(patch(ROTA + "/{id}/ativar", id).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativa").value(true));
        mvc.perform(get("/api/auth/me").header("Authorization", tokens.getFirst()))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").header("Authorization", login(matricula)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.papeisSetoriais[0]").value("OUTRO_SETOR"));
        mvc.perform(get("/api/auth/me").header("Authorization", admin)).andExpect(status().isOk());
    }

    @Test
    void registraUltimoAcessoEEncerraSessoesDaConta() throws Exception {
        String admin = login(provisionarAdmin());
        String matricula = matriculaTeste();
        long id = criarConta(admin, matricula);
        mvc.perform(get(ROTA).header("Authorization", admin).param("busca", matricula))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].ultimoAcessoEm").value(nullValue()));

        String primeiro = login(matricula);
        String segundo = login(matricula);
        jdbc.update("""
                INSERT INTO funcionario_sessao (jti, matricula, criada_em)
                SELECT ? || i, ?, now() - (i + 1) * interval '1 day' FROM generate_series(1, 51) AS i
                """, "SESS-" + UUID.randomUUID().toString().substring(0, 12), matricula);

        String corpo = mvc.perform(get(ROTA + "/{id}/sessoes", id).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(50))
                .andExpect(jsonPath("$[0].ativa").value(true))
                .andExpect(jsonPath("$[1].ativa").value(true))
                .andExpect(jsonPath("$[2].ativa").value(false))
                .andReturn().getResponse().getContentAsString();
        JsonNode recente = json.readTree(corpo).get(0);
        mvc.perform(get(ROTA).header("Authorization", admin).param("busca", matricula))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].ultimoAcessoEm").value(recente.get("criadaEm").asString()));
        String sessaoId = recente.get("id").asString();
        mvc.perform(delete(ROTA + "/{id}/sessoes/{sessaoId}", criarConta(admin, matriculaTeste()), sessaoId)
                        .header("Authorization", admin))
                .andExpect(status().isNotFound());
        mvc.perform(delete(ROTA + "/{id}/sessoes/{sessaoId}", id, sessaoId).header("Authorization", admin))
                .andExpect(status().isNoContent());
        assertThat(List.of(statusSessao(primeiro), statusSessao(segundo))).containsExactlyInAnyOrder(200, 401);

        mvc.perform(delete(ROTA + "/{id}/sessoes", id).header("Authorization", admin))
                .andExpect(status().isNoContent());
        assertThat(List.of(statusSessao(primeiro), statusSessao(segundo))).containsExactly(401, 401);
    }

    @Test
    void trocaSenhaEInvalidaTokensAnteriores() throws Exception {
        String admin = login(provisionarAdmin());
        String matricula = matriculaTeste();
        long id = criarConta(admin, matricula);
        var tokens = List.of(login(matricula), login(matricula));
        String novaSenha = "nova-senha-ficticia";
        mvc.perform(put(ROTA + "/{id}/senha", id).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("novaSenha", novaSenha))))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
        verificarRevogacao(matricula, tokens, 2);

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(dadosLogin(matricula)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Credenciais inválidas."));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("matricula", matricula, "senha", novaSenha))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.senhaHash").doesNotExist()).andExpect(jsonPath("$.novaSenha").doesNotExist());
    }

    private int statusSessao(String token) throws Exception {
        return mvc.perform(get("/api/auth/me").header("Authorization", token)).andReturn().getResponse().getStatus();
    }

    private void verificarRevogacao(String matricula, List<String> tokens, long totalRevogadas) throws Exception {
        for (String token : tokens) {
            mvc.perform(get("/api/auth/me").header("Authorization", token)).andExpect(status().isUnauthorized());
        }
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM funcionario_sessao WHERE matricula = ? AND revogada_em IS NOT NULL
                """, Long.class, matricula)).isEqualTo(totalRevogadas);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM funcionario_sessao WHERE matricula = ? AND revogada_em IS NULL
                """, Long.class, matricula)).isZero();
    }

    private void editar(String admin, long id, String role, String papel) throws Exception {
        mvc.perform(put(ROTA + "/{id}", id).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"role":"%s","papeisSetoriais":["%s"]}
                                """.formatted(role, papel)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value(role))
                .andExpect(jsonPath("$.papeisSetoriais[0]").value(papel));
    }

    private long criarConta(String admin, String matricula) throws Exception {
        String resposta = mvc.perform(post(ROTA).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"matricula":"%s","senha":"%s","role":"USER","papeisSetoriais":["SETOR"]}
                                """.formatted(matricula, SENHA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ativa").value(true))
                .andExpect(jsonPath("$.senhaHash").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(resposta).get("id").asLong();
    }

    private String provisionarAdmin() {
        String matricula = matriculaTeste();
        jdbc.update("""
                INSERT INTO funcionario_conta (matricula, senha_hash, role, papeis_setoriais)
                VALUES (?, ?, 'ADMIN', ARRAY['SETOR'])
                """, matricula, senhas.encode(SENHA));
        return matricula;
    }

    private static String matriculaTeste() {
        return "ADM-TESTE-" + UUID.randomUUID().toString().substring(0, 12);
    }

    private String login(String matricula) throws Exception {
        String resposta = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(dadosLogin(matricula)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(resposta).get("token").asString();
    }

    private static String dadosLogin(String matricula) {
        return """
                {"matricula":"%s","senha":"%s"}
                """.formatted(matricula, SENHA);
    }
}
