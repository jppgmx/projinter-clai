package br.edu.ifpb.clai.backend;

import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class PeiControllerTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    private static final String BASE = "/api/peis";
    private static final String PEDIDO = """
            {"matriculaEstudante":" PEI66 ","periodoLetivo":"2026.1","dados":{
                "historico":" Teste inicial ","necessidadesEspecificas":"Material acessível",
                "conhecimentosHabilidadesInteresses":"Leitura","dificuldadesApresentadas":"Texto pequeno",
                "propostasAdaptacoes":"Ampliar fonte"}}
            """;

    @BeforeEach
    void preparar() {
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (666, 'Curso fictício')");
        jdbc.update("""
                INSERT INTO estudante (matricula, fk_id_curso, turma, nome_estudante, periodo_ingresso, data_nascimento_idade)
                VALUES ('PEI66', 666, 'A', 'Álvaro Fictício', '2026.1', '2005-01-01')
                """);
    }

    private String criar() throws Exception {
        return mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(PEDIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.matriculaEstudante").value("PEI66"))
                .andExpect(jsonPath("$.dados.historico").value("Teste inicial"))
                .andExpect(jsonPath("$.nomeCurso").value("Curso fictício"))
                .andReturn().getResponse().getHeader("Location");
    }

    @Test
    void editaSomenteCamposEnviados() throws Exception {
        var url = criar();
        mvc.perform(put(url).contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"historico":" Atualizado "}
                        """))
                .andExpect(status().isOk());
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.dados.historico").value("Atualizado"))
                .andExpect(jsonPath("$.dados.propostasAdaptacoes").value("Ampliar fonte"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void mantemHistoricoSemDoisAtivos() throws Exception {
        var primeiro = criar();
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(PEDIDO))
                .andExpect(status().isConflict());
        mvc.perform(delete(primeiro)).andExpect(status().isNoContent());
        mvc.perform(get(primeiro)).andExpect(jsonPath("$.ativo").value(false));
        var segundo = criar();
        mvc.perform(patch(primeiro + "/ativar")).andExpect(status().isConflict());
        mvc.perform(delete(segundo)).andExpect(status().isNoContent());
        mvc.perform(patch(primeiro + "/ativar")).andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(true));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM pei WHERE fk_matricula_estudante = 'PEI66'",
                Integer.class)).isEqualTo(2);
    }

    @Test
    void paginaFiltraESuprimeDadosPedagogicos() throws Exception {
        criar();
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON)
                .content(PEDIDO.replace("\"dados\":", "\"ativo\":false,\"dados\":")))
                .andExpect(status().isCreated());
        mvc.perform(get(BASE).param("nome", "alvaro").param("matricula", "pei66")
                        .param("pagina", "1").param("tamanho", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andExpect(jsonPath("$.itens[0].matriculaEstudante").value("PEI66"))
                .andExpect(jsonPath("$.itens[0].dados").doesNotExist());
        mvc.perform(get(BASE).param("ativo", "false").param("matricula", "PEI66"))
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.itens[0].ativo").value(false));
        mvc.perform(get(BASE).param("nome", "%")).andExpect(jsonPath("$.itens").isEmpty());
    }

    @Test
    void rejeitaDadosInvalidosEReferenciasInexistentes() throws Exception {
        mvc.perform(get(BASE).param("tamanho", "101")).andExpect(status().isBadRequest());
        mvc.perform(get(BASE + "/" + UUID.randomUUID())).andExpect(status().isNotFound());
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(PEDIDO.replace("PEI66", "AUSENTE")))
                .andExpect(status().isNotFound());
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(PEDIDO.replace("2026.1", " ")))
                .andExpect(status().isBadRequest());
        mvc.perform(put(criar()).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void usuarioComumNaoAlteraSituacao() throws Exception {
        var url = criar();
        mvc.perform(delete(url)).andExpect(status().isForbidden());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isForbidden());
    }

    @Test
    void exigeAsCincoSecoesNoCadastroENaoPermiteApagarNaEdicao() throws Exception {
        var campos = new String[]{"historico", "necessidadesEspecificas", "conhecimentosHabilidadesInteresses",
                "dificuldadesApresentadas", "propostasAdaptacoes"};
        for (String campo : campos) {
            String incompleto = PEDIDO.replaceFirst("\"" + campo + "\":\"[^\"]*\"", "\"" + campo + "\":null");
            mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(incompleto))
                    .andExpect(status().isBadRequest());
        }
        var url = criar();
        for (String campo : campos) {
            String outro = campo.equals("historico") ? "necessidadesEspecificas" : "historico";
            mvc.perform(put(url).contentType(MediaType.APPLICATION_JSON)
                    .content("""
                            {"%s":"   ","%s":"Outro"}
                            """.formatted(campo, outro)))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.dados.historico").value("Teste inicial"))
                .andExpect(jsonPath("$.dados.necessidadesEspecificas").value("Material acessível"));
    }

    @Test
    void rejeitaConteudoEmBrancoOuAcimaDoLimite() throws Exception {
        var url = criar();
        mvc.perform(put(url).contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"historico":"   "}
                        """)).andExpect(status().isBadRequest());
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON)
                .content(PEDIDO.replace("Teste inicial", "x".repeat(10001))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "OUTRO")
    void negaConsultaForaDosPerfisPermitidos() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isForbidden());
    }

    @Test
    @WithAnonymousUser
    void exigeAutenticacao() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isUnauthorized());
    }
}
