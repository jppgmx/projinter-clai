package br.edu.ifpb.clai.backend;

import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class RaiControllerTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired EntityManager entidades;

    private static final String BASE = "/api/rais";
    private final UUID idPei = UUID.randomUUID();
    private final UUID idPea = UUID.randomUUID();

    @BeforeEach
    void preparar() {
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (720, 'Curso fictício')");
        jdbc.update("""
                INSERT INTO estudante (matricula, fk_id_curso, turma, nome_estudante, periodo_ingresso, data_nascimento_idade)
                VALUES ('72001', 720, 'A', 'Érica Fictícia', '2026.1', '2005-01-01'),
                       ('72002', 720, 'B', 'Outro Estudante', '2026.1', '2005-01-01')
                """);
        jdbc.update("""
                INSERT INTO pei (id_pei, fk_matricula_estudante, periodo_letivo, historico,
                    necessidades_especificas, conhecimentos_habilidades_interesses,
                    dificuldades_apresentadas, propostas_adaptacoes)
                VALUES (?, '72001', '2026.1', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                """, idPei);
        inserirPea(idPea, "Matemática");
    }

    private void inserirPea(UUID id, String componente) {
        jdbc.update("""
                INSERT INTO pea (id_pea, fk_id_pei, componente_curricular, semestre_ano, docente, objetivo_geral,
                    objetivos_especificos, conteudos_programaticos, metodologia, avaliacao, bibliografia_basica)
                VALUES (?, ?, ?, '2026.1', 'Docente fictício', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                """, id, idPei, componente);
    }

    private ResultActions cadastrar(String matricula, UUID pea, Object dados) throws Exception {
        var pedido = Map.of("matriculaEstudante", matricula, "idPea", pea, "dados", dados);
        return mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(pedido)));
    }

    private String criar(UUID pea) throws Exception {
        return cadastrar(" 72001 ", pea, Map.of("parecer", " Parecer fictício "))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPea").value(pea.toString()))
                .andExpect(jsonPath("$.idPei").value(idPei.toString()))
                .andExpect(jsonPath("$.matriculaEstudante").value("72001"))
                .andExpect(jsonPath("$.ativo").value(true))
                .andReturn().getResponse().getHeader("Location");
    }

    private ResultActions editar(String url, String dados) throws Exception {
        return mvc.perform(put(url).contentType(MediaType.APPLICATION_JSON).content(dados));
    }

    private void sincronizar() {
        entidades.flush();
        entidades.clear();
    }

    private int quantidade() {
        return jdbc.queryForObject("SELECT count(*) FROM rai WHERE fk_id_pea = ?", Integer.class, idPea);
    }

    @Test
    void admiteUmRelatorioPorPlanoDoMesmoEstudanteEPaginaResumos() throws Exception {
        var outro = UUID.randomUUID();
        inserirPea(outro, "Português");
        criar(idPea);
        criar(outro);
        sincronizar();
        mvc.perform(get(BASE).param("nome", "erica").param("matricula", "72001").param("idPei", idPei.toString())
                        .param("pagina", "1").param("tamanho", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andExpect(jsonPath("$.itens[0].componenteCurricular").value("Português"))
                .andExpect(jsonPath("$.itens[0].dados").doesNotExist())
                .andExpect(jsonPath("$.itens[0].parecer").doesNotExist());
        mvc.perform(get(BASE).param("idPea", idPea.toString())).andExpect(jsonPath("$.totalRegistros").value(1));
        mvc.perform(get(BASE).param("matricula", "72002")).andExpect(jsonPath("$.itens").isEmpty());
        mvc.perform(get(BASE).param("idPei", UUID.randomUUID().toString())).andExpect(jsonPath("$.itens").isEmpty());
        mvc.perform(get(BASE).param("tamanho", "101")).andExpect(status().isBadRequest());
        mvc.perform(get(BASE).param("pagina", "-1")).andExpect(status().isBadRequest());
    }

    @Test
    void impedeDuplicacaoSemSobrescreverParecer() throws Exception {
        var url = criar(idPea);
        cadastrar("72001", idPea, Map.of("parecer", "Outro")).andExpect(status().isConflict());
        sincronizar();
        assertThat(quantidade()).isOne();
        mvc.perform(get(url)).andExpect(jsonPath("$.dados.parecer").value("Parecer fictício"));
    }

    @Test
    void gravaESubstituiAspectosEHabilidadesNaOrdemInformada() throws Exception {
        var url = criar(idPea);
        editar(url, """
                {
                  "relacionamento":{"tipos":["AFETIVO","OUTROS"],"outros":" Teste ","comentario":"Exemplo"},
                  "habilidadesCognitivas":{"tipos":["MEMORIA"]},
                  "habilidadesSocioemocionais":{"tipos":["EMPATIA"]},
                  "avancosGerais":"Avanços", "dificuldadesAprendizagem":"Descrição", "fatoresExternos":"Teste",
                  "habilidadesDesenvolvidas":[
                    {"habilidadeDesenvolvida":"Leitura","nivelAprendizado":"BOM"},
                    {"habilidadeDesenvolvida":"Cálculo","nivelAprendizado":"OTIMO","observacoes":" Texto "}
                  ],
                  "parecer":" Texto ", "dataRelatorio":"2025-04-01"
                }
                """).andExpect(status().isOk());
        sincronizar();
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.docente").value("Docente fictício"))
                .andExpect(jsonPath("$.nomeCurso").value("Curso fictício"))
                .andExpect(jsonPath("$.semestreAno").value("2026.1"))
                .andExpect(jsonPath("$.dados.dataRelatorio").value("2025-04-01"))
                .andExpect(jsonPath("$.dados.relacionamento.outros").value("Teste"))
                .andExpect(jsonPath("$.dados.relacionamento.comentario").value("Exemplo"))
                .andExpect(jsonPath("$.dados.habilidadesCognitivas.tipos[0]").value("MEMORIA"))
                .andExpect(jsonPath("$.dados.habilidadesSocioemocionais.tipos[0]").value("EMPATIA"))
                .andExpect(jsonPath("$.dados.habilidadesDesenvolvidas[0].habilidadeDesenvolvida").value("Leitura"))
                .andExpect(jsonPath("$.dados.habilidadesDesenvolvidas[1].observacoes").value("Texto"));
        editar(url, """
                {"habilidadesCognitivas":{"tipos":["FOCO"]}}
                """).andExpect(status().isOk());
        sincronizar();
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.idPea").value(idPea.toString()))
                .andExpect(jsonPath("$.dados.habilidadesCognitivas.tipos[0]").value("FOCO"))
                .andExpect(jsonPath("$.dados.habilidadesDesenvolvidas").isEmpty())
                .andExpect(jsonPath("$.dados.relacionamento.tipos").isEmpty())
                .andExpect(jsonPath("$.dados.parecer").doesNotExist());
    }

    @ParameterizedTest
    @ValueSource(strings = {"relacionamento", "habilidadesCognitivas", "habilidadesSocioemocionais"})
    void exigeDescricaoParaOutros(String grupo) throws Exception {
        var dados = Map.of(grupo, Map.of("tipos", List.of("OUTROS"), "outros", "  "));
        cadastrar("72001", idPea, dados).andExpect(status().isBadRequest());
        assertThat(quantidade()).isZero();
        var url = criar(idPea);
        editar(url, json.writeValueAsString(dados)).andExpect(status().isBadRequest());
        sincronizar();
        mvc.perform(get(url)).andExpect(jsonPath("$.dados.parecer").value("Parecer fictício"));
    }

    @Test
    void rejeitaDataFuturaOpcoesInvalidasEHabilidadesIncompletas() throws Exception {
        for (Object dados : List.of(
                Map.of("dataRelatorio", "2999-01-01"),
                Map.of("relacionamento", Map.of("tipos", List.of("EMPATIA"))),
                Map.of("habilidadesDesenvolvidas", List.of(Map.of("nivelAprendizado", "BOM"))),
                Map.of("habilidadesDesenvolvidas", List.of(Map.of("habilidadeDesenvolvida", "Teste"))),
                Map.of("parecer", "x".repeat(10001)))) {
            cadastrar("72001", idPea, dados).andExpect(status().isBadRequest());
        }
        assertThat(quantidade()).isZero();
    }

    @Test
    void validaVinculoESituacaoInicial() throws Exception {
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.idPea").exists())
                .andExpect(jsonPath("$.campos.matriculaEstudante").exists());
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content("""
                {"idPea":"%s","matriculaEstudante":"72001","dados":{},"ativo":false}
                """.formatted(idPea))).andExpect(status().isBadRequest());
        cadastrar("72002", idPea, Map.of()).andExpect(status().isBadRequest());
        cadastrar("72001", UUID.randomUUID(), Map.of()).andExpect(status().isNotFound());
        String url = BASE + "/" + UUID.randomUUID();
        mvc.perform(get(url)).andExpect(status().isNotFound());
        editar(url, "{}").andExpect(status().isNotFound());
        assertThat(quantidade()).isZero();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void preservaHistoricoEImpedeSegundoRelatorioMesmoComPrimeiroArquivado() throws Exception {
        var url = criar(idPea);
        mvc.perform(patch(url + "/ativar")).andExpect(status().isConflict());
        mvc.perform(delete(url)).andExpect(status().isNoContent());
        sincronizar();
        mvc.perform(get(BASE).param("ativo", "false")).andExpect(jsonPath("$.totalRegistros").value(1));
        cadastrar("72001", idPea, Map.of()).andExpect(status().isConflict());
        editar(url, "{}").andExpect(status().isConflict());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(true));
        sincronizar();
        mvc.perform(get(url)).andExpect(jsonPath("$.dados.parecer").value("Parecer fictício"));
        assertThat(quantidade()).isOne();
        mvc.perform(get("/api/admin/auditoria").param("entidade", "RAI")
                        .param("entidadeId", url.substring(url.lastIndexOf('/') + 1)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(3))
                .andExpect(jsonPath("$.itens[0].acao").value("DESARQUIVAR"))
                .andExpect(jsonPath("$.itens[1].acao").value("ARQUIVAR"))
                .andExpect(jsonPath("$.itens[2].acao").value("CRIAR"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"peis", "peas"})
    @WithMockUser(roles = "ADMIN")
    void bloqueiaGravacaoComPlanosInativos(String plano) throws Exception {
        var url = criar(idPea);
        var outro = UUID.randomUUID();
        inserirPea(outro, "Português");
        if (plano.equals("peis")) {
            mvc.perform(delete("/api/peis/" + idPei)).andExpect(status().isNoContent());
        } else {
            mvc.perform(delete("/api/peas/" + idPea)).andExpect(status().isNoContent());
            mvc.perform(delete("/api/peas/" + outro)).andExpect(status().isNoContent());
        }
        sincronizar();
        cadastrar("72001", outro, Map.of()).andExpect(status().isConflict());
        editar(url, "{}").andExpect(status().isConflict());
        mvc.perform(delete(url)).andExpect(status().isNoContent());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isConflict());
        mvc.perform(get(url)).andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(false));
    }

    @Test
    void usuarioComumNaoAlteraSituacao() throws Exception {
        var url = criar(idPea);
        mvc.perform(delete(url)).andExpect(status().isForbidden());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OUTRO")
    void restringeAcesso() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isForbidden());
        cadastrar("72001", idPea, Map.of()).andExpect(status().isForbidden());
        assertThat(quantidade()).isZero();
    }

    @Test
    @WithAnonymousUser
    void exigeAutenticacao() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isUnauthorized());
        cadastrar("72001", idPea, Map.of()).andExpect(status().isUnauthorized());
    }
}
