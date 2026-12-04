package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.config.JwtSecurityConfig;
import br.edu.ifpb.clai.backend.controller.GestaoContaFuncionarioController;
import br.edu.ifpb.clai.backend.entity.FuncionarioSessao;
import br.edu.ifpb.clai.backend.entity.FuncionarioConta;
import br.edu.ifpb.clai.backend.repository.FuncionarioContaRepository;
import br.edu.ifpb.clai.backend.repository.FuncionarioSessaoRepository;
import br.edu.ifpb.clai.backend.service.FuncionarioSessaoService;
import br.edu.ifpb.clai.backend.service.GestaoContaFuncionarioService;
import br.edu.ifpb.clai.backend.service.IdentificadorSessaoAdmin;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Map;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(GestaoContaFuncionarioController.class)
@Import({JwtSecurityConfig.class, GestaoContaFuncionarioService.class, FuncionarioSessaoService.class,
        IdentificadorSessaoAdmin.class})
class GestaoContaFuncionarioTests {
    private static final String ROTA = "/api/admin/contas";
    private static final String CRIACAO = """
            {"matricula":" CONTA-TESTE ","senha":"senha-ficticia","role":"USER","papeisSetoriais":["SETOR"]}
            """;
    private static final String EDICAO = """
            {"role":"USER","papeisSetoriais":["OUTRO"]}
            """;

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtEncoder jwt;
    @Autowired PasswordEncoder senhas;
    @MockitoBean FuncionarioContaRepository contas;
    @MockitoBean FuncionarioSessaoRepository sessoes;

    @DynamicPropertySource
    static void configurarJwt(DynamicPropertyRegistry registry) {
        String chave = PostgresIntegrationSupport.gerarChaveJwtDeTeste();
        registry.add("JWT_SECRET", () -> chave);
    }

    @Test
    void exigeAdministracaoEmTodasAsRotas() throws Exception {
        String user = bearer("USER");
        for (var requisicao : List.of(get(ROTA), post(ROTA), put(ROTA + "/2"),
                patch(ROTA + "/2/ativar"), patch(ROTA + "/2/desativar"),
                get(ROTA + "/2/sessoes"), delete(ROTA + "/2/sessoes"),
                delete(ROTA + "/2/sessoes/id"), put(ROTA + "/2/senha"))) {
            mvc.perform(requisicao)
                    .andExpect(status().isUnauthorized())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.status").value(401));
            mvc.perform(requisicao.header("Authorization", user))
                    .andExpect(status().isForbidden())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.status").value(403));
        }
    }

