# AGENTS.md

Este arquivo orienta agentes que trabalham neste repositório. As instruções valem para todo o projeto, salvo quando um `AGENTS.md` mais específico existir em um subdiretório, como `apps/frontend/AGENTS.md`.

## Visão geral

O projeto CLAI é um monorepo com:

- `apps/backend`: API Spring Boot 4 em Java 21, Maven e PostgreSQL/Supabase.
- `apps/frontend`: SPA React 19, TypeScript, Vite e Tailwind CSS, em `apps/frontend/src`.
- `gateway`: configuração Nginx, que serve o frontend e encaminha `/api` ao backend.
- `docs`: decisões e documentação.

O frontend é construído pelo próprio Dockerfile (`apps/frontend/Dockerfile`) e servido pelo Nginx. O Maven não empacota mais o frontend.

Antes de alterar a arquitetura ou os contratos existentes, leia `README.md` e a documentação em `docs/`.

## Princípios de trabalho

- Preserve alterações preexistentes no worktree e limite a mudança ao escopo solicitado.
- Não adicione funcionalidades simuladas, dados fictícios ou autenticação apenas visual. A interface deve refletir somente capacidades reais do backend.
- Não exponha, copie nem versione credenciais. Use apenas os arquivos `*.example` como referência.
- Não versione laudos, planos de ação nem dados reais de estudantes, nem em exemplos, seeds, fixtures ou testes. Use dados fictícios.
- Remover ou anexar laudo exige autorização explícita do usuário. Nunca exiba o conteúdo de laudos em logs, respostas ou mensagens de erro.
- Não execute migrações, SQL destrutivo ou operações contra o banco compartilhado sem autorização explícita.
- Mantenha compatibilidade com o schema PostgreSQL existente; não crie tabelas ou colunas implicitamente. As migrações Flyway ficam em `apps/backend/src/main/resources/db/migration`.
- Prefira mudanças pequenas e coerentes com a arquitetura atual a abstrações sem caso de uso concreto.
- Atualize a documentação quando uma decisão arquitetural ou instrução de execução mudar.

## Backend

O código Java está em `apps/backend/src/main/java/br/edu/ifpb/clai/backend` e segue arquitetura em camadas:

- `controller`: rotas HTTP, validação de entrada e respostas.
- `service`: regras de negócio e limites transacionais.
- `repository`: persistência JPA e consultas JDBC parametrizadas.
- `entity`: modelo persistido, sem dependência de DTO ou HTTP.
- `dto`: contratos de entrada e saída.
- `exception`: exceções de negócio e tradução para HTTP.

Respeite o fluxo controller → service → repository. Controllers não devem acessar repositórios diretamente, e serviços não devem decidir códigos HTTP. Use consultas parametrizadas; nunca concatene dados recebidos em SQL.

Comandos principais, executados em `apps/backend`:

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
./mvnw test
./mvnw package
```

O backend local usa Java 21 e, por padrão, a porta `8080`. Testes de integração dependem de um PostgreSQL de teste configurado explicitamente, com o banco `clai_test` (veja o `README.md`); não reutilize automaticamente a conexão da aplicação.

## Frontend

O frontend está em `apps/frontend/src`, organizado em `app`, `features` e `shared`. Preserve essa organização e reutilize componentes e utilitários compartilhados antes de duplicar implementação. Mais detalhes em `apps/frontend/AGENTS.md`.

Há duas formas de executar:

- Local: `npm run dev` em `apps/frontend` (porta `4040`, com `/api` encaminhado ao backend na `8080`).
- Docker Compose de desenvolvimento: o Vite roda `build --watch` e o acesso passa pelo Nginx (porta `80` por padrão). Veja `docker-compose-dev.yml`.

Use `apps/frontend/.env.example` como modelo; não versione `apps/frontend/.env`.

Antes de alterar o Dockerfile, o processo de build ou o gateway, confirme o fluxo em `README.md`, `docker-compose-*.yml` e `gateway/nginx.conf`.

## Git e colaboração

- Parta sempre de `origin/development` atualizado e não faça commit direto nele.
- Nomeie branches como `<tipo>/task-<numero-da-issue>-<descricao-curta>`. O detalhamento está na skill `git-fluxo`.
- Não altere finais de linha de arquivos existentes (confira com `git ls-files --eol`); converter o formato gera diffs que afetam todo o grupo. Combine a mudança com o grupo antes.
- Revise `git status` e `git diff` antes de cada commit, e confira que nenhum arquivo sensível entrou no stage.

## Skills do grupo

As skills ficam em `.agents/skills/`, cada uma em uma pasta com um `SKILL.md`. Antes de tarefas de Git, segurança ou dados sensíveis, leia a skill correspondente (`git-fluxo` ou `seguranca`) e siga suas instruções.

## Validação

Execute as verificações proporcionais à alteração:

- backend: `./mvnw test` e, para mudanças de empacotamento, `./mvnw package`;
- frontend: `npm run lint`, `npm test` e `npm run build`;
- alterações que cruzam frontend e backend: valide também os contratos HTTP e os estados de erro e vazio;
- mudanças de rotas ou do gateway: lembre que o Nginx faz fallback para o `index.html` da SPA, então um HTTP 200 em um caminho antigo não prova que a página existe.

Se uma verificação não puder ser executada por falta de credenciais, banco ou dependências, registre isso claramente no resumo final. Não afirme que testes passaram sem tê-los executado.

## Critérios para concluir uma tarefa

- A mudança solicitada está implementada sem alterar comportamento fora do escopo.
- Não foram incluídos segredos, dados reais de estudantes, laudos, artefatos de build ou arquivos locais de ambiente.
- As verificações relevantes foram executadas, ou a limitação foi documentada.
- Contratos de API e rotas existentes foram preservados quando não faziam parte da mudança.
- A documentação foi atualizada quando necessário.
