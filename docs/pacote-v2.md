# Pacote de mudanças — `feature/v2`

Registro das mudanças e correções aplicadas na branch `feature/v2` (base `development` em `6a8a237`).

| Commit | Área | Descrição |
| :--- | :--- | :--- |
| `1fcf897` | Infra / Frontend | Cria `apps/frontend/Dockerfile` multi-stage (`base`, `dev`, `test`, `build`, `prod`) com estáticos de produção em `/srv` para o Nginx do Compose e adiciona `apps/frontend/.dockerignore`. |
| `4910600` | Infra / Compose & Nginx | Reorganiza `docker-compose-dev.yml` (`postgres`, `backend`, `frontend`, `nginx`) e `docker-compose-prod.yml` (`frontend`, `backend`, `nginx`) com volume compartilhado `frontend-static` para `/srv`, healthcheck no backend prod e `gateway/nginx.conf` servindo estáticos com fallback SPA e proxy reverso de `/api/` para o backend. |
| `5644fb3` | Frontend / Git | Remove pasta duplicada obsoleta `apps/frontend/src/`, 13 arquivos legados órfãos da raiz de `apps/frontend/`, o `cadastro-estudante.html` órfão da raiz e completa os `.gitignore` (raiz, `apps/frontend`, `apps/backend` e `gateway`). |
| `2daa8bf` | Backend / POM | Remove empacotamento do frontend (`../frontend/*`) e boilerplate do `apps/backend/pom.xml`, remove `PaginasFrontendController` e os 4 testes de entrega de arquivos estáticos pelo backend. |
| `5359dea` | Infra / Backend | Reestrutura `apps/backend/Dockerfile` em estágios (`base`, `dev`, `test`, `build`, `prod`) sem dependência de Node/frontend, adiciona `apps/backend/.dockerignore`, remove `apps/.dockerignore` e atualiza os Composers para `context: ./apps/backend`. |
| `6fcd569` | Frontend | Unifica o código React atualizado em `apps/frontend/src/` (incluindo `src/index.css`), remove `apps/frontend/js/src/` e `apps/frontend/css/index.css` e atualiza `index.html`, `vite.config.ts`, `tsconfig.app.json` e `tests/auth.test.mjs`. |
| `217da60` | Backend / Config | Move `apps/backend/application-local.properties.example` para `apps/backend/src/main/resources/application.properties.example`. |
| `796e085` | Backend / Segurança (#50) | Remove credenciais versionadas do Supabase de `application-dev.properties` (apontando fallback para o PostgreSQL local), separa propriedades comuns/específicas em `application*.properties`, remove `application.properties.example` de `resources/` e ajusta `BackendApplication.xml`. |
| `0212679` | Backend / JPA | Completa o mapeamento JPA de `EstudoCaso` (todas as 65 colunas), `Curso` e `Profissional`, cria as entidades `Setor`, `DocumentoMedico`, `PlanoAcaoClai`, `FuncionarioConta` e `FuncionarioSessao` e alinha `schema-cadastro.sql` ao `schema.sql`. |
| `6ba1bb2` | Backend / Testes | Adiciona limpeza automática do schema temporário em `PostgresIntegrationSupport`, cria testes de integração `MockMvc` + PostgreSQL para situação de estudo de caso (`SituacaoEstudoCasoTests`), documentos médicos (`DocumentoMedicoTests`) e edição de estudante (`RegistroEstudanteTests`), e desacopla `SituacaoEstudoCasoServiceTests`. |
| `65702a4` | Backend / Repositórios (#55) | Migra todos os 9 repositórios (`CursoRepository`, `ProfissionalRepository`, `EstudanteRepository`, `EstudoCasoRepository`, `AtualizacaoEstudoCasoRepository`, `SituacaoEstudoCasoRepository`, `DocumentoMedicoRepository`, `FuncionarioContaRepository`, `FuncionarioSessaoRepository`) de `JdbcTemplate` para JPA/Spring Data JPA. |
| `b282c9d` | Backend / Pacotes | Padroniza os pacotes por camada em inglês (`config`, `controller`, `dto`, `entity`, `exception`, `model`, `repository`, `service`), separando `ArquivoMedico` e `CampoEstudoCaso` em `model` e deixando `entity` apenas para `@Entity` JPA. |
