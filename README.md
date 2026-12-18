# CLAI — Sistema de Gestão de Atendimento e Estudos de Caso (IFPB-CZ)

Sistema web desenvolvido para a **Coordenação Local de Acessibilidade e Inclusão (CLAI)** do **IFPB — Campus Cajazeiras**, voltado ao registro e acompanhamento de estudantes, abertura e evolução de estudos de caso psicopedagógicos, gestão de laudos/documentos comprobatórios e controle de situação (arquivamento, desarquivamento e trancamento).

---

## Sumário

1. [Stack Tecnológica](#1-stack-tecnológica)
2. [Arquitetura e Estrutura do Monorepo](#2-arquitetura-e-estrutura-do-monorepo)
3. [Pré-requisitos](#3-pré-requisitos)
4. [Como Rodar com Docker Compose (Recomendado)](#4-como-rodar-com-docker-compose-recomendado)
5. [Como Rodar Localmente (Sem Docker no App)](#5-como-rodar-localmente-sem-docker-no-app)
6. [Variáveis de Ambiente](#6-variáveis-de-ambiente)
7. [Testes, Linter e Build](#7-testes-linter-e-build)
8. [Principais Endpoints da API (`/api`)](#8-principais-endpoints-da-api-api)

---

## 1. Stack Tecnológica

### Backend (`apps/backend`)
- **Java 21** + **Spring Boot 4.0.4**
- **Spring Web MVC** — API REST JSON sob o prefixo `/api`
- **Spring Data JPA / Hibernate** — Persistência relacional com validação estrita do schema (`spring.jpa.hibernate.ddl-auto=validate` e `open-in-view=false`)
- **Spring Validation (Jakarta Bean Validation)** — Validação declarativa e de regras de negócio
- **Spring Security + OAuth2 Resource Server (JWT)** — Autenticação stateless via token Bearer (HMAC-SHA256) integrada à verificação de sessão ativa no banco (`funcionario_sessao`)
- **RFC 9457 (`ProblemDetail`)** — Respostas de erro padronizadas (`application/problem+json`) com `title`, `status`, `detail`, `instance` e extensão `campos` para erros por campo
- **PostgreSQL 17** (ambiente de desenvolvimento e testes) / **Supabase PostgreSQL** (ambiente de produção)
- **JUnit 5 + Spring MockMvc** — Testes unitários e de integração em schema isolado

### Frontend (`apps/frontend`)
- **React 19** — Single Page Application (SPA)
- **TypeScript 6** — Tipagem estrita em código-fonte e testes
- **Vite 8** — Dev server com proxy `/api` e empacotamento otimizado de produção
- **Tailwind CSS 4** — Estilização utilitária responsiva e acessível
- **React Router 7** — Roteamento SPA autenticado (`RequireAuth`)
- **TanStack React Query 5** — Gerenciamento de cache e estado assíncrono
- **Lucide React** — Ícones da interface
- **Oxlint** — Linter de alta performance
- **Vitest 5 + React Testing Library + `jsdom`** — Suíte de testes unitários e de integração de componentes em TypeScript

### Gateway e Infraestrutura (`gateway/` e `docker-compose-*.yml`)
- **Nginx 1.27 Alpine** — Servidor de arquivos estáticos do bundle React (`/srv`) com fallback SPA (`try_files $uri $uri/ /index.html`) e proxy reverso de `/api/` para o backend (`http://backend:8080`)
- **Docker & Docker Compose** — Builds multi-stage independentes para `apps/backend` e `apps/frontend` (`base`, `dev`, `test`, `build`, `prod`)

---

## 2. Arquitetura e Estrutura do Monorepo

```text
projinter-clai/
├── apps/
│   ├── backend/                     # API REST Spring Boot 4 (Java 21)
│   │   ├── Dockerfile               # Multi-stage (base, dev, test, build, prod)
│   │   ├── pom.xml
│   │   └── src/
│   │       ├── main/java/br/edu/ifpb/clai/backend/
│   │       │   ├── config/          # Segurança JWT, CORS e infraestrutura Spring
│   │       │   ├── controller/      # Endpoints HTTP e validação de entrada
│   │       │   ├── dto/             # Contratos de entrada e saída (Records)
│   │       │   ├── entity/          # Entidades JPA mapeadas para o PostgreSQL
│   │       │   ├── exception/       # Exceções de domínio e ApiExceptionHandler (ProblemDetail)
│   │       │   ├── model/           # Objetos de domínio auxiliares (CampoEstudoCaso, ArquivoMedico)
│   │       │   ├── repository/      # Repositórios Spring Data JPA e customizações JPA
│   │       │   └── service/         # Regras de negócio e limites transacionais
│   │       ├── main/resources/
│   │       │   ├── application.properties
│   │       │   ├── application-dev.properties
│   │       │   ├── application-prod.properties
│   │       │   └── schema.sql       # Schema PostgreSQL oficial
│   │       └── test/                # Testes unitários e de integração (MockMvc + PostgreSQL)
│   └── frontend/                    # SPA React 19 + TypeScript + Vite + Tailwind CSS
│       ├── Dockerfile               # Multi-stage (base, dev, test, build, prod -> /srv)
│       ├── package.json
│       ├── vite.config.ts
│       ├── src/
│       │   ├── app/                 # Roteador SPA (router.tsx) e layout (Sidebar, AppLayout)
│       │   ├── features/
│       │   │   ├── auth/            # Login, sessão JWT e guarda de rotas (RequireAuth)
│       │   │   ├── dashboard/       # Visão geral e atalhos rápidos
│       │   │   ├── estudantes/      # Listagem, cadastro, detalhes/histórico e edição
│       │   │   └── estudos-caso/    # Abertura, edição (9 seções / 60 campos), documentos e situação
│       │   └── shared/              # Cliente HTTP compatível com ProblemDetail e componentes base
│       └── tests/                   # Suíte Vitest + React Testing Library (.test.tsx)
├── gateway/
│   └── nginx.conf                   # Configuração do gateway Nginx (SPA + proxy /api/)
├── docs/                            # Documentação técnica, variáveis de ambiente e registro de pacotes
├── .env.example
├── .env.dev.example                 # Modelo de variáveis para desenvolvimento (docker-compose-dev.yml)
├── .env.prod.example                # Modelo de variáveis para produção (docker-compose-prod.yml)
├── docker-compose-dev.yml           # Ambiente completo de desenvolvimento (Postgres + Backend + Frontend + Nginx)
└── docker-compose-prod.yml          # Ambiente de produção (Frontend build + Backend + Nginx -> Supabase)
```

---

## 3. Pré-requisitos

- **Para rodar via Docker (recomendado):**
  - Docker Engine 24+ e Docker Compose v2+
- **Para rodar localmente fora do Docker:**
  - Java **JDK 21** (ex.: Eclipse Temurin 21)
  - **Node.js 22+** e `npm`
  - **PostgreSQL 17+**

---

## 4. Como Rodar com Docker Compose (Recomendado)

### 4.1. Ambiente de Desenvolvimento (`docker-compose-dev.yml`)

O ambiente de desenvolvimento sobe 4 serviços integrados:
- `postgres`: PostgreSQL 17 local (`127.0.0.1:5432`), inicializado automaticamente com `apps/backend/src/main/resources/schema.sql`.
- `backend`: Spring Boot com profile `dev` (`127.0.0.1:8080`).
- `frontend`: Vite em modo `build --watch` escrevendo no volume compartilhado `frontend-static`.
- `nginx`: Gateway HTTP na porta `80` servindo o SPA e encaminhando `/api/` ao backend.

**Passos:**

```bash
# 1. Crie o arquivo .env.dev a partir do modelo
cp .env.dev.example .env.dev

# 2. Suba os containers em background (construindo as imagens se necessário)
docker compose --env-file .env.dev -f docker-compose-dev.yml up -d --build

# 3. Acompanhe o status e os logs
docker compose --env-file .env.dev -f docker-compose-dev.yml ps
docker compose --env-file .env.dev -f docker-compose-dev.yml logs -f
```

- **Aplicação (via Gateway Nginx):** `http://localhost` (porta `80`, ou `HTTP_PORT` definida no `.env.dev`)
- **API Backend direta (opcional em dev):** `http://127.0.0.1:8080/api`
- **Parar o ambiente:**
  ```bash
  docker compose --env-file .env.dev -f docker-compose-dev.yml down
  ```

---

### 4.2. Ambiente de Produção (`docker-compose-prod.yml`)

Em produção, o banco utilizado é externo (Supabase / PostgreSQL gerenciado com SSL), o container `frontend` compila os ativos estáticos de produção para o volume `frontend-static` (`/srv`) e encerra, e apenas o `nginx` expõe porta para o host (`HTTP_PORT`, padrão `80`), comunicando-se com o `backend` pela rede interna do Docker.

```bash
# 1. Crie o arquivo .env.prod e preencha as credenciais reais (NUNCA versione .env.prod)
cp .env.prod.example .env.prod

# 2. Gere uma chave JWT_SECRET segura (mínimo 32 bytes em Base64)
openssl rand -base64 32

# 3. Suba a stack de produção
docker compose --env-file .env.prod -f docker-compose-prod.yml up -d --build
```

---

## 5. Como Rodar Localmente (Sem Docker no App)

Caso deseje executar o backend e o frontend diretamente na máquina host (por exemplo, durante o desenvolvimento na IDE):

### 5.1. Preparar o Banco de Dados PostgreSQL
Certifique-se de ter um PostgreSQL local ativo na porta `5432` com o banco `clai_dev` (usuário `clai_dev` / senha `clai_dev`, ou defina `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` e `SPRING_DATASOURCE_PASSWORD`) e aplique o schema inicial:

```bash
psql -h localhost -U clai_dev -d clai_dev -f apps/backend/src/main/resources/schema.sql
```

### 5.2. Executar o Backend (porta `8080`)

```bash
cd apps/backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

### 5.3. Executar o Frontend em Modo Dev (porta `4040`)

Em outro terminal:

```bash
cd apps/frontend
cp .env.example .env
npm ci
npm run dev
```

Acesse `http://localhost:4040`. O servidor de desenvolvimento do Vite encaminha automaticamente todas as chamadas de `/api` para `http://localhost:8080`.

---

## 6. Variáveis de Ambiente

Os arquivos `*.example` na raiz e em `apps/frontend/` documentam todas as variáveis aceitas. Consulte também [docs/variaveis-ambiente.md](docs/variaveis-ambiente.md).

| Variável | Onde é usada | Padrão em `dev` | Descrição |
| :--- | :--- | :--- | :--- |
| `POSTGRES_DB` | Postgres / Backend (`dev`) | `clai_dev` | Nome do banco PostgreSQL local |
| `POSTGRES_USER` | Postgres / Backend (`dev`) | `clai_dev` | Usuário do banco PostgreSQL local |
| `POSTGRES_PASSWORD` | Postgres / Backend (`dev`) | `clai_dev` | Senha do banco PostgreSQL local |
| `DB_PORT` | Compose (`dev`) / Backend | `5432` | Porta do PostgreSQL no host |
| `SPRING_DATASOURCE_URL` | Backend (`dev`/`prod`) | `jdbc:postgresql://localhost:5432/clai_dev` | URL JDBC completa (obrigatória em `prod`) |
| `SPRING_DATASOURCE_USERNAME` | Backend (`dev`/`prod`) | `clai_dev` | Usuário JDBC (obrigatório em `prod`) |
| `SPRING_DATASOURCE_PASSWORD` | Backend (`dev`/`prod`) | `clai_dev` | Senha JDBC (obrigatória em `prod`) |
| `DB_POOL_MAX_SIZE` | Backend | `5` | Tamanho máximo do pool HikariCP |
| `JWT_SECRET` | Backend (`dev`/`prod`) | Chave de teste (256 bits) | Segredo HMAC-SHA256 em Base64 (mín. 32 bytes; obrigatório em `prod`) |
| `JWT_TTL_SECONDS` | Backend | `1800` | Tempo de expiração do token JWT em segundos (30 min) |
| `LOG_LEVEL` | Backend | `INFO` (`WARN` em `prod`) | Nível de log raiz do Spring Boot |
| `VITE_API_URL` | Frontend | `/api` | Prefixo base das requisições HTTP do frontend |
| `VITE_API_PROXY_TARGET` | Frontend (Vite dev) | `http://localhost:8080` | Destino do proxy `/api` no `npm run dev` |
| `HTTP_PORT` | Gateway Nginx | `80` | Porta HTTP exposta pelo Nginx |

---

## 7. Testes, Linter e Build

### 7.1. Backend (`apps/backend`)

Os testes de integração do backend utilizam um banco PostgreSQL dedicado chamado **`clai_test`** (para nunca interferir nos dados de desenvolvimento) e criam um schema temporário isolado a cada execução, removido automaticamente ao final.

1. Garanta que o banco `clai_test` exista no PostgreSQL local (ex.: `CREATE DATABASE clai_test;`).
2. Configure as variáveis de teste e execute o Maven:

```bash
cd apps/backend

export CLAI_TEST_DB_URL=jdbc:postgresql://localhost:5432/clai_test
export CLAI_TEST_DB_USERNAME=clai_dev
export CLAI_TEST_DB_PASSWORD=clai_dev

# Executar toda a suíte de testes (unitários + integração)
./mvnw test

# Gerar o pacote JAR da aplicação
./mvnw package
```

### 7.2. Frontend (`apps/frontend`)

```bash
cd apps/frontend

# Verificar regras de lint (Oxlint)
npm run lint

# Executar a suíte de testes em TypeScript (Vitest + React Testing Library)
npm test

# Validar tipagem TypeScript (src + tests) e gerar o bundle SPA em dist/
npm run build
```

---

## 8. Principais Endpoints da API (`/api`)

Todas as rotas (exceto `POST /api/auth/login`) exigem cabeçalho `Authorization: Bearer <token>`. Em caso de erro, a API responde no formato **RFC 9457 (`ProblemDetail`, `application/problem+json`)**:

```json
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Mensagem descritiva do erro.",
  "instance": "/api/recurso",
  "campos": {
    "nomeDoCampo": "Mensagem específica do campo."
  }
}
```

### Autenticação
- `POST /api/auth/login` — Autentica funcionário (`matricula`, `senha`) e retorna o token JWT Bearer.
- `GET /api/auth/me` — Retorna a identidade da sessão autenticada (`id`, `matricula`, `role`, `papeisSetoriais`).
- `POST /api/auth/logout` — Revoga a sessão atual no banco (`204 No Content`).

### Cursos e Estudantes
- `GET /api/cursos` — Lista os cursos cadastrados.
- `GET /api/estudantes` — Lista estudantes com filtros e paginação opcionais.
- `POST /api/estudantes` — Registra um novo estudante (`201 Created`).
- `GET /api/estudantes/{matricula}` — Retorna os dados completos do estudante e seu histórico de estudos de caso.
- `PUT /api/estudantes/{matricula}` — Atualiza os dados cadastrais do estudante preservando matrícula e histórico.

#### Consulta de estudantes

Exemplo de consulta da primeira página com filtros combinados

`GET /api/estudantes?busca=ana&turma=A&idCurso=2&pagina=0&tamanho=10`

| Parâmetro | Comportamento |
| --- | --- |
| `busca` | Busca parcial por nome ou matrícula, sem diferenciar maiúsculas e minúsculas. |
| `turma` | Correspondência exata, sem diferenciar maiúsculas e minúsculas. |
| `idCurso` | Identificador positivo de um curso retornado por `GET /api/cursos`. |
| `pagina` | Índice da página, começando em 0. |
| `tamanho` | Quantidade de itens por página, de 1 a 100. O padrão é 20. |

Sem `pagina` e `tamanho`, a API mantém a resposta em lista. Ao informar pelo menos um deles,
a resposta contém `itens`, `pagina`, `tamanho`, `totalRegistros` e `totalPaginas`.
Os totais consideram todos os filtros. A ordenação é por nome e depois por matrícula.
Páginas além da última retornam `itens` vazio. Valores numéricos fora dos limites retornam HTTP 400.

### Estudos de Caso, Situação e Documentos
- `GET /api/estudos-caso?matricula=...` — Lista estudos de caso (todos ou filtrados pela matrícula do estudante).
- `GET /api/estudos-caso/profissionais` — Lista os profissionais responsáveis disponíveis.
- `POST /api/estudos-caso` — Abre um novo estudo de caso (`201 Created`).
- `GET /api/estudos-caso/{id}` — Carrega todos os 57 campos textuais, 3 vínculos de profissionais e estado de edição/bloqueio do estudo.
- `PUT /api/estudos-caso/{id}` — Atualiza parcialmente (`campos` e `profissionais`) um estudo de caso em andamento.
- `GET /api/estudos-caso/{id}/situacao` — Consulta o estado detalhado de arquivamento, trancamento e fechamento.
- `PATCH /api/estudos-caso/{id}/arquivar` — Arquiva o estudo mediante motivo obrigatório.
- `PATCH /api/estudos-caso/{id}/desarquivar` — Remove o arquivamento atual do estudo.
- `PATCH /api/estudos-caso/{id}/trancar` — Tranca o estudo mediante justificativa obrigatória.
- `GET /api/estudos-caso/{id}/documentos` — Lista os metadados dos documentos/laudos vinculados ao estudo.
- `POST /api/estudos-caso/{id}/documentos` — Anexa de 1 a 10 arquivos (`multipart/form-data`, campo `arquivos`, até 10 MB por arquivo, formatos PDF, JPG, PNG, DOC, DOCX).
- `GET /api/estudos-caso/{id}/documentos/{idDocumento}/visualizar` — Retorna o binário do documento para visualização inline.
- `GET /api/estudos-caso/{id}/documentos/{idDocumento}/download` — Retorna o binário do documento para download.
- `DELETE /api/estudos-caso/{id}/documentos/{idDocumento}` — Remove um documento vinculado (`204 No Content`).
