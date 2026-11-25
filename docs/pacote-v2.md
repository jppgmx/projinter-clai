# Pacote de mudanças — `feature/v2`

Registro das mudanças e correções aplicadas na branch `feature/v2` (base `development` em `6a8a237`).

| Commit | Área | Descrição |
| :--- | :--- | :--- |
| `1fcf897` | Infra / Frontend | Cria `apps/frontend/Dockerfile` multi-stage (`base`, `dev`, `test`, `build`, `prod`) com estáticos de produção em `/srv` para o Nginx do Compose e adiciona `apps/frontend/.dockerignore`. |
