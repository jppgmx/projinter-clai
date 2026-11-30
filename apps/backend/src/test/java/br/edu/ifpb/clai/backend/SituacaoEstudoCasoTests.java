package br.edu.ifpb.clai.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser
class SituacaoEstudoCasoTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    private Integer id;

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
        id = jdbc.queryForObject("""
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
    void arquivaEConsultaSituacaoEPermiteDesarquivarNoBanco() throws Exception {
        mvc.perform(get("/api/estudos-caso/{id}/situacao", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idEstudoCaso").value(id))
                .andExpect(jsonPath("$.arquivado").value(false))
                .andExpect(jsonPath("$.trancado").value(false));

        mvc.perform(patch("/api/estudos-caso/{id}/arquivar", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"  Conclusão do curso  \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.arquivado").value(true))
                .andExpect(jsonPath("$.motivoArquivamento").value("Conclusão do curso"))
                .andExpect(jsonPath("$.dataArquivamento").isNotEmpty());

        mvc.perform(patch("/api/estudos-caso/{id}/arquivar", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"Duplicado\"}"))
                .andExpect(status().isConflict());

        mvc.perform(patch("/api/estudos-caso/{id}/desarquivar", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.arquivado").value(false))
                .andExpect(jsonPath("$.motivoArquivamento").doesNotExist());

        var linha = jdbc.queryForMap("SELECT arquivado, data_arquivamento, motivo_arquivamento FROM estudo_de_caso WHERE id_estudo_caso = ?", id);
        assertThat(linha.get("arquivado")).isEqualTo(false);
        assertThat(linha.get("data_arquivamento")).isNull();
        assertThat(linha.get("motivo_arquivamento")).isNull();
    }

    @Test
    void trancaEstudoAtivoERejeitaTrancamentoRepetidoOuInvalido() throws Exception {
        mvc.perform(patch("/api/estudos-caso/{id}/trancar", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"justificativa\":\"   \"}"))
                .andExpect(status().isBadRequest());

        mvc.perform(patch("/api/estudos-caso/{id}/trancar", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"justificativa\":\" Trancamento de matrícula \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trancado").value(true))
                .andExpect(jsonPath("$.justificativaTrancamento").value("Trancamento de matrícula"))
                .andExpect(jsonPath("$.dataTrancamento").isNotEmpty());

        mvc.perform(patch("/api/estudos-caso/{id}/trancar", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"justificativa\":\"Novo trancamento\"}"))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/estudos-caso/2147483647/situacao"))
                .andExpect(status().isNotFound());
    }
}
