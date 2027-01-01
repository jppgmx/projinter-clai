package br.edu.ifpb.clai.backend;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@Transactional
class AuditoriaTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired PasswordEncoder senhas;
    @Autowired TransactionTemplate transacoes;

    private static final String BASE = "/api/admin/auditoria";
    private static final String ESTUDANTES = "/api/estudantes";

    private record Sessao(long id, String autorizacao) {}

    private Sessao login(String matricula, String nome) throws Exception {
        String senha = UUID.randomUUID().toString();
        long id = jdbc.queryForObject("""
                INSERT INTO funcionario_conta (nome, matricula, senha_hash, role, papeis_setoriais)
                VALUES (?, ?, ?, 'ADMIN', ARRAY['Ensino']) RETURNING id
                """, Long.class, nome, matricula, senhas.encode(senha));
        var resposta = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsBytes(Map.of("matricula", matricula, "senha", senha))))
                .andExpect(status().isOk()).andReturn().getResponse();
        return new Sessao(id, "Bearer " + json.readTree(resposta.getContentAsString()).get("token").asString());
    }

    private byte[] estudante(String turma) {
        return json.writeValueAsBytes(Map.of("matricula", "74001", "nomeEstudante", "Estudante fictício",
                "curso", Map.of("idCurso", 740), "turma", turma, "periodoIngresso", "2026.1",
                "dataNascimentoIdade", "2005-01-01"));
    }

    private void prepararCurso() {
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (740, 'Curso fictício T74')");
    }

    private ResultActions historico(String pagina) throws Exception {
        return mvc.perform(get(BASE).with(user("admin").roles("ADMIN"))
                .param("entidade", "ESTUDANTE").param("entidadeId", "74001")
                .param("pagina", pagina).param("tamanho", "1"));
    }

    @Test
    void identificaAutoresPeloTokenEOrdenaDaAlteracaoMaisRecenteParaACriacao() throws Exception {
        prepararCurso();
        var autor = login("74011", "Gestor fictício");
        var editor = login("74012", null);
        mvc.perform(post(ESTUDANTES).header("Authorization", autor.autorizacao())
                        .contentType(MediaType.APPLICATION_JSON).content(estudante("A")))
                .andExpect(status().isCreated());
        mvc.perform(put(ESTUDANTES + "/74001").header("Authorization", editor.autorizacao())
                        .param("usuarioId", Long.toString(autor.id())).param("responsavel", "Outro")
                        .contentType(MediaType.APPLICATION_JSON).content(estudante("B")))
                .andExpect(status().isOk());
        jdbc.update("UPDATE funcionario_conta SET nome = ? WHERE id = ?", "Nome novo", autor.id());
        historico("0").andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2)).andExpect(jsonPath("$.itens.length()").value(1))
                .andExpect(jsonPath("$.itens[0].usuarioId").value((int) editor.id()))
                .andExpect(jsonPath("$.itens[0].responsavel").value("74012"))
                .andExpect(jsonPath("$.itens[0].acao").value("EDITAR"))
                .andExpect(jsonPath("$.itens[0].entidadeId").value("74001"))
                .andExpect(jsonPath("$.itens[0].registradoEm").isNotEmpty());
        historico("1").andExpect(jsonPath("$.itens[0].responsavel").value("Gestor fictício"))
                .andExpect(jsonPath("$.itens[0].acao").value("CRIAR"));
        mvc.perform(get(BASE).header("Authorization", autor.autorizacao())
                        .param("usuarioId", Long.toString(autor.id())).param("acao", "CRIAR")
                        .param("inicio", Instant.now().minusSeconds(60).toString())
                        .param("fim", Instant.now().plusSeconds(60).toString()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.itens[0].entidade").value("ESTUDANTE"));
        mvc.perform(get(BASE).header("Authorization", autor.autorizacao())
                        .param("inicio", Instant.now().plusSeconds(60).toString()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.itens").isEmpty());
    }

    @Test
    void consultasFalhasEOperacoesNegadasNaoGeramEventos() throws Exception {
        prepararCurso();
        var admin = user("gestor").roles("ADMIN");
        mvc.perform(post(ESTUDANTES).with(admin).contentType(MediaType.APPLICATION_JSON).content(estudante("A")))
                .andExpect(status().isCreated());
        mvc.perform(get(ESTUDANTES + "/74001").with(admin)).andExpect(status().isOk());
        mvc.perform(put(ESTUDANTES + "/74001").with(user("docente").roles("PROFESSOR"))
                        .contentType(MediaType.APPLICATION_JSON).content(estudante("B")))
                .andExpect(status().isForbidden());
        mvc.perform(put(ESTUDANTES + "/74001").with(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(estudante(""))).andExpect(status().isBadRequest());
        mvc.perform(post(ESTUDANTES).with(admin).contentType(MediaType.APPLICATION_JSON).content(estudante("A")))
                .andExpect(status().isConflict());
        historico("0").andExpect(jsonPath("$.totalRegistros").value(1));
    }

    @Test
    void restringeHistoricoAAdministradores() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isUnauthorized());
        for (String perfil : List.of("USER", "PROFESSOR", "ALUNO_APOIADOR", "CLAI_PSICOPEDAGOGO", "COORDENADOR")) {
            mvc.perform(get(BASE).with(user("teste").roles(perfil))).andExpect(status().isForbidden());
        }
        mvc.perform(get(BASE).with(user("admin").roles("ADMIN"))).andExpect(status().isOk());
    }

    @Test
    void rejeitaFiltrosInvalidosEPaginacaoForaDoLimite() throws Exception {
        var admin = user("admin").roles("ADMIN");
        for (var filtro : Map.of("acao", "OUTRA", "entidade", "OUTRA", "usuarioId", "0",
                "tamanho", "101", "pagina", "-1", "inicio", "invalido").entrySet()) {
            mvc.perform(get(BASE).with(admin).param(filtro.getKey(), filtro.getValue()))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(get(BASE).with(admin).param("inicio", "2026-02-01T00:00:00Z")
                        .param("fim", "2026-01-01T00:00:00Z")).andExpect(status().isBadRequest());
    }

    @Test
    void registraApenasMetadadosDaContaERevogacao() throws Exception {
        var admin = user("administrador").roles("ADMIN");
        String senha = UUID.randomUUID().toString();
        var conta = Map.of("matricula", "74023", "nome", "Nome do alvo", "role", "PROFESSOR",
                "nivelRestricao", "ACESSO_FUNCIONAL", "papeisSetoriais", List.of("Ensino"), "senha", senha);
        var resposta = mvc.perform(post("/api/usuarios").with(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsBytes(conta))).andExpect(status().isCreated()).andReturn().getResponse();
        long id = json.readTree(resposta.getContentAsString()).get("id").asLong();
        mvc.perform(patch("/api/admin/usuarios/{id}/revogar-acesso", id).with(admin))
                .andExpect(status().isNoContent());
        var historico = mvc.perform(get(BASE).with(admin).param("entidade", "USUARIO")
                        .param("entidadeId", Long.toString(id))).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.itens[0].acao").value("REVOGAR_ACESSO"))
                .andReturn().getResponse().getContentAsString();
        assertThat(historico).doesNotContain(senha, "senhaHash", "Nome do alvo", "matricula", "papeisSetoriais");
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void rollbackDaOperacaoTambemDesfazORegistroDeAuditoria() throws Exception {
        transacoes.executeWithoutResult(status -> {
            prepararCurso();
            try {
                mvc.perform(post(ESTUDANTES).with(user("gestor").roles("ADMIN"))
                                .contentType(MediaType.APPLICATION_JSON).content(estudante("A")))
                        .andExpect(status().isCreated());
                historico("0").andExpect(jsonPath("$.totalRegistros").value(1));
            } catch (Exception erro) {
                throw new AssertionError(erro);
            }
            status.setRollbackOnly();
        });
        historico("0").andExpect(jsonPath("$.totalRegistros").value(0));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM estudante WHERE matricula = '74001'", Long.class))
                .isZero();
    }
}
