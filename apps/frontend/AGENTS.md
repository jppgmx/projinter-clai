# AGENTS.md (frontend)

Estas instruções complementam o `AGENTS.md` da raiz e valem para `apps/frontend`.

## Estado atual

- SPA React 19, TypeScript, Vite e Tailwind CSS. Todas as telas (login, painel, estudantes, estudos, documentos e situação) já estão em React.
- Organização em `src/`: `app` (inicialização, rotas, provedores e layout), `features` (fluxos por funcionalidade, como `dashboard`, `auth`) e `shared` (cliente HTTP, tratamento de erros, componentes, tipos e utilitários).
- O ponto de entrada é `index.html`, que carrega `src/main.tsx`, que por sua vez usa `src/app/app.tsx`.
- As rotas ficam em `src/app/router.tsx`: `/login` é pública e as demais são protegidas. Há redirecionamentos de URLs antigas (como `/alunos` e `/planos-estudos/estudos`); preserve-os ao alterar rotas.
- O alias `@/` aponta para `src/` (`tsconfig.app.json` e `vite.config.ts`). Prefira `@/...` a caminhos relativos longos.
- O login de funcionários usa o JWT Bearer da API, com transporte em `src/shared/api/auth-http.ts` (token em `sessionStorage`), e confirma a sessão via `GET /api/auth/me`. Não introduza autenticação simulada.
- O build é feito pelo `Dockerfile` do frontend (gera `dist`) e o Nginx serve o resultado. O backend não empacota o frontend.
- Testes em `tests/`, executados pelo Vitest com `jsdom`.

## Regras

- Consuma só endpoints reais do backend, pelo cliente HTTP de `shared`.
- Trate estados de carregamento, vazio e erro em toda tela que consome a API.
- Reutilize componentes e utilitários de `shared` antes de criar outros.
- Não coloque URLs, chaves ou valores de `.env` no código. Use `.env.example` como modelo e não versione `.env`. `VITE_API_URL` é a URL base da API (`/api`, que em dev passa pelo proxy do Vite) e `VITE_API_PROXY_TARGET` define para onde o Vite encaminha `/api` em desenvolvimento (`http://localhost:8080` por padrão).
- Nunca exiba dados de laudos ou de estudantes em `console.log`.

## Comandos (em `apps/frontend`)

```bash
npm ci
npm run dev      # porta 4040, com /api encaminhado para o backend na 8080
npm run lint
npm test
npm run build
```

## Validação

Antes de concluir uma tarefa de frontend, rode `npm run lint`, `npm test` e `npm run build`. Se algo falhar ou não puder ser executado, registre isso no resumo.
