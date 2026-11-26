# Pacote de mudanças — `feature/v2`

Registro das mudanças e correções aplicadas na branch `feature/v2` (base `development` em `6a8a237`).

| Commit | Área | Descrição |
| :--- | :--- | :--- |
| `1fcf897` | Infra / Frontend | Cria `apps/frontend/Dockerfile` multi-stage (`base`, `dev`, `test`, `build`, `prod`) com estáticos de produção em `/srv` para o Nginx do Compose e adiciona `apps/frontend/.dockerignore`. |
| `4910600` | Infra / Compose & Nginx | Reorganiza `docker-compose-dev.yml` (`postgres`, `backend`, `frontend`, `nginx`) e `docker-compose-prod.yml` (`frontend`, `backend`, `nginx`) com volume compartilhado `frontend-static` para `/srv`, healthcheck no backend prod e `gateway/nginx.conf` servindo estáticos com fallback SPA e proxy reverso de `/api/` para o backend. |
| `5644fb3` | Frontend / Git | Remove pasta duplicada obsoleta `apps/frontend/src/`, 13 arquivos legados órfãos da raiz de `apps/frontend/`, o `cadastro-estudante.html` órfão da raiz e completa os `.gitignore` (raiz, `apps/frontend`, `apps/backend` e `gateway`). |
| `2daa8bf` | Backend / POM | Remove empacotamento do frontend (`../frontend/*`) e boilerplate do `apps/backend/pom.xml`, remove `PaginasFrontendController` e os 4 testes de entrega de arquivos estáticos pelo backend. |
