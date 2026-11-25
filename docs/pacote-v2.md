# Pacote de mudanças — `feature/v2`

Registro das mudanças e correções aplicadas na branch `feature/v2` (base `development` em `6a8a237`).

| Commit | Área | Descrição |
| :--- | :--- | :--- |
| `1fcf897` | Infra / Frontend | Cria `apps/frontend/Dockerfile` multi-stage (`base`, `dev`, `test`, `build`, `prod`) com estáticos de produção em `/srv` para o Nginx do Compose e adiciona `apps/frontend/.dockerignore`. |
| `4910600` | Infra / Compose & Nginx | Reorganiza `docker-compose-dev.yml` (`postgres`, `backend`, `frontend`, `nginx`) e `docker-compose-prod.yml` (`frontend`, `backend`, `nginx`) com volume compartilhado `frontend-static` para `/srv`, healthcheck no backend prod e `gateway/nginx.conf` servindo estáticos com fallback SPA e proxy reverso de `/api/` para o backend. |
