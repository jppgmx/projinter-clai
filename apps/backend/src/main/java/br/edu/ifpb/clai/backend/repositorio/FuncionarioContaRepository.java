package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class FuncionarioContaRepository {
    private final JdbcTemplate jdbc;

    public FuncionarioContaRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Conta> buscarPorMatricula(String matricula) {
        return jdbc.query("""
                SELECT id, matricula, papeis_setoriais, role, senha_hash
                FROM funcionario_conta
                WHERE matricula = ?
                """, (rs, linha) -> new Conta(
                new IdentidadeAutenticada(rs.getLong("id"), rs.getString("matricula"),
                        List.of((String[]) rs.getArray("papeis_setoriais").getArray()), rs.getString("role")),
                rs.getString("senha_hash")), matricula).stream().findFirst();
    }

    public record Conta(IdentidadeAutenticada identidade, String senhaHash) {}
}
