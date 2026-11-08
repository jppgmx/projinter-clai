package br.edu.ifpb.clai.backend.repositorio;

import java.sql.Timestamp;
import java.time.Instant;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class FuncionarioSessaoRepository {
    private final JdbcTemplate jdbc;

    public FuncionarioSessaoRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void registrar(String jti, String matricula, Instant criadaEm) {
        jdbc.update("""
                INSERT INTO funcionario_sessao (jti, matricula, criada_em)
                VALUES (?, ?, ?)
                """, jti, matricula, Timestamp.from(criadaEm));
    }

    public boolean estaAtiva(String jti, String matricula) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM funcionario_sessao
                    WHERE jti = ? AND matricula = ? AND revogada_em IS NULL
                )
                """, Boolean.class, jti, matricula));
    }

    public boolean revogar(String jti, String matricula, Instant revogadaEm) {
        return jdbc.update("""
                UPDATE funcionario_sessao SET revogada_em = ?
                WHERE jti = ? AND matricula = ? AND revogada_em IS NULL
                """, Timestamp.from(revogadaEm), jti, matricula) == 1;
    }
}
