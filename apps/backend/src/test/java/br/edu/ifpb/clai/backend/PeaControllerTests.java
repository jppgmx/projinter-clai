package br.edu.ifpb.clai.backend;

import jakarta.persistence.EntityManager;
import java.util.LinkedHashMap;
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
class PeaControllerTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @Autowired EntityManager entidades;

    private static final String BASE = "/api/peas";
    private final UUID idPei = UUID.randomUUID();

    @BeforeEach
    void preparar() {
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (700, 'Curso fictício')");
        jdbc.update("""
                INSERT INTO estudante (matricula, fk_id_curso, turma, nome_estudante, periodo_ingresso, data_nascimento_idade)
                VALUES ('70001', 700, 'A', 'Érica Fictícia', '2026.1', '2005-01-01'),
                       ('70002', 700, 'B', 'Outro Estudante', '2026.1', '2005-01-01')
                """);
        jdbc.update("""
                INSERT INTO pei (id_pei, fk_matricula_estudante, periodo_letivo, historico,
                    necessidades_especificas, conhecimentos_habilidades_interesses,
                    dificuldades_apresentadas, propostas_adaptacoes)
                VALUES (?, '70001', '2026.1', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                """, idPei);
    }

    private Map<String, String> dados() {
        var dados = new LinkedHashMap<String, String>();
        dados.put("componenteCurricular", " Matemática ");
        dados.put("semestreAno", "2026.1");
        dados.put("docente", "Docente fictício");
        dados.put("objetivoGeral", "Resolver problemas");
        dados.put("objetivosEspecificos", "Identificar medidas");
        dados.put("conteudosProgramaticos", "Geometria");
        dados.put("metodologia", "Atividades práticas");
        dados.put("avaliacao", "Exercícios");
        dados.put("bibliografiaBasica", "Material fictício");
        return dados;
    }

    private ResultActions cadastrar(String matricula, UUID pei, Map<String, String> dados) throws Exception {
        var pedido = Map.of("matriculaEstudante", matricula, "idPei", pei, "dados", dados);
        return mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(pedido)));
    }

    private String criar(Map<String, String> dados) throws Exception {
        return cadastrar(" 70001 ", idPei, dados).andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPei").value(idPei.toString()))
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.matriculaEstudante").value("70001"))
                .andReturn().getResponse().getHeader("Location");
    }

    private ResultActions editar(String url, Map<String, String> dados) throws Exception {
        return mvc.perform(put(url).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(dados)));
    }

    private int quantidade() {
        return jdbc.queryForObject("SELECT count(*) FROM pea WHERE fk_id_pei = ?", Integer.class, idPei);
    }

    @ParameterizedTest
    @ValueSource(strings = {"componenteCurricular", "semestreAno", "docente", "objetivoGeral", "objetivosEspecificos",
            "conteudosProgramaticos", "metodologia", "avaliacao", "bibliografiaBasica"})
    void exigeCadaCampoNaCriacaoENaEdicao(String campo) throws Exception {
        var incompleto = dados();
        incompleto.remove(campo);
        cadastrar("70001", idPei, incompleto).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos['dados." + campo + "']").exists());
        assertThat(quantidade()).isZero();

        var url = criar(dados());
        incompleto.put(campo, "   ");
        editar(url, incompleto).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos." + campo).exists());
        entidades.flush();
        entidades.clear();
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.dados." + campo).value(dados().get(campo).strip()));
    }

    @Test
    void rejeitaAusenciaDeVinculosEDados() throws Exception {
        mvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.idPei").exists())
                .andExpect(jsonPath("$.campos.matriculaEstudante").exists())
                .andExpect(jsonPath("$.campos.dados").exists());
        cadastrar("70001", UUID.randomUUID(), dados()).andExpect(status().isNotFound());
        cadastrar("70002", idPei, dados()).andExpect(status().isBadRequest());
        assertThat(quantidade()).isZero();
    }

    @Test
    void validaSemestreAnoAssinaturaELimitesDeTexto() throws Exception {
        for (var semestre : new String[]{"1899.1", "2101.1", "2026.3", "2026/1"}) {
            var dados = dados();
            dados.put("semestreAno", semestre);
            cadastrar("70001", idPei, dados).andExpect(status().isBadRequest());
        }
        var dados = dados();
        dados.put("dataAssinatura", "2101-01-01");
        cadastrar("70001", idPei, dados).andExpect(status().isBadRequest());
        dados.remove("dataAssinatura");
        dados.put("metodologia", "x".repeat(10001));
        cadastrar("70001", idPei, dados).andExpect(status().isBadRequest());
        assertThat(quantidade()).isZero();
    }

    @Test
    void persisteEdicaoComOpcionaisESemAlterarVinculo() throws Exception {
        var url = criar(dados());
        var dados = dados();
        dados.put("docente", " Outro docente ");
        dados.put("bibliografiaComplementar", "Material de apoio");
        dados.put("assinaturaDocente", "Docente fictício");
        dados.put("dataAssinatura", "2026-03-15");
        editar(url, dados).andExpect(status().isOk());
        entidades.flush();
        entidades.clear();
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.idPei").value(idPei.toString()))
                .andExpect(jsonPath("$.nomeCurso").value("Curso fictício"))
                .andExpect(jsonPath("$.dados.docente").value("Outro docente"))
                .andExpect(jsonPath("$.dados.componenteCurricular").value("Matemática"))
                .andExpect(jsonPath("$.dados.bibliografiaComplementar").value("Material de apoio"))
                .andExpect(jsonPath("$.dados.assinaturaDocente").value("Docente fictício"))
                .andExpect(jsonPath("$.dados.dataAssinatura").value("2026-03-15"));
        assertThat(quantidade()).isOne();
    }

    @Test
    void paginaPorPeiEFiltraSemExporConteudoPedagogico() throws Exception {
        criar(dados());
        var outraDisciplina = dados();
        outraDisciplina.put("componenteCurricular", "Física");
        criar(outraDisciplina);

        mvc.perform(get(BASE).param("idPei", idPei.toString()).param("tamanho", "1").param("pagina", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andExpect(jsonPath("$.itens[0].componenteCurricular").value("Matemática"))
                .andExpect(jsonPath("$.itens[0].dados").doesNotExist())
                .andExpect(jsonPath("$.itens[0].objetivoGeral").doesNotExist());

        mvc.perform(get(BASE).param("nome", "erica").param("matricula", "70001")
                        .param("componenteCurricular", "fisica").param("ativo", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRegistros").value(1))
                .andExpect(jsonPath("$.itens[0].idPei").value(idPei.toString()))
                .andExpect(jsonPath("$.itens[0].componenteCurricular").value("Física"));
        mvc.perform(get(BASE).param("idPei", UUID.randomUUID().toString()))
                .andExpect(jsonPath("$.itens").isEmpty());
        mvc.perform(get(BASE).param("matricula", "70002")).andExpect(jsonPath("$.itens").isEmpty());
        mvc.perform(get(BASE).param("nome", "%")).andExpect(jsonPath("$.itens").isEmpty());
        mvc.perform(get(BASE).param("tamanho", "101")).andExpect(status().isBadRequest());
        mvc.perform(get(BASE).param("pagina", "-1")).andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void permiteDesativarEReativarSemPerderHistorico() throws Exception {
        var url = criar(dados());
        mvc.perform(delete(url)).andExpect(status().isNoContent());
        entidades.flush();
        entidades.clear();
        editar(url, dados()).andExpect(status().isConflict());
        mvc.perform(get(BASE).param("ativo", "false")).andExpect(jsonPath("$.totalRegistros").value(1));
        mvc.perform(patch(url + "/ativar")).andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(true));
        entidades.flush();
        entidades.clear();
        mvc.perform(get(url)).andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.dados.metodologia").value("Atividades práticas"));
        assertThat(quantidade()).isOne();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void peiInativoMantemHistoricoEBloqueiaCriacaoEdicaoEReativacao() throws Exception {
        var url = criar(dados());
        mvc.perform(delete("/api/peis/" + idPei)).andExpect(status().isNoContent());
        entidades.flush();
        entidades.clear();
        cadastrar("70001", idPei, dados()).andExpect(status().isConflict());
        editar(url, dados()).andExpect(status().isConflict());
        mvc.perform(delete(url)).andExpect(status().isNoContent());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isConflict());
        mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(jsonPath("$.peiAtivo").value(false))
                .andExpect(jsonPath("$.ativo").value(false));
        assertThat(quantidade()).isOne();
    }

    @Test
    void naoCriaRegistroAoEditarIdentificadorInexistente() throws Exception {
        var url = BASE + "/" + UUID.randomUUID();
        mvc.perform(get(url)).andExpect(status().isNotFound());
        editar(url, dados()).andExpect(status().isNotFound());
        assertThat(quantidade()).isZero();
    }

    @Test
    void usuarioComumNaoMudaSituacao() throws Exception {
        var url = criar(dados());
        mvc.perform(delete(url)).andExpect(status().isForbidden());
        mvc.perform(patch(url + "/ativar")).andExpect(status().isForbidden());
        mvc.perform(get(url)).andExpect(jsonPath("$.ativo").value(true));
    }

    @Test
    @WithMockUser(roles = "OUTRO")
    void restringeConsultaECadastroAosPerfisPermitidos() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isForbidden());
        cadastrar("70001", idPei, dados()).andExpect(status().isForbidden());
        assertThat(quantidade()).isZero();
    }

    @Test
    @WithAnonymousUser
    void exigeAutenticacao() throws Exception {
        mvc.perform(get(BASE)).andExpect(status().isUnauthorized());
        cadastrar("70001", idPei, dados()).andExpect(status().isUnauthorized());
    }
}
