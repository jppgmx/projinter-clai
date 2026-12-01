package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.controller.PlanoAcaoClaiController;
import br.edu.ifpb.clai.backend.dto.DadosPlanoAcaoClai;
import br.edu.ifpb.clai.backend.dto.PlanoAcaoClaiDetalhes;
import br.edu.ifpb.clai.backend.exception.ApiExceptionHandler;
import br.edu.ifpb.clai.backend.exception.EstudoCasoNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.PlanoAcaoClaiNaoEncontradoException;
import br.edu.ifpb.clai.backend.service.PlanoAcaoClaiService;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PlanoAcaoClaiControllerTests {
    private static final String ROTA = "/api/planos-acao";
    private static final String CORPO = """
            {
              "periodoLetivo": "2026.1",
              "comorbidadeRelevanteFlagQuais": "Não",
              "medicacaoContinuaFlagQuais": "Não",
              "frequentaServicosApoioFlagQuais": "Não",
              "apresentouDocsComprobatoriosFlagQuais": "Não",
              "identificacaoNecessidadesConsideracoes": "Acessibilidade",
              "relatoAvancosDificuldadesPotencialidades": "Em acompanhamento",
              "principaisDemandasCaso": "Material acessível",
              "propostasIniciaisIntervencao": "Revisar atividades"
            }
            """;
    private static final DadosPlanoAcaoClai DADOS = new DadosPlanoAcaoClai(
            "2026.1", "Não", "Não", "Não", "Não", "Acessibilidade", "Em acompanhamento",
            "Material acessível", "Revisar atividades", null);
    private static final PlanoAcaoClaiDetalhes PLANO = new PlanoAcaoClaiDetalhes(
            12, "TESTE-1", 7, LocalDate.of(2026, 3, 1), "2026.1", "Não", "Não", "Não", "Não",
            "Acessibilidade", "Em acompanhamento", "Material acessível", "Revisar atividades", null);

    private final PlanoAcaoClaiService service = mock(PlanoAcaoClaiService.class);
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new PlanoAcaoClaiController(service))
            .setControllerAdvice(new ApiExceptionHandler()).build();

    @Test
    void criaPlanoComIdDoEstudoEDadosAninhados() throws Exception {
        when(service.criar(7, DADOS)).thenReturn(PLANO);

        mvc.perform(post(ROTA).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"idEstudoCaso\":7,\"dados\":" + CORPO + "}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPlanoAcao").value(12))
                .andExpect(jsonPath("$.dataEmissao").value("2026-03-01"));
    }

    @Test
    void listaPlanosEDevolveArrayVazioQuandoNaoHaRegistros() throws Exception {
        when(service.listar()).thenReturn(List.of(PLANO)).thenReturn(List.of());

        mvc.perform(get(ROTA)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].idPlanoAcao").value(12));
        mvc.perform(get(ROTA)).andExpect(status().isOk()).andExpect(content().json("[]"));
    }

    @Test
    void editaComIdDaUrlEDadosDiretamenteNoCorpo() throws Exception {
        when(service.editar(12, DADOS)).thenReturn(PLANO);

        mvc.perform(put(ROTA + "/12").contentType(MediaType.APPLICATION_JSON).content(CORPO))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matriculaEstudante").value("TESTE-1"));
    }

    @Test
    void excluiSemCorpoNaResposta() throws Exception {
        mvc.perform(delete(ROTA + "/12")).andExpect(status().isNoContent())
                .andExpect(content().string(""));

        verify(service).deletar(12);
    }

    @Test
    void rejeitaCamposInvalidosEIdsNaoPositivosAntesDeChamarServico() throws Exception {
        mvc.perform(post(ROTA).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"idEstudoCaso\":0,\"dados\":{}}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.idEstudoCaso").exists())
                .andExpect(jsonPath("$.campos['dados.periodoLetivo']").exists());
        mvc.perform(put(ROTA + "/12").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.periodoLetivo").exists());
        mvc.perform(delete(ROTA + "/0")).andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void traduzEstudoEPlanoInexistentesPara404() throws Exception {
        when(service.criar(7, DADOS)).thenThrow(new EstudoCasoNaoEncontradoException());
        when(service.editar(12, DADOS)).thenThrow(new PlanoAcaoClaiNaoEncontradoException());
        doThrow(new PlanoAcaoClaiNaoEncontradoException()).when(service).deletar(12);

        mvc.perform(post(ROTA).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"idEstudoCaso\":7,\"dados\":" + CORPO + "}"))
                .andExpect(status().isNotFound());
        mvc.perform(put(ROTA + "/12").contentType(MediaType.APPLICATION_JSON).content(CORPO))
                .andExpect(status().isNotFound());
        mvc.perform(delete(ROTA + "/12")).andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(404));
    }
}
