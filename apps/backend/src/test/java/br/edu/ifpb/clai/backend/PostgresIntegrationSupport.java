package br.edu.ifpb.clai.backend;

import java.security.SecureRandom;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Base64;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/** Conexão exclusiva do banco de testes, com schema novo a cada execução e limpeza no encerramento. */
abstract class PostgresIntegrationSupport {
    private static final String SCHEMA = "clai_test_" + UUID.randomUUID().toString().replace("-", "");
    private static final AtomicBoolean HOOK_REGISTRADO = new AtomicBoolean(false);

    static String gerarChaveJwtDeTeste() {
        byte[] chave = new byte[32];
        new SecureRandom().nextBytes(chave);
        return Base64.getEncoder().encodeToString(chave);
    }

    @DynamicPropertySource
    static void configurarPostgres(DynamicPropertyRegistry registry) {
        String url = System.getenv("CLAI_TEST_DATABASE_URL");
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("Defina CLAI_TEST_DATABASE_URL para executar testes de integração.");
        }
        if (!url.matches("^jdbc:postgresql://[^/]+/clai_test(?:[?].*)?$")) {
            throw new IllegalArgumentException("Os testes exigem um banco PostgreSQL chamado clai_test.");
        }
        if (url.contains("currentSchema=")) {
            throw new IllegalArgumentException("O schema de teste é definido automaticamente; remova currentSchema da URL.");
        }
        String senha = System.getenv("CLAI_TEST_DATABASE_PASSWORD");
        if (senha == null || senha.isBlank()) {
            throw new IllegalArgumentException("Defina CLAI_TEST_DATABASE_PASSWORD para o PostgreSQL exclusivo dos testes.");
        }
        String usuario = variavel("CLAI_TEST_DATABASE_USERNAME", "clai_test");
        registrarLimpezaDeSchema(url, usuario, senha);

        String urlTeste = url + (url.contains("?") ? "&" : "?") + "currentSchema=" + SCHEMA;
        // Estas propriedades têm precedência sobre variáveis SPRING_DATASOURCE_* externas.
        registry.add("spring.datasource.url", () -> urlTeste);
        registry.add("spring.datasource.username", () -> usuario);
        registry.add("spring.datasource.password", () -> senha);
        registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
        registry.add("spring.datasource.hikari.connection-init-sql", () -> "CREATE SCHEMA IF NOT EXISTS " + SCHEMA);
        registry.add("spring.sql.init.mode", () -> "always");
        registry.add("spring.sql.init.schema-locations", () -> "classpath:schema-cadastro.sql");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "validate");
        registry.add("spring.flyway.baseline-on-migrate", () -> true);
        registry.add("spring.flyway.baseline-version", () -> "0");
        String jwtSecret = gerarChaveJwtDeTeste();
        registry.add("JWT_SECRET", () -> jwtSecret);
    }

    private static void registrarLimpezaDeSchema(String url, String usuario, String senha) {
        if (HOOK_REGISTRADO.compareAndSet(false, true)) {
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                try (var conn = DriverManager.getConnection(url, usuario, senha);
                     var stmt = conn.createStatement()) {
                    stmt.execute("DROP SCHEMA IF EXISTS " + SCHEMA + " CASCADE");
                } catch (SQLException ignored) {
                    // Ignora falhas de limpeza no encerramento da JVM.
                }
            }, "clai-test-schema-cleanup"));
        }
    }

    private static String variavel(String nome, String padrao) {
        String valor = System.getenv(nome);
        return valor == null || valor.isBlank() ? padrao : valor;
    }
}
