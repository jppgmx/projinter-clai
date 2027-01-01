package br.edu.ifpb.clai.backend;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser(authorities = {"ROLE_ADMIN", "AUTH_SAUDE"})
class DocumentoMedicoTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    private Integer idEstudo;

    @BeforeEach
    void preparar() {
        jdbc.update("DELETE FROM documento_medico");
        jdbc.update("DELETE FROM plano_acao_clai");
        jdbc.update("DELETE FROM estudo_de_caso");
        jdbc.update("DELETE FROM estudante");
        jdbc.update("DELETE FROM curso");
        jdbc.update("DELETE FROM profissional");
        jdbc.update("DELETE FROM setor");
        jdbc.update("INSERT INTO setor (id_setor, sigla_nome) VALUES (1, 'CLAI')");
        jdbc.update("INSERT INTO profissional (id_profissional, fk_id_setor, nome_profissional, papel_cargo) VALUES (1, 1, 'Responsável teste', 'Docente')");
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (1, 'Informática')");
        jdbc.update("""
                INSERT INTO estudante (matricula, fk_id_curso, turma, nome_estudante, periodo_ingresso, data_nascimento_idade)
                VALUES ('2026001', 1, 'A', 'Ana Silva', '2026.1', '15/04/2005 (21 anos)')
                """);
        idEstudo = jdbc.queryForObject("""
                INSERT INTO estudo_de_caso (fk_matricula_estudante, fk_profissional_responsavel,
                periodo_letivo, datas_atendimento_anamnese, origem_encaminhamento, motivo_principal,
                deficiencia_necessidade_informada, docs_comprobatorios_flag_quais,
                condicao_associada_flag_quais, medicacao_continua_flag_quais)
                VALUES ('2026001', 1, '2026.2', '18/10/2026', 'Docente', 'Motivo inicial',
                'Necessidade relatada', 'Não informado', 'Não informado', 'Não informado')
                RETURNING id_estudo_caso
                """, Integer.class);
    }

    @Test
    void enviaListaVisualizaBaixaERemoveDocumentoSintetico() throws Exception {
        byte[] pdfSintetico = "%PDF-1.7\narquivo-sintetico-de-teste".getBytes(StandardCharsets.UTF_8);
        var arquivo = new MockMultipartFile("arquivos", "comprovante-sintetico.pdf", "application/pdf", pdfSintetico);

        String resposta = mvc.perform(multipart("/api/estudos-caso/{id}/documentos", idEstudo).file(arquivo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nomeArquivo").value("comprovante-sintetico.pdf"))
                .andExpect(jsonPath("$[0].tipoMime").value("application/pdf"))
                .andExpect(jsonPath("$[0].tamanhoBytes").value(pdfSintetico.length))
                .andReturn().getResponse().getContentAsString();
        int idDoc = json.readTree(resposta).get(0).get("idDocumento").asInt();

        mvc.perform(get("/api/estudos-caso/{id}/documentos", idEstudo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].idDocumento").value(idDoc));

        mvc.perform(get("/api/estudos-caso/{id}/documentos/{doc}/visualizar", idEstudo, idDoc))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("inline")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().bytes(pdfSintetico));

        mvc.perform(get("/api/estudos-caso/{id}/documentos/{doc}/download", idEstudo, idDoc))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment")))
                .andExpect(content().bytes(pdfSintetico));

        mvc.perform(delete("/api/estudos-caso/{id}/documentos/{doc}", idEstudo, idDoc))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/admin/auditoria").param("entidade", "DOCUMENTO_MEDICO")
                        .param("entidadeId", Integer.toString(idDoc)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.itens[0].acao").value("EXCLUIR"))
                .andExpect(jsonPath("$.itens[1].acao").value("CRIAR"))
                .andExpect(jsonPath("$.itens[1].nomeArquivo").doesNotExist())
                .andExpect(jsonPath("$.itens[1].conteudo").doesNotExist());

        mvc.perform(delete("/api/estudos-caso/{id}/documentos/{doc}", idEstudo, idDoc))
                .andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM documento_medico", Integer.class)).isZero();
    }

    @Test
    void rejeitaArquivoInvalidoEBloqueiaEstudoArquivado() throws Exception {
        var invalido = new MockMultipartFile("arquivos", "falso.pdf", "application/pdf",
                "texto-sem-assinatura-pdf".getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/estudos-caso/{id}/documentos", idEstudo).file(invalido))
                .andExpect(status().isBadRequest());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM documento_medico", Integer.class)).isZero();

        jdbc.update("UPDATE estudo_de_caso SET arquivado = TRUE WHERE id_estudo_caso = ?", idEstudo);
        var valido = new MockMultipartFile("arquivos", "sintetico.pdf", "application/pdf",
                "%PDF-1.7\nteste".getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/estudos-caso/{id}/documentos", idEstudo).file(valido))
                .andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM documento_medico", Integer.class)).isZero();
    }
}