    @Test
    void listaComFiltrosEConsultaParametrosInvalidos() throws Exception {
        String admin = bearer("ADMIN");
        when(contas.listar("TESTE", "USER", true, 2, 2)).thenReturn(List.of(conta(2, "USER")));
        when(contas.contar("TESTE", "USER", true)).thenReturn(3L);

        mvc.perform(get(ROTA).header("Authorization", admin)
                        .param("busca", "TESTE").param("role", "USER").param("ativa", "true")
                        .param("pagina", "1").param("tamanho", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].matricula").value("CONTA-2"))
                .andExpect(jsonPath("$.conteudo[0].senhaHash").doesNotExist())
                .andExpect(jsonPath("$.pagina").value(1))
                .andExpect(jsonPath("$.tamanho").value(2))
                .andExpect(jsonPath("$.total").value(3));

        mvc.perform(get(ROTA).header("Authorization", admin).param("tamanho", "101"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.tamanho").exists());
        mvc.perform(get(ROTA).header("Authorization", admin).param("ativa", "?"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.ativa").exists());
    }

    @Test
    void criaContaAtivaComHashERejeitaDuplicidade() throws Exception {
        String admin = bearer("ADMIN");
        doAnswer(chamada -> {
            FuncionarioConta conta = chamada.getArgument(0);
            assertThat(senhas.matches("senha-ficticia", conta.getSenhaHash())).isTrue();
            ReflectionTestUtils.setField(conta, "id", 2L);
            return null;
        }).when(contas).salvarNova(any(FuncionarioConta.class));

        mvc.perform(post(ROTA).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(CRIACAO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.matricula").value("CONTA-TESTE"))
                .andExpect(jsonPath("$.ativa").value(true))
                .andExpect(jsonPath("$.senhaHash").doesNotExist());

        when(contas.existeMatricula("CONTA-TESTE")).thenReturn(true);
        mvc.perform(post(ROTA).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(CRIACAO))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Matrícula já cadastrada."));
    }

    @Test
    void validaCriacaoEEdicaoComErrosPorCampo() throws Exception {
        String admin = bearer("ADMIN");
        mvc.perform(post(ROTA).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(CRIACAO.replace("senha-ficticia", "é".repeat(37))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senha").exists());
        mvc.perform(post(ROTA).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(CRIACAO.replace("senha-ficticia", "curta")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.senha").exists());
        mvc.perform(put(ROTA + "/2").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"role":"OUTRO","papeisSetoriais":[null," "]}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.role").exists())
                .andExpect(jsonPath("$.campos['papeisSetoriais[0]']").exists());
        mvc.perform(put(ROTA + "/2").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(EDICAO.replace("[\"OUTRO\"]", "[]")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.papeisSetoriais").exists());
        verify(contas, never()).serializarAlteracoes();
    }

    @Test
    void editaDesativaEAtiva() throws Exception {
        String admin = bearer("ADMIN");
        when(contas.buscarPorId(2, LockModeType.PESSIMISTIC_WRITE)).thenReturn(Optional.of(conta(2, "USER")));

        mvc.perform(put(ROTA + "/2").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(EDICAO.replace("\"USER\"", "\"ADMIN\"")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.papeisSetoriais[0]").value("OUTRO"));
        verify(sessoes).revogarTodas(eq("CONTA-2"), any(Instant.class));

        when(contas.contarAdministradoresAtivos()).thenReturn(2L);
        mvc.perform(patch(ROTA + "/2/desativar").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativa").value(false));

        mvc.perform(patch(ROTA + "/2/ativar").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativa").value(true));
        verify(sessoes, times(2)).revogarTodas(eq("CONTA-2"), any(Instant.class));
    }

    @Test
    void protegeOProprioAdminEOUltimoAdminAtivo() throws Exception {
        String admin = bearer("ADMIN");
        when(contas.buscarPorId(1, LockModeType.PESSIMISTIC_WRITE)).thenReturn(Optional.of(conta(1, "ADMIN")));
        when(contas.contarAdministradoresAtivos()).thenReturn(2L, 2L, 1L, 1L);

        mvc.perform(patch(ROTA + "/1/desativar").header("Authorization", admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Você não pode desativar sua própria conta."));
        mvc.perform(put(ROTA + "/1").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(EDICAO))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Você não pode retirar de si mesmo o perfil ADMIN."));

        mvc.perform(patch(ROTA + "/1/desativar").header("Authorization", admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("A operação deve manter ao menos um administrador ativo."));
        mvc.perform(put(ROTA + "/1").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(EDICAO))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("A operação deve manter ao menos um administrador ativo."));
        verify(sessoes, never()).revogarTodas(any(), any());
    }

    @Test
    void listaUltimoAcessoQuandoExisteSessao() throws Exception {
        String admin = bearer("ADMIN");
        when(contas.listar("", null, null, 0, 20)).thenReturn(List.of(conta(2, "USER"), conta(3, "USER")));
        when(contas.ultimosAcessos(List.of("CONTA-2", "CONTA-3")))
                .thenReturn(Map.of("CONTA-3", Instant.parse("2026-04-11T08:30:00Z")));

        mvc.perform(get(ROTA).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].ultimoAcessoEm").value(nullValue()))
                .andExpect(jsonPath("$.conteudo[1].ultimoAcessoEm").value("2026-04-11T08:30:00Z"));
    }

    @Test
    void listaSessoesERevogaUmaPeloIdentificadorOpacoOuTodas() throws Exception {
        String admin = bearer("ADMIN");
        var conta = conta(2, "USER");
        var nova = new FuncionarioSessao("sessao-ficticia-2", "CONTA-2", Instant.now().minusSeconds(5));
        var antiga = new FuncionarioSessao("sessao-ficticia-1", "CONTA-2", Instant.now().minusSeconds(3600));
        when(contas.buscarPorId(2, LockModeType.NONE)).thenReturn(Optional.of(conta));
        when(contas.buscarPorId(2, LockModeType.PESSIMISTIC_WRITE)).thenReturn(Optional.of(conta));
        when(sessoes.listarRecentes("CONTA-2")).thenReturn(List.of(nova, antiga));

        String resposta = mvc.perform(get(ROTA + "/2/sessoes").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].jti").doesNotExist())
                .andExpect(jsonPath("$[0].token").doesNotExist())
                .andExpect(jsonPath("$[0].criadaEm").isString())
                .andExpect(jsonPath("$[0].ultimaAtividadeEm").isString())
                .andExpect(jsonPath("$[0].ativa").value(true))
                .andExpect(jsonPath("$[1].ativa").value(false))
                .andReturn().getResponse().getContentAsString();
        String id = json.readTree(resposta).get(0).get("id").asString();
        assertThat(resposta).doesNotContain(nova.getJti(), antiga.getJti());
        when(sessoes.revogar(eq(nova.getJti()), eq("CONTA-2"), any())).thenReturn(true);

        mvc.perform(delete(ROTA + "/2/sessoes/{id}", id).header("Authorization", admin))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        verify(sessoes).revogar(eq(nova.getJti()), eq("CONTA-2"), any());

        mvc.perform(delete(ROTA + "/2/sessoes").header("Authorization", admin))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        verify(sessoes).revogarTodas(eq("CONTA-2"), any());
    }

    @Test
    void recusaEncerramentoProprioEContaOuSessaoInexistente() throws Exception {
        String admin = bearer("ADMIN");
        for (String rota : List.of("/1/sessoes", "/1/sessoes/id")) {
            mvc.perform(delete(ROTA + rota).header("Authorization", admin))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.detail").value("Use Sair para encerrar sua própria sessão."));
        }
        mvc.perform(get(ROTA + "/3/sessoes").header("Authorization", admin))
                .andExpect(status().isNotFound());
        mvc.perform(delete(ROTA + "/3/sessoes").header("Authorization", admin))
                .andExpect(status().isNotFound());
        when(contas.buscarPorId(2, LockModeType.PESSIMISTIC_WRITE)).thenReturn(Optional.of(conta(2, "USER")));
        mvc.perform(delete(ROTA + "/2/sessoes/{id}", "00".repeat(64)).header("Authorization", admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Sessão de funcionário não encontrada."));
    }

    @Test
    void validaRedefinicaoDeSenhaERevogaSessoes() throws Exception {
        String admin = bearer("ADMIN");
        var conta = conta(2, "USER");
        when(contas.buscarPorId(2, LockModeType.PESSIMISTIC_WRITE)).thenReturn(Optional.of(conta));

        for (String invalida : List.of("curta", "é".repeat(37))) {
            String corpo = json.writeValueAsString(Map.of("novaSenha", invalida));
            String resposta = mvc.perform(put(ROTA + "/2/senha").header("Authorization", admin)
                            .contentType(MediaType.APPLICATION_JSON).content(corpo))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.campos.novaSenha").isString())
                    .andReturn().getResponse().getContentAsString();
            assertThat(resposta).doesNotContain(invalida);
        }

        String senha = "nova-senha-ficticia";
        String corpo = json.writeValueAsString(Map.of("novaSenha", senha));
        mvc.perform(put(ROTA + "/1/senha").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isConflict());
        mvc.perform(put(ROTA + "/3/senha").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isNotFound());
        verify(sessoes, never()).revogarTodas(any(), any());

        mvc.perform(put(ROTA + "/2/senha").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        assertThat(senhas.matches(senha, conta.getSenhaHash())).isTrue();
        verify(sessoes).revogarTodas(eq("CONTA-2"), any());
    }

    private String bearer(String role) {
        Instant agora = Instant.now();
        String jti = "sessao-" + role;
        when(sessoes.estaAtiva(jti, "CONTA-1")).thenReturn(true);
        if ("ADMIN".equals(role)) {
            when(contas.buscarPorId(1, LockModeType.NONE)).thenReturn(Optional.of(conta(1, role)));
        }
        var claims = JwtClaimsSet.builder().issuer(JwtSecurityConfig.ISSUER).id(jti)
                .subject("1").issuedAt(agora).expiresAt(agora.plusSeconds(300))
                .claim("matricula", "CONTA-1").claim("role", role).build();
        return "Bearer " + jwt.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    }

    private static FuncionarioConta conta(long id, String role) {
        var conta = new FuncionarioConta("CONTA-" + id, "hash-ficticio", role, List.of("SETOR"));
        ReflectionTestUtils.setField(conta, "id", id);
        return conta;
    }
}
