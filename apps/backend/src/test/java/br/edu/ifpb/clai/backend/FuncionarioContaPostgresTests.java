package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.repositorio.FuncionarioContaRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@EnabledIfEnvironmentVariable(named = "CLAI_TEST_DATABASE_URL", matches = "jdbc:postgresql:.*")
@ActiveProfiles("test")
@SpringBootTest
class FuncionarioContaPostgresTests extends PostgresIntegrationSupport {
    @Autowired JdbcTemplate jdbc;
    @Autowired FuncionarioContaRepository contas;
    @Autowired PasswordEncoder senhas;

    @Test
    void consultaContaProvisionadaERejeitaMatriculaDuplicada() {
        String matricula = "T-" + UUID.randomUUID().toString().substring(0, 12);
        String hash = senhas.encode(UUID.randomUUID().toString());
        String inserir = """
                INSERT INTO funcionario_conta (matricula, senha_hash, role, papeis_setoriais)
                VALUES (?, ?, 'USER', ARRAY['SETOR_DE_TESTE'])
                """;
        jdbc.update(inserir, matricula, hash);

        var conta = contas.buscarPorMatricula(matricula).orElseThrow();
        assertThat(conta.identidade().id()).isPositive();
        assertThat(conta.identidade().matricula()).isEqualTo(matricula);
        assertThat(conta.identidade().role()).isEqualTo("USER");
        assertThat(conta.identidade().papeisSetoriais()).containsExactly("SETOR_DE_TESTE");
        assertThat(hash.equals(conta.senhaHash())).isTrue();
        assertThatThrownBy(() -> jdbc.update(inserir, matricula, hash)).isInstanceOf(DuplicateKeyException.class);
    }
}
