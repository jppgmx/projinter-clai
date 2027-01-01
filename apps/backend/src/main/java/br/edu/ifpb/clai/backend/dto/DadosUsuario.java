package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.NivelRestricao;
import br.edu.ifpb.clai.backend.entity.Perfil;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record DadosUsuario(
        @NotBlank @Size(max = 30) String matricula,
        @NotBlank @Size(min = 2, max = 100) String nome,
        @NotNull Perfil role,
        @NotNull NivelRestricao nivelRestricao,
        @NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 80) String> papeisSetoriais,
        Boolean autorizacaoSaude,
        Boolean acessoAtivo,
        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) @Size(min = 8, max = 72) String senha) {

    public DadosUsuario {
        if (matricula != null) matricula = matricula.strip();
        if (nome != null) nome = nome.strip();
    }
}
