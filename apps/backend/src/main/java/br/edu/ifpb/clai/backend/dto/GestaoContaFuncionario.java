package br.edu.ifpb.clai.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class GestaoContaFuncionario {
    private static final int MINIMO_SENHA = 8;

    private GestaoContaFuncionario() {}

    public record Filtros(
            String busca,
            @Pattern(regexp = "USER|ADMIN|", message = "Informe USER ou ADMIN.") String role,
            Boolean ativa,
            @Min(0) @Max(21_474_836) Integer pagina,
            @Min(1) @Max(100) Integer tamanho) {

        public Filtros {
            busca = busca == null ? "" : busca.strip();
            role = "".equals(role) ? null : role;
            pagina = pagina == null ? 0 : pagina;
            tamanho = tamanho == null ? 20 : tamanho;
        }
    }

    public record Criacao(
            @NotBlank @Size(max = 30) String matricula,
            @NotBlank @Size(min = MINIMO_SENHA) String senha,
            @NotBlank @Pattern(regexp = "USER|ADMIN", message = "Informe USER ou ADMIN.") String role,
            @NotEmpty List<@NotBlank String> papeisSetoriais) {

        public Criacao {
            matricula = matricula == null ? null : matricula.strip();
        }
    }

    public record Edicao(
            @NotBlank @Pattern(regexp = "USER|ADMIN", message = "Informe USER ou ADMIN.") String role,
            @NotEmpty List<@NotBlank String> papeisSetoriais) {}

    public record Conta(long id, String matricula, String role, List<String> papeisSetoriais, boolean ativa) {}

    public record ContaListada(long id, String matricula, String role, List<String> papeisSetoriais,
            boolean ativa, @JsonFormat(shape = JsonFormat.Shape.STRING) Instant ultimoAcessoEm) {}

    public record Sessao(String id, @JsonFormat(shape = JsonFormat.Shape.STRING) Instant criadaEm,
            @JsonFormat(shape = JsonFormat.Shape.STRING) Instant ultimaAtividadeEm, boolean ativa) {}

    public record RedefinicaoSenha(@NotBlank @Size(min = MINIMO_SENHA) String novaSenha) {
        @Override
        public String toString() {
            return "RedefinicaoSenha";
        }
    }

    public record Pagina(List<ContaListada> conteudo, int pagina, int tamanho, long total) {}
}
