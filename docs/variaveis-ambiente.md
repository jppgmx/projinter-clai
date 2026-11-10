# Variáveis de Ambiente e Configuração de Banco de Dados

Este documento descreve as variáveis de ambiente utilizadas no projeto CLAI, separadas por ambiente (**Desenvolvimento** e **Produção**), bem como o funcionamento do serviço **PostgreSQL local** e o **Schema Unificado** de banco de dados.

---

## 1. Ambientes e Arquivos de Variáveis

O projeto adota arquivos de configuração `.env` específicos para cada ambiente, mantendo modelos versionados no repositório (`.env.*.example`) e ignorando os arquivos reais (`.env`, `.env.*`) pelo `.gitignore` para proteção de credenciais.

| Ambiente | Arquivo Modelo | Arquivo Real | Docker Compose correspondente |
| :--- | :--- | :--- | :--- |
| **Desenvolvimento** | [`.env.dev.example`](file:///home/jp/Workspace/projinter-clai/.env.dev.example) | `.env.dev` | [`docker-compose-dev.yml`](file:///home/jp/Workspace/projinter-clai/docker-compose-dev.yml) |
| **Produção** | [`.env.prod.example`](file:///home/jp/Workspace/projinter-clai/.env.prod.example) | `.env.prod` | [`docker-compose-prod.yml`](file:///home/jp/Workspace/projinter-clai/docker-compose-prod.yml) |

---

## 2. Variáveis de Desenvolvimento (`.env.dev`)

No ambiente de desenvolvimento, todos os valores possuem valores padrão (*fallbacks*) definidos no [`docker-compose-dev.yml`](file:///home/jp/Workspace/projinter-clai/docker-compose-dev.yml), permitindo subir o ambiente sem a necessidade estrita de criação prévia do arquivo `.env.dev`. Para customizar as configurações, copie o modelo:

```bash
cp .env.dev.example .env.dev
```

### Detalhamento das Variáveis de Desenvolvimento

| Variável | Descrição | Padrão no Compose |
| :--- | :--- | :--- |
| `POSTGRES_DB` | Nome do banco de dados local criado no container PostgreSQL | `clai_dev` |
| `POSTGRES_USER` | Usuário do banco local | `clai_dev` |
| `POSTGRES_PASSWORD` | Senha do banco local | `clai_dev` |
| `DB_PORT` | Porta mapeada no host para conexão direta ao PostgreSQL (`127.0.0.1:<DB_PORT>:5432`) | `5432` |
| `BACKEND_PORT` | Porta mapeada no host para a API Spring Boot (`127.0.0.1:<BACKEND_PORT>:8080`) | `8080` |
| `LOG_LEVEL` | Nível de log da aplicação Spring Boot (`DEBUG`, `INFO`, `WARN`, `ERROR`) | `INFO` |
| `JWT_SECRET` | Chave secreta em Base64 com pelo menos 32 bytes (256 bits) para assinatura dos tokens JWT | `dGVzdGUtY2hhdmUtc2VjcmV0YS1jbGFpLWp3dC0yNTYtYml0cw==` |
| `JWT_TTL_SECONDS` | Tempo de expiração do token JWT em segundos | `1800` (30 min) |
| `HTTP_PORT` | Porta externa do gateway Nginx | `80` |

---

## 3. Variáveis de Produção (`.env.prod`)

Em produção, variáveis sensíveis são **estritamente obrigatórias**. O [`docker-compose-prod.yml`](file:///home/jp/Workspace/projinter-clai/docker-compose-prod.yml) valida e interrompe a inicialização caso alguma dessas variáveis não esteja definida.

Para configurar o ambiente de produção:

```bash
cp .env.prod.example .env.prod
# Edite com suas credenciais seguras e segredo JWT
```

### Detalhamento das Variáveis de Produção

| Variável | Obrigatoriedade | Descrição |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | **Obrigatória** | URL JDBC de conexão ao banco PostgreSQL de produção |
| `SPRING_DATASOURCE_USERNAME` | **Obrigatória** | Usuário com permissão de acesso ao banco de dados |
| `SPRING_DATASOURCE_PASSWORD` | **Obrigatória** | Senha do usuário do banco |
| `JWT_SECRET` | **Obrigatória** | Chave secreta em Base64 com pelo menos 32 bytes (256 bits) para assinatura JWT |
| `JWT_TTL_SECONDS` | Opcional (padrão: `1800`) | Tempo de vida dos tokens de autenticação em segundos |
| `DB_POOL_MAX_SIZE` | Opcional (padrão: `5`) | Tamanho máximo do pool de conexões HikariCP |
| `LOG_LEVEL` | Opcional (padrão: `INFO`) | Nível de log em produção (recomendado: `WARN`) |
| `HTTP_PORT` | Opcional (padrão: `80`) | Porta de escuta do gateway Nginx |

> [!TIP]
> Para gerar uma chave segura de 32 bytes em Base64 para o `JWT_SECRET`:
> ```bash
> openssl rand -base64 32
> ```

---

## 4. PostgreSQL Local no Desenvolvimento

O [`docker-compose-dev.yml`](file:///home/jp/Workspace/projinter-clai/docker-compose-dev.yml) inclui o serviço `postgres` baseado na imagem oficial `postgres:17-alpine`:

1. **Rede interna:** O container backend comunica-se diretamente com o serviço PostgreSQL através do nome de serviço `postgres:5432` na rede interna do Compose.
2. **Exposição no Host:** A porta 5432 é vinculada a `127.0.0.1:${DB_PORT:-5432}` para permitir acesso via IDEs ou ferramentas de banco de dados (DBeaver, DataGrip, psql) sem expor o banco para interfaces públicas.
3. **Persistência de Dados:** O diretório de dados do container é persistido no volume local `./docker-data/postgres`, que é ignorado pelo Git via `.gitignore`.
4. **Healthcheck:** O container do PostgreSQL possui verificação de saúde com `pg_isready`:
   ```yaml
   healthcheck:
     test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-clai_dev} -d ${POSTGRES_DB:-clai_dev}"]
     interval: 5s
     timeout: 5s
     retries: 5
   ```
5. **Ordem de Inicialização:** O serviço `backend` utiliza `depends_on` com condição `service_healthy` no `postgres`, garantindo que a aplicação Spring Boot inicie somente após o banco estar pronto para receber conexões.

---

## 5. Schema Unificado de Banco de Dados (`schema.sql`)

O arquivo [`apps/backend/src/main/resources/schema.sql`](file:///home/jp/Workspace/projinter-clai/apps/backend/src/main/resources/schema.sql) é montado no entrypoint de inicialização do PostgreSQL local (`/docker-entrypoint-initdb.d/01-schema.sql:ro`), sendo executado automaticamente na inicialização de um diretório de dados vazio. Um diretório de dados existente não reexecuta o `schema.sql`.

Ele consolida todos os modelos de dados do sistema respeitando a ordem de integridade referencial:

1. **`setor`**: Setores do campus IFPB (CLAI, COPED, CAEST, Coordenação de Curso, Setor Pedagógico, Docente, Outro).
2. **`curso`**: Catálogo de cursos ofertados no campus.
3. **`profissional`**: Profissionais responsáveis (CLAI, psicopedagogos, docentes) vinculados a setores.
4. **`estudante`**: Cadastro discente com dados de contato, matrícula única e chave estrangeira para `curso`.
5. **`estudo_de_caso`**: Anamnese completa (seções 1 a 10), assinaturas, situação de arquivamento/trancamento e chaves estrangeiras para profissionais.
6. **`plano_acao_clai`**: Plano de Ação individualizado com propostas de intervenção, avanços e demandas, vinculado ao estudante e ao estudo de caso.
7. **`documento_medico`**: Armazenamento de laudos e anexos comprobatórios vinculados ao estudo de caso em formato binário (`BYTEA`).

Além das estruturas de tabelas e índices, o script inclui carga inicial de setores e cursos padrão para desenvolvimento imediato.

O Flyway gerencia as tabelas de autenticação:

- `V1__criar_contas_de_funcionarios.sql` cria `funcionario_conta`.
- `V2__criar_sessoes_de_funcionarios.sql` cria `funcionario_sessao`.

Em um schema não vazio e sem histórico do Flyway, `spring.flyway.baseline-on-migrate=true` registra o baseline na versão 0, permitindo que V1 e V2 sejam aplicadas em ordem.

---

## 6. Como Executar os Ambientes

### Ambiente de Desenvolvimento
```bash
# Executando com variáveis padrão:
docker compose -f docker-compose-dev.yml up --build -d --wait

# Ou fornecendo o arquivo .env.dev customizado:
docker compose --env-file .env.dev -f docker-compose-dev.yml up --build -d --wait
```

O backend aguarda o PostgreSQL ficar saudável. O Nginx aguarda o backend
responder HTTP 401 em `GET /api/auth/me` sem autenticação, indicando que a
API iniciou e está protegida. Isso evita respostas 502 durante a partida
do Spring. A opção `--wait` aguarda os serviços ficarem prontos antes de
concluir o comando; a primeira execução pode demorar para baixar as
dependências Maven. O healthcheck não realiza login nem altera dados.

### Ambiente de Produção
```bash
docker compose --env-file .env.prod -f docker-compose-prod.yml up -d
```
