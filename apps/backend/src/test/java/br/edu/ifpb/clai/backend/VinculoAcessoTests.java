package br.edu.ifpb.clai.backend;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
@Transactional
class VinculoAcessoTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;

    private long usuarioId;

    private record Documentos(UUID pei, UUID pea, UUID rai, int estudo, int plano) {}

    @BeforeEach
    void preparar() {
        usuarioId = jdbc.queryForObject("""
                INSERT INTO funcionario_conta (matricula, senha_hash, role, papeis_setoriais)
                VALUES ('73000', repeat('x', 60), 'PROFESSOR', ARRAY['Ensino']) RETURNING id
                """, Long.class);
        jdbc.update("INSERT INTO curso (id_curso, nome_curso) VALUES (730, 'Curso fictício')");
        jdbc.update("""
                INSERT INTO estudante (matricula, fk_id_curso, turma, nome_estudante, periodo_ingresso, data_nascimento_idade)
                VALUES ('73001', 730, 'A', 'Estudante A', '2026.1', '2005-01-01'),
                       ('73002', 730, 'B', 'Estudante B', '2026.1', '2006-01-01')
                """);
    }

    private Documentos documentos(String matricula) {
        UUID pei = UUID.randomUUID(), pea = UUID.randomUUID(), rai = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO pei (id_pei, fk_matricula_estudante, periodo_letivo, historico,
                    necessidades_especificas, conhecimentos_habilidades_interesses,
                    dificuldades_apresentadas, propostas_adaptacoes)
                VALUES (?, ?, '2026.1', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                """, pei, matricula);
        jdbc.update("""
                INSERT INTO pea (id_pea, fk_id_pei, componente_curricular, semestre_ano, docente, objetivo_geral,
                    objetivos_especificos, conteudos_programaticos, metodologia, avaliacao, bibliografia_basica)
                VALUES (?, ?, 'Teste', '2026.1', 'Docente fictício', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                """, pea, pei);
        jdbc.update("INSERT INTO rai (id_rai, fk_id_pea) VALUES (?, ?)", rai, pea);
        int estudo = jdbc.queryForObject("""
                INSERT INTO estudo_de_caso (fk_matricula_estudante, fk_profissional_responsavel,
                    periodo_letivo, datas_atendimento_anamnese, origem_encaminhamento, motivo_principal,
                    deficiencia_necessidade_informada, docs_comprobatorios_flag_quais,
                    condicao_associada_flag_quais, medicacao_continua_flag_quais)
                VALUES (?, 730, '2026.1', '01/01/2026', 'Docente', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                RETURNING id_estudo_caso
                """, Integer.class, matricula);
        int plano = jdbc.queryForObject("""
                INSERT INTO plano_acao_clai (fk_matricula_estudante, fk_id_estudo_caso, periodo_letivo,
                    comorbidade_relevante_flag_quais, medicacao_continua_flag_quais,
                    frequenta_servicos_apoio_flag_quais, apresentou_docs_comprobatorios_flag_quais,
                    identificacao_necessidades_consideracoes, relato_avancos_dificuldades_potencialidades,
                    principais_demandas_caso, propostas_iniciais_intervencao)
                VALUES (?, ?, '2026.1', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste', 'Teste')
                RETURNING id_plano_acao
                """, Integer.class, matricula, estudo);
        return new Documentos(pei, pea, rai, estudo, plano);
    }

    private ResultActions vincular() throws Exception {
        return mvc.perform(post("/api/vinculos").with(user("coord").roles("COORDENADOR"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(Map.of("usuarioId", usuarioId, "matriculaEstudante", "73002"))));
    }

    private ResultActions sincronizar(String... matriculas) throws Exception {
        return mvc.perform(put("/api/vinculos/profissionais/{id}/estudantes", usuarioId)
                .with(user("coord").roles("COORDENADOR")).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(Map.of("matriculas", matriculas))));
    }

    @Test
    void somenteCoordenacaoGerenciaVinculosSemDuplicarOuPerderOsAnteriores() throws Exception {
        mvc.perform(get("/api/vinculos").with(user("admin").roles("ADMIN"))).andExpect(status().isForbidden());
        mvc.perform(get("/api/vinculos").with(user("prof").roles("PROFESSOR"))).andExpect(status().isForbidden());
        vincular().andExpect(status().isCreated());
        vincular().andExpect(status().isConflict());
        sincronizar("73001", "73001").andExpect(status().isBadRequest());
        sincronizar("73001", "73999").andExpect(status().isNotFound());
        var coord = user("coord").roles("COORDENADOR");
        mvc.perform(get("/api/vinculos/profissionais/{id}", usuarioId).with(coord))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].matriculaEstudante").value("73002"));
        sincronizar("73001", "73002").andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
        var resposta = sincronizar("73001").andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].matriculaEstudante").value("73001")).andReturn().getResponse();
        long id = json.readTree(resposta.getContentAsString()).get(0).get("id").asLong();
        mvc.perform(delete("/api/vinculos/{id}", id).with(coord)).andExpect(status().isNoContent());
        mvc.perform(get("/api/vinculos").with(coord)).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/admin/auditoria").with(user("admin").roles("ADMIN"))
                        .param("entidade", "VINCULO").param("entidadeId", Long.toString(id)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalRegistros").value(2))
                .andExpect(jsonPath("$.itens[0].acao").value("EXCLUIR"))
                .andExpect(jsonPath("$.itens[1].acao").value("CRIAR"));
    }

    @Test
    void professorEApoiadorVeemSomenteDadosFuncionaisDosVinculados() throws Exception {
        String id = Long.toString(usuarioId);
        mvc.perform(get("/api/estudantes").with(user(id).roles("PROFESSOR"))).andExpect(jsonPath("$").isEmpty());
        vincular().andExpect(status().isCreated());
        for (String perfil : List.of("PROFESSOR", "ALUNO_APOIADOR")) {
            var ator = user(id).roles(perfil);
            mvc.perform(get("/api/estudantes").with(ator).param("tamanho", "1"))
                    .andExpect(jsonPath("$.totalRegistros").value(1))
                    .andExpect(jsonPath("$.itens[0].matricula").value("73002"));
            mvc.perform(get("/api/estudantes/73002").with(ator)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.dataNascimentoIdade").doesNotExist())
                    .andExpect(jsonPath("$.estudosDeCaso").isEmpty());
            mvc.perform(get("/api/estudantes/73001").with(ator)).andExpect(status().isForbidden());
            mvc.perform(post("/api/estudantes").with(ator)).andExpect(status().isForbidden());
            mvc.perform(post("/api/estudos-caso").with(ator)).andExpect(status().isForbidden());
        }
    }

    @Test
    void equipeClaiPassaATerEscopoRestritoQuandoHaVinculos() throws Exception {
        var equipe = user(Long.toString(usuarioId)).roles("CLAI_PSICOPEDAGOGO");
        mvc.perform(get("/api/estudantes/73001").with(equipe)).andExpect(status().isOk());
        vincular().andExpect(status().isCreated());
        mvc.perform(get("/api/estudantes/73001").with(equipe)).andExpect(status().isForbidden());
        mvc.perform(get("/api/estudantes/73002").with(equipe)).andExpect(status().isOk())
                .andExpect(jsonPath("$.dataNascimentoIdade").value("2006-01-01"));
        sincronizar().andExpect(status().isOk());
        mvc.perform(get("/api/estudantes/73001").with(equipe)).andExpect(status().isOk());
    }

    @Test
    void filtraDocumentosAntesDePaginarEProtegeOperacoesPorId() throws Exception {
        jdbc.update("INSERT INTO setor (id_setor, sigla_nome) VALUES (730, 'CLAI')");
        jdbc.update("""
                INSERT INTO profissional (id_profissional, fk_id_setor, nome_profissional, papel_cargo)
                VALUES (730, 730, 'Profissional fictício', 'Docente')
                """);
        var outro = documentos("73001");
        var proprio = documentos("73002");
        vincular().andExpect(status().isCreated());
        String id = Long.toString(usuarioId);
        var professor = user(id).roles("PROFESSOR");
        var equipe = user(id).roles("CLAI_PSICOPEDAGOGO");
        for (String rota : List.of("/api/peis", "/api/peas", "/api/rais")) {
            mvc.perform(get(rota).param("tamanho", "1").with(professor)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.totalRegistros").value(1));
            mvc.perform(get(rota).param("matricula", "73001").with(professor))
                    .andExpect(jsonPath("$.itens").isEmpty());
        }
        for (String rota : List.of("/api/peis/" + outro.pei(), "/api/peas/" + outro.pea(),
                "/api/rais/" + outro.rai(), "/api/estudos-caso/" + outro.estudo(),
                "/api/estudos-caso/" + outro.estudo() + "/situacao")) {
            mvc.perform(get(rota).with(equipe)).andExpect(status().isForbidden());
        }
        for (String rota : List.of("/api/estudos-caso", "/api/planos-acao")) {
            mvc.perform(get(rota).with(equipe)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        }
        mvc.perform(delete("/api/planos-acao/{id}", outro.plano()).with(equipe)).andExpect(status().isForbidden());
        mvc.perform(get("/api/estudos-caso/{id}", proprio.estudo()).with(professor))
                .andExpect(status().isOk()).andExpect(jsonPath("$.editavel").value(false))
                .andExpect(jsonPath("$.campos.periodoLetivo").value("2026.1"))
                .andExpect(jsonPath("$.campos.medicacaoContinuaFlagQuais").doesNotExist())
                .andExpect(jsonPath("$.campos.deficienciaNecessidadeInformada").doesNotExist());
        mvc.perform(get("/api/planos-acao").with(professor)).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].medicacaoContinuaFlagQuais").doesNotExist())
                .andExpect(jsonPath("$[0].comorbidadeRelevanteFlagQuais").doesNotExist());
        var saude = user(id).authorities(new SimpleGrantedAuthority("ROLE_CLAI_PSICOPEDAGOGO"),
                new SimpleGrantedAuthority("AUTH_SAUDE"));
        mvc.perform(get("/api/estudos-caso/{id}/documentos", outro.estudo()).with(saude))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/estudos-caso/{id}/documentos", proprio.estudo()).with(saude))
                .andExpect(status().isOk());
        mvc.perform(delete("/api/rais/{id}", outro.rai()).with(professor)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/rais/{id}", proprio.rai()).with(user(id).roles("ALUNO_APOIADOR")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/rais/{id}", proprio.rai()).with(professor)).andExpect(status().isOk());
        mvc.perform(delete("/api/rais/{id}", proprio.rai()).with(professor)).andExpect(status().isNoContent());
    }
}
