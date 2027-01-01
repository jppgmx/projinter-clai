package br.edu.ifpb.clai.backend;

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
class UsuarioAcessoTests extends PostgresIntegrationSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private final String senha = UUID.randomUUID().toString();

    private byte[] dados(String perfil, String nivel, boolean saude) {
        return json.writeValueAsBytes(Map.of("matricula", "73099", "nome", "Usuário fictício",
                "role", perfil, "nivelRestricao", nivel, "autorizacaoSaude", saude,
                "papeisSetoriais", List.of("Ensino"), "senha", senha));
    }

    private ResultActions cadastrar(String gestor, String perfil, String nivel, boolean saude) throws Exception {
        return mvc.perform(post("/api/usuarios").with(user("gestor").roles(gestor))
                .contentType(MediaType.APPLICATION_JSON).content(dados(perfil, nivel, saude)));
    }

    private String criarProfessor() throws Exception {
        return cadastrar("COORDENADOR", "PROFESSOR", "ACESSO_FUNCIONAL", false)
                .andExpect(status().isCreated()).andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.senhaHash").doesNotExist())
                .andReturn().getResponse().getHeader("Location");
    }

    private ResultActions autenticar() throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(Map.of("matricula", "73099", "senha", senha))));
    }

    private String login() throws Exception {
        var resposta = autenticar().andExpect(status().isOk()).andReturn().getResponse();
        return "Bearer " + json.readTree(resposta.getContentAsString()).get("token").asString();
    }

    @Test
    void bloqueioInvalidaTodasAsSessoesMesmoDepoisDeReativar() throws Exception {
        String url = criarProfessor();
        String primeiro = login();
        String segundo = login();
        mvc.perform(get("/api/auth/me").header("Authorization", primeiro)).andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("PROFESSOR"))
                .andExpect(jsonPath("$.nivelRestricao").value("ACESSO_FUNCIONAL"))
                .andExpect(jsonPath("$.autorizacaoSaude").value(false));
        mvc.perform(get("/api/usuarios").header("Authorization", primeiro)).andExpect(status().isForbidden());
        String revogar = url.replace("/api/", "/api/admin/") + "/revogar-acesso";
        mvc.perform(patch(revogar).with(user("coord").roles("COORDENADOR"))).andExpect(status().isForbidden());
        mvc.perform(patch(revogar).with(user("admin").roles("ADMIN"))).andExpect(status().isNoContent());
        autenticar().andExpect(status().isUnauthorized());
        mvc.perform(patch(url + "/status").with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"acessoAtivo\":true}"))
                .andExpect(status().isOk());
        for (String token : List.of(primeiro, segundo)) {
            mvc.perform(get("/api/auth/me").header("Authorization", token)).andExpect(status().isUnauthorized());
        }
        login();
    }

    @Test
    void alteracaoRevogaTokenAnteriorEExclusaoImpedeLogin() throws Exception {
        String url = criarProfessor();
        var admin = user("admin").roles("ADMIN");
        String anterior = login();
        mvc.perform(get("/api/estudos-caso/profissionais").header("Authorization", anterior)).andExpect(status().isForbidden());
        mvc.perform(put(url).with(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(dados("PROFESSOR", "RESTRICAO_MODERADA", false)))
                .andExpect(status().isOk());
        mvc.perform(get("/api/auth/me").header("Authorization", anterior)).andExpect(status().isUnauthorized());
        String novo = login();
        mvc.perform(get("/api/estudos-caso/profissionais").header("Authorization", novo)).andExpect(status().isOk());
        mvc.perform(get("/api/estudos-caso/1/documentos").header("Authorization", novo))
                .andExpect(status().isForbidden());
        mvc.perform(delete(url).with(admin)).andExpect(status().isNoContent());
        mvc.perform(get(url).with(admin)).andExpect(status().isNotFound());
        mvc.perform(get("/api/auth/me").header("Authorization", novo)).andExpect(status().isUnauthorized());
        autenticar().andExpect(status().isUnauthorized());
    }

    @Test
    void impedeEscaladaDePrivilegiosEAlteracaoDaPropriaConta() throws Exception {
        cadastrar("COORDENADOR", "ADMIN", "ACESSO_FUNCIONAL", false).andExpect(status().isForbidden());
        cadastrar("COORDENADOR", "PROFESSOR", "SUPER_RESTRICAO", false).andExpect(status().isForbidden());
        cadastrar("COORDENADOR", "PROFESSOR", "ACESSO_FUNCIONAL", true).andExpect(status().isForbidden());
        String url = cadastrar("ADMIN", "ADMIN", "SUPER_RESTRICAO", true)
                .andExpect(status().isCreated()).andReturn().getResponse().getHeader("Location");
        String token = login();
        mvc.perform(delete(url).header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(delete(url).with(user("coord").roles("COORDENADOR"))).andExpect(status().isForbidden());
        mvc.perform(get("/api/estudos-caso/2147483647/documentos").header("Authorization", token))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/usuarios").param("busca", "73099").param("apenasAtivos", "true")
                        .header("Authorization", token)).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].senhaHash").doesNotExist());
    }

    @Test
    void validaPerfilSenhaEDuplicidade() throws Exception {
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
        cadastrar("ADMIN", "USER", "ACESSO_FUNCIONAL", false).andExpect(status().isBadRequest());
        mvc.perform(post("/api/usuarios").with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(Map.of(
                                "matricula", "73099", "nome", "Exemplo", "role", "PROFESSOR",
                                "nivelRestricao", "ACESSO_FUNCIONAL", "papeisSetoriais", List.of("Ensino")))))
                .andExpect(status().isBadRequest());
        criarProfessor();
        cadastrar("ADMIN", "PROFESSOR", "ACESSO_FUNCIONAL", false).andExpect(status().isConflict());
    }
}
