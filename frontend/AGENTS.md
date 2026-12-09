# AGENTS.md (frontend)

Estas instruções complementam o `AGENTS.md` da raiz do repositório (quando existir) e valem para a pasta do frontend.

## Estado atual

- SPA React 19, TypeScript, Vite, Tailwind CSS v4, React Router e TanStack Query. Porta de desenvolvimento: **4040**.
- Telas disponíveis: login, painel, estudantes (lista, detalhe com campos editáveis, cadastro), estudos de caso (lista, abertura e detalhe com campos editáveis, situação e documentos) e 404. Planos de ação ainda não têm tela.
- Hoje a camada de dados em `utils/` usa dados fictícios de `mocks/` com latência simulada. Quando o backend for ligado, troque o corpo das funções de `utils/`, sem mudar as assinaturas.
- O ponto de entrada é `index.html` → `src/main.tsx` → `src/app/app.tsx`.
- O alias `@/` aponta para `src/` (`tsconfig.app.json` e `vite.config.ts`). Prefira `@/...` a caminhos relativos longos.
- O build é feito pelo `Dockerfile` do frontend (gera `dist`) e o Nginx serve o resultado.

## Estrutura de `src/`

| Pasta | O que vai nela |
| --- | --- |
| `app/` | Inicialização: `app.tsx`, `providers.tsx` (TanStack Query) e `router.tsx`, que exporta a tabela `rotas` (usada pelos testes com `createMemoryRouter`) e o `router` do navegador. |
| `pages/` | Uma tela por arquivo, nomeada pela tela (`EstudantesLista.tsx`, `Login.tsx`). Cada página é referenciada em `router.tsx`. |
| `components/` | Componentes reutilizáveis. `ui/` guarda primitivos (botão, campo); `layout/` guarda o layout autenticado (menu lateral, `nav-items.ts`); `estudo-caso/` guarda as seções do estudo (situação, documentos, campo do formulário de abertura). Também ficam aqui `RequireAuth.tsx`, `campo-editavel.tsx` (texto, texto longo ou seleção) e o tratamento de erro de rota. |
| `types/` | Tipos e interfaces de domínio (`auth.ts`, `estudantes.ts`, `estudos.ts`). Sem lógica. |
| `utils/` | Serviços e acesso à API: `api-client.ts` (`ApiError`, `acessoNegado`, `requisitarApi`, token em `sessionStorage`), `auth.ts` (sessão), um arquivo por domínio (`estudantes.ts`, `estudos-caso.ts`), a configuração de campos do estudo de caso (`campos-estudo-caso.ts`: seções, obrigatoriedade, limites, regras de "Sim"), `simulacao.ts` (latência dos mocks), hooks de consulta (`dashboard-api.ts`) e helpers (`cn.ts`, `format-date.ts`). |
| `styles/` | Constantes de classes Tailwind compartilhadas (`clai.ts`). |
| `mocks/` | Dados fictícios e a versão simulada de `auth.ts`. |

Testes ficam em `tests/` (Vitest + jsdom). `tests/setup.ts` e `tests/test-utils.tsx` são utilitários compartilhados (`renderizarComRotas`, `identidadeTeste`). Cobertura atual: serviço de estudantes, serviço de estudos de caso, `CampoEditavel`, roteamento (rotas públicas e protegidas, 404), `RequireAuth`, página de login, login simulado e menu lateral. Para simular sessão, faça `vi.mock('@/utils/auth', ...)` trocando `consultarSessao` e `entrar` (veja `tests/roteamento.test.tsx`).

## Regras

- **Uma tela por arquivo** em `pages/`. Sem páginas aninhadas dentro de outras páginas; extraia um componente.
- **Tipos em `types/`.** Não declare tipos de domínio dentro de páginas ou de `utils/`.
- **Chamadas e regras de dados em `utils/`.** Páginas e componentes não usam `fetch` nem `sessionStorage` diretamente: chamam funções de `utils/`. Reaproveite `ApiError`, `acessoNegado` e `requisitarApi` de `utils/api-client.ts`; não duplique.
- **Não crie `features/` nem `shared/`.** A estrutura é a da tabela acima.
- **Dados fictícios só em `mocks/`.** Nenhum dado de exemplo em páginas, componentes ou `utils/` (os serviços importam de `mocks/`).
- **Login simulado** só existe em desenvolvimento: `vite.config.ts` troca `@/utils/auth` por `src/mocks/auth.ts` apenas com `mode === 'development'` e `VITE_MOCK=true`. Produção não pode conter o usuário de teste. Não importe `@/mocks/auth` diretamente em código de aplicação.
- **`VITE_MOCK` só em `.env.development.local`** (ignorado pelo Git). Use `.env.development.local.example` como modelo. Nunca coloque `VITE_MOCK` em `.env`, `.env.example` ou no `Dockerfile`.
- Trate estados de carregamento, vazio e erro em toda tela que consome dados.
- Reutilize componentes e utilitários existentes antes de criar outros.
- **Formulários longos vêm de configuração**: liste os campos em um array (como `SECOES` em `utils/campos-estudo-caso.ts`) e renderize por tipo; não repita o mesmo bloco de JSX por campo. Validação de regra de negócio fica no serviço, e o componente só mostra a mensagem de erro.
- Não coloque URLs, chaves ou valores de `.env` no código. `VITE_API_URL` é a URL base da API (`/api`, que em dev passa pelo proxy do Vite) e `VITE_API_PROXY_TARGET` define para onde o Vite encaminha `/api` em desenvolvimento (`http://localhost:8080` por padrão).
- Nunca exiba dados de laudos ou de estudantes em `console.log`.
- Rota protegida sem sessão redireciona para `/login`. URL desconhecida cai no `*` de dentro de `RequireAuth`: sem sessão vai para `/login`; com sessão mostra a página 404 (`pages/NaoEncontrada.tsx`).
- **Não deixe link para tela que não existe.** Menu (`components/layout/nav-items.ts`), painel e atalhos só apontam para rotas de `app/router.tsx`. Planos de ação estão ocultos até as telas existirem; ao criá-las, devolva os links ao menu e atualize `tests/roteamento.test.tsx`, que hoje falha se aparecer link para `/planos-acao`.

## Tamanho de arquivos (regra proposta)

| Unidade | Limite |
| --- | --- |
| Página (`pages/`) | até ~250 linhas |
| Componente (`components/`) | até ~150 linhas |
| Função | até ~50 linhas |

Arquivos ou funções acima do limite devem ser divididos: extraia componentes, mova listas de campos para configuração (array de objetos) e unifique tratamento de erro repetido. É uma regra proposta; se um caso justificar exceção, registre o motivo no PR.

## Comandos (na pasta do frontend)

```bash
npm ci
npm run dev      # porta 4040, com /api encaminhado para o backend na 8080
npm run lint
npm test
npm run build    # roda tsc -b e vite build
```

## Validação

Antes de concluir uma tarefa de frontend, rode `npm run lint`, `npm test` e `npm run build`. Se algo falhar ou não puder ser executado, registre isso no resumo.

Para conferir que o usuário de teste não vai para produção, depois do build: `grep -rl "admin.teste" dist` deve retornar vazio.
