# T57 (#92) — Mapa de páginas do CLAI

**Resumo.** A SPA tem **11 páginas existentes**. Entre as candidatas, **4 só precisam de trabalho de frontend**, **4 dependem de backend** e **2 estão sem base de produto**. A contagem de páginas existentes considera componentes distintos, inclui o 404 autenticado e conta sessão expirada como estado do login. As variantes de rota e os redirecionamentos não aumentam a contagem.

## 1. Escopo e revisão de referência

Levantamento de **02/12/2026**, no commit **`a396365`**, correspondente às referências locais da branch `docs/task-92-mapa-de-paginas`. A T54 está presente no menu lateral organizado por categorias. A T56, barra superior, está na branch `feature/task-90-barra-superior`, cuja referência local estava em `3b73aee`. A barra superior é um elemento de layout e fica fora da contagem.

Evidência da T54. [apps/frontend/src/app/layout/nav-items.ts:31](../apps/frontend/src/app/layout/nav-items.ts#L31)

## 2. Inventário da SPA

A coluna Menu indica link direto no menu lateral. A proteção é por sessão confirmada em `/api/auth/me`. O roteador não aplica restrições por papel. Os testes de componentes compartilhados não confirmam, por si só, a integração de cada variante de rota.

| Rota | Componente ou destino | Menu | Protegida | Cobertura localizada |
|---|---|---|---|---|
| `/login` | `LoginPage` | Não | Não | Validação, erros e login |
| `/` | `DashboardPage` | Início | Sim | Sem teste dedicado localizado |
| `/estudantes` | `EstudantesListPage` | Consultar estudantes | Sim | Lista e filtro |
| `/estudantes/novo` | `EstudanteCreatePage` | Registrar estudante | Sim | Cadastro e erros de campo |
| `/estudantes/:matricula` | `EstudanteDetailsPage` | Não | Sim | Detalhe, histórico e 404 da API |
| `/estudantes/:matricula/editar` | `EstudanteEditPage` | Não | Sim | Edição, conflito e recarga |
| `/estudos-caso` | `EstudosCasoEditPage` | Consultar estudos | Sim | Componente testado na edição. Cobertura dedicada da listagem **NÃO VERIFICADA** |
| `/estudos-caso/novo` | `EstudoCasoCreatePage` | Abrir estudo de caso | Sim | Abertura e validação |
| `/estudos-caso/:id` | `EstudosCasoEditPage` | Não | Sim | Atualização e tratamento de erro |
| `/estudos-caso/documentos` | `EstudoCasoDocumentosPage` | Laudos e documentos | Sim | Componente testado |
| `/estudos-caso/:id/documentos` | `EstudoCasoDocumentosPage` | Não | Sim | Listagem vinculada, validação e remoção |
| `/estudos-caso/situacao` | `EstudoCasoSituacaoPage` | Arquivamento e trancamento | Sim | Componente testado |
| `/estudos-caso/:id/situacao` | `EstudoCasoSituacaoPage` | Não | Sim | Arquivamento, desarquivamento e trancamento |
| `/alunos` | `Navigate` para `/estudantes` | Não | Sim | Sem teste dedicado localizado |
| `/planos-estudos/estudos` | `Navigate` para `/estudos-caso` | Não | Sim | Sem teste dedicado localizado |
| `*` | `PlaceholderPage`, “Página não encontrada” | Não | Sim | Sem teste dedicado localizado |

Evidências. [Roteador](../apps/frontend/src/app/router.tsx#L16) · [Menu](../apps/frontend/src/app/layout/nav-items.ts#L31) · [RequireAuth](../apps/frontend/src/features/auth/require-auth.tsx#L23) · [Testes de autenticação](../apps/frontend/tests/auth.test.tsx#L279) · [Testes de estudantes](../apps/frontend/tests/estudantes.test.tsx#L112) · [Testes de estudos](../apps/frontend/tests/estudos-caso.test.tsx#L185)

## 3. Inventário da API

Os caminhos têm prefixo `/api`. **Apenas `POST /auth/login` é público.** As demais operações exigem JWT válido e sessão ativa. Não foi localizada exigência de `USER`, `ADMIN` ou papel setorial específico para as operações listadas. O claim `role` gera a autoridade `ROLE_*` e `papeisSetoriais` integra o JWT e a identidade retornada por `/auth/me`. [Cadeia de segurança](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/config/JwtSecurityConfig.java#L49) · [Claims](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/service/LoginFuncionarioService.java#L61)

| Controlador | Método e caminho | Contrato principal | Consumo na SPA |
|---|---|---|---|
| `LoginFuncionarioController` | `POST /auth/login` | `Login` → `Token` | Login |
| `LoginFuncionarioController` | `GET /auth/me` | `IdentidadeAutenticada` | Login e verificação da sessão |
| `LoginFuncionarioController` | `POST /auth/logout` | `204` | Botão de sair |
| `EstudanteController` | `GET /cursos` | Lista de `CursoEstudante` | Formulários de estudante |
| `EstudanteController` | `POST /estudantes` | `RegistroEstudante` → entidade `Estudante` | Cadastro. O cliente tipa a resposta como `ResumoEstudante` |
| `ConsultaEstudanteController` | `GET /estudantes` | `busca` opcional → lista de `ResumoEstudante` | Consulta e painel |
| `ConsultaEstudanteController` | `GET /estudantes/{matricula}` | `DetalhesEstudante`, com histórico | Detalhe e edição |
| `EdicaoEstudanteController` | `PUT /estudantes/{matricula}` | `RegistroEstudante` → `DetalhesEstudante` | Edição |
| `AberturaEstudoCasoController` | `GET /estudos-caso/profissionais` | Lista de `ProfissionalResponsavel` | Abertura e edição de estudos |
| `AberturaEstudoCasoController` | `POST /estudos-caso` | `AberturaEstudoCaso` → `EstudoCasoAberto` | Abertura |
| `AtualizacaoEstudoCasoController` | `GET /estudos-caso` | `matricula` opcional → lista de `ResumoEstudoCaso` | Painel e fluxos de estudos |
| `AtualizacaoEstudoCasoController` | `GET /estudos-caso/{id}` | `EstudoCasoEdicao` | Detalhe e edição |
| `AtualizacaoEstudoCasoController` | `PUT /estudos-caso/{id}` | `AtualizacaoEstudoCaso` → `EstudoCasoEdicao` | Edição |
| `SituacaoEstudoCasoController` | `GET /estudos-caso/{id}/situacao` | `SituacaoEstudoCaso` | Situação |
| `SituacaoEstudoCasoController` | `PATCH /estudos-caso/{id}/arquivar` | `ArquivamentoEstudoCaso` → `SituacaoEstudoCaso` | Situação |
| `SituacaoEstudoCasoController` | `PATCH /estudos-caso/{id}/desarquivar` | Sem corpo → `SituacaoEstudoCaso` | Situação |
| `SituacaoEstudoCasoController` | `PATCH /estudos-caso/{id}/trancar` | `TrancamentoEstudoCaso` → `SituacaoEstudoCaso` | Situação |
| `DocumentoMedicoController` | `GET /estudos-caso/{id}/documentos` | Lista de `DocumentoResumo` | Documentos |
| `DocumentoMedicoController` | `POST /estudos-caso/{id}/documentos` | Multipart `arquivos` → lista de `DocumentoResumo` | Envio |
| `DocumentoMedicoController` | `DELETE /estudos-caso/{id}/documentos/{documento}` | `204` | Remoção |
| `DocumentoMedicoController` | `GET /estudos-caso/{id}/documentos/{documento}/visualizar` | Binário `byte[]` | Visualização |
| `DocumentoMedicoController` | `GET /estudos-caso/{id}/documentos/{documento}/download` | Binário `byte[]` | Download |
| `PlanoAcaoClaiController` | `GET /planos-acao` | Lista de `PlanoAcaoClaiDetalhes` | Sem chamada localizada |
| `PlanoAcaoClaiController` | `POST /planos-acao` | `CriacaoPlanoAcaoClai` → `PlanoAcaoClaiDetalhes` | Sem chamada localizada |
| `PlanoAcaoClaiController` | `PUT /planos-acao/{idPlanoAcao}` | `DadosPlanoAcaoClai` → `PlanoAcaoClaiDetalhes` | Sem chamada localizada |
| `PlanoAcaoClaiController` | `DELETE /planos-acao/{idPlanoAcao}` | `204` | Sem chamada localizada |

Evidências. [Controladores Spring](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/) · [Cliente de autenticação](../apps/frontend/src/features/auth/auth-api.ts#L23) · [Cliente de estudantes](../apps/frontend/src/features/estudantes/estudantes-api.ts#L9) · [Cliente de estudos e documentos](../apps/frontend/src/features/estudos-caso/estudos-caso-api.ts#L14) · [Cliente do painel](../apps/frontend/src/features/dashboard/dashboard-api.ts#L5) · [Contrato de planos de ação](plano-acao-clai.md#L1)

## 4. Modelo de dados e sessão

| Área | Base confirmada |
|---|---|
| Contas e papéis | `FuncionarioConta` mapeia `funcionario_conta`. A V1 cria ID, matrícula única, hash de senha, `role` com `USER` ou `ADMIN` e `papeis_setoriais` como `TEXT[]` obrigatório e não vazio. [V1](../apps/backend/src/main/resources/db/migration/V1__criar_contas_de_funcionarios.sql#L1) |
| Sessões | `FuncionarioSessao` mapeia `funcionario_sessao`. A V2 cria `jti`, matrícula com FK para a conta e datas de criação e revogação. [V2](../apps/backend/src/main/resources/db/migration/V2__criar_sessoes_de_funcionarios.sql#L1) |
| Setores e profissionais | `Profissional` tem FK para `Setor` e campo `papelCargo`. A V1 não declara FK entre os papéis setoriais da conta e setor ou profissional. [Schema](../apps/backend/src/main/resources/schema.sql#L17) · [Profissional](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/entity/Profissional.java#L13) · [V1](../apps/backend/src/main/resources/db/migration/V1__criar_contas_de_funcionarios.sql#L1) |
| Estudantes e cursos | `Estudante` usa matrícula como identificador e tem FK para `Curso`. [Schema](../apps/backend/src/main/resources/schema.sql#L67) |
| Estudos de caso | `EstudoCaso` vincula estudante, profissional responsável e profissionais que assinam. O schema contempla arquivamento e trancamento. [Vínculos](../apps/backend/src/main/resources/schema.sql#L87) · [Situação](../apps/backend/src/main/resources/schema.sql#L171) |
| Documentos | `DocumentoMedico` vincula o arquivo ao estudo e guarda metadados e conteúdo binário. [Schema](../apps/backend/src/main/resources/schema.sql#L233) |
| Planos de ação | `PlanoAcaoClai` vincula o plano ao estudante e ao estudo de caso. [Schema](../apps/backend/src/main/resources/schema.sql#L204) |

O diretório Flyway contém V1 e V2. As demais tabelas acima têm definição no `schema.sql`. [Migrações](../apps/backend/src/main/resources/db/migration/) · [Schema](../apps/backend/src/main/resources/schema.sql)

A sessão da SPA recebe **`id`**, **`matricula`**, **`role`** e **`papeisSetoriais`** por `/auth/me`. O React Query guarda a identidade em `['sessao']` e o menu exibe a matrícula. Nome, e-mail, foto, ID de setor e preferências estão fora do contrato atual. [DTO de identidade](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/dto/IdentidadeAutenticada.java#L5) · [Cache](../apps/frontend/src/features/auth/require-auth.tsx#L23) · [Menu](../apps/frontend/src/app/layout/sidebar.tsx#L52)

O JWT fica em `sessionStorage` e segue como `Authorization: Bearer`. O serviço retorna `expiraEmSegundos` no login, mas a SPA não usa esse campo para compor o estado da sessão. O cliente revalida a identidade ao recuperar o foco ou ao restaurar a página do cache de navegação. [Transporte](../apps/frontend/src/shared/api/auth-http.ts#L1) · [Resposta do login](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/service/LoginFuncionarioService.java#L76) · [Cliente de autenticação](../apps/frontend/src/features/auth/auth-api.ts#L49) · [Revalidação](../apps/frontend/src/features/auth/require-auth.tsx#L53)

## 5. Requisitos e rastreabilidade

- **US02 / T05–T06** são associadas ao registro de estudantes no backend e no formulário integrado. **T07** acrescenta consulta e histórico. A documentação cita **US05** para estudo de caso e **US06** para laudo. [Cadastro e User Stories](../apps/backend/CADASTRO-ESTUDANTE.md#L1) · [T07](../apps/backend/CADASTRO-ESTUDANTE.md#L69)
- **T52 (#84)** registra o mapa visual de telas, a sequência sugerida da repaginação e os estados de carregamento, vazio, erro com nova tentativa e sessão expirada. O roteador confirma o uso de `EstudosCasoEditPage` em `/estudos-caso`, que estava em aberto no guia. [Guia visual](GUIA_VISUAL.md#L84) · [Roteador](../apps/frontend/src/app/router.tsx#L29)
- **T43/T45** documentam autenticação JWT e logout. **#64/#65** aparecem associadas à expiração por inatividade e à reação da SPA a uma sessão inválida. **#34/#67** aparecem associadas à remoção de documentos com confirmação. [Autenticação](t43-jwt.md#L1) · [Logout](t45-logout.md#L1) · [Pacote v2](pacote-v2.md#L26)
- **T20** consta no histórico local pelo merge `2d0d6c8` do PR #82. A documentação de planos de ação descreve operações, campos editáveis, erros e integração. [API de planos de ação](plano-acao-clai.md#L1)
- O **README do frontend** menciona T08, T10, T12 e T13 e remete a uma auditoria ausente na árvore versionada. A nota histórica sobre arquivamento e trancamento está desatualizada para o código analisado. O **README raiz** descreve o sistema e os principais grupos da API. [README do frontend](../apps/frontend/README.md#L14) · [Controlador de situação](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/SituacaoEstudoCasoController.java#L19) · [README raiz](../README.md#L255)

## 6. Páginas candidatas e lacunas

| Candidata | Situação | Base e trabalho pendente |
|---|---|---|
| Planos de ação | **Backend pronto** | Há API para listar, criar, editar e excluir. Faltam tela e integração na SPA. [Contrato](plano-acao-clai.md#L1) |
| Perfil somente leitura | **Backend pronto** | `/auth/me` fornece matrícula e papéis. Falta uma tela com esses dados. [Identidade](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/LoginFuncionarioController.java#L45) |
| Configurações da conta e edição de perfil | **Precisa de backend** | Existe o modelo de conta. Campos editáveis, regras e contrato de atualização **NÃO VERIFICADOS**. [Conta](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/entity/FuncionarioConta.java#L7) |
| Troca ou redefinição de senha | **Precisa de backend** | Há hash de senha e orientação no login para procurar o administrador. A API atual não expõe essas operações. [V1](../apps/backend/src/main/resources/db/migration/V1__criar_contas_de_funcionarios.sql#L1) · [Login](../apps/frontend/src/features/auth/login-page.tsx#L134) |
| Administração | **Precisa de backend** | O schema admite `ADMIN`. A API exige autenticação geral. Ações administrativas e suas regras **NÃO VERIFICADAS**. [V1](../apps/backend/src/main/resources/db/migration/V1__criar_contas_de_funcionarios.sql#L5) · [Segurança](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/config/JwtSecurityConfig.java#L69) |
| Gestão de contas | **Precisa de backend** | Há conta, sessão e provisionamento documentado em SQL. A API mapeada não fornece operações administrativas sobre contas. [Provisionamento](t43-jwt.md#L15) · [Controladores](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/) |
| 404 de navegação | **Existe** | O `*` autenticado renderiza “Página não encontrada” e link de retorno. O fallback do Nginx pode entregar esse estado visual com HTTP 200. [Roteador](../apps/frontend/src/app/router.tsx#L38) · [Componente](../apps/frontend/src/features/placeholder/placeholder-page.tsx#L4) · [Gateway](../gateway/nginx.conf#L24) |
| 403 / acesso negado | **Backend pronto** | Existe resposta `ProblemDetail` 403 e teste de transporte. Falta tela dedicada. A matriz de operações que devem negar acesso por papel segue em aberto. [Backend](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/config/JwtSecurityConfig.java#L75) · [Teste](../apps/frontend/tests/auth.test.tsx#L123) |
| Sessão expirada | **Existe** | A invalidação de sessão anterior leva a `/login?sessao=expirada` com aviso. O acesso inicial sem sessão leva a `/login`. Este estado usa a página de login. [Proteção](../apps/frontend/src/features/auth/require-auth.tsx#L83) · [Teste](../apps/frontend/tests/auth.test.tsx#L378) |
| Erro inesperado | **Backend pronto** | Há `ProblemDetail` genérico para 500 e mensagens locais na SPA. Falta um tratamento global com interface própria. [Handler](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/exception/ApiExceptionHandler.java#L204) · [StateMessage](../apps/frontend/src/shared/components/state-message.tsx#L13) · [Roteador](../apps/frontend/src/app/router.tsx#L16) |
| Notificações | **Sem base** | Rota, API e entidade específicas não foram localizadas. Requisito de produto **NÃO VERIFICADO**. [Roteador](../apps/frontend/src/app/router.tsx#L16) · [Controladores](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/) |
| Ajuda / Sobre | **Sem base** | Há documentação técnica. Rota, público, conteúdo aprovado e requisito de produto **NÃO VERIFICADOS**. [README](../README.md#L1) · [Roteador](../apps/frontend/src/app/router.tsx#L16) |

Não foi localizada rota funcional da SPA sem API correspondente. O painel agrega duas consultas existentes. `/planos-estudos/estudos` redireciona para a consulta de estudos de caso. As quatro operações de planos de ação são os endpoints sem consumidor e sem tela localizados. `/auth/me`, `/auth/logout`, `/cursos` e `/estudos-caso/profissionais` já são usados em fluxos existentes. [Roteador](../apps/frontend/src/app/router.tsx#L24) · [Painel](../apps/frontend/src/features/dashboard/dashboard-api.ts#L5) · [Planos de ação](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/PlanoAcaoClaiController.java#L23)

## 7. Recortes para próximas issues

- **Planos de ação.** Integrar o contrato existente, validar os vínculos do formulário e cobrir carregamento, vazio, falha de API e confirmação de exclusão. [Contrato](plano-acao-clai.md#L1)
- **Perfil de leitura e erros.** Exibir matrícula e papéis da sessão. Definir quando mostrar a tela 403 e tratar falhas inesperadas da SPA em uma interface global, preservando o fluxo existente de 401. [Identidade](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/dto/IdentidadeAutenticada.java#L5) · [Teste de 403](../apps/frontend/tests/auth.test.tsx#L123) · [Teste de 401](../apps/frontend/tests/auth.test.tsx#L378)
- **Limpeza de código.** Levantar e corrigir itens confirmados no fluxo tocado. A diferença de tipos no retorno de `POST /estudantes` é um ponto de revisão de contrato. Qualquer limpeza de aliases depende de confirmar quem ainda usa esses caminhos. [Controlador](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/controller/EstudanteController.java#L25) · [Cliente](../apps/frontend/src/features/estudantes/estudantes-api.ts#L21) · [Aliases](../apps/frontend/src/app/router.tsx#L36)
- **Conta e administração.** Abrir issues de backend para troca de senha, gestão de contas e autorização por papel. Vincular as telas administrativas às operações e permissões aprovadas. Definir o escopo das configurações editáveis antes de estimar sua implementação. [Modelo de conta](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/entity/FuncionarioConta.java#L7) · [Segurança atual](../apps/backend/src/main/java/br/edu/ifpb/clai/backend/config/JwtSecurityConfig.java#L69)

## 8. Pontos NÃO VERIFICADOS

- **Issues e User Stories não puderam ser lidas integralmente.** O conector GitHub retornou 404 para #92, #90, #88 e #20. As referências às US02, US05 e US06 vêm de menções locais. O backlog e a auditoria T05–T13 citada não foram localizados na árvore versionada. [Menções às histórias](../apps/backend/CADASTRO-ESTUDANTE.md#L1) · [Menção à auditoria](../apps/frontend/README.md#L32)
- Matriz de permissões por operação, catálogo oficial de papéis setoriais, vínculo institucional de uma conta com setor ou profissional e política de troca ou redefinição de senha.
- Preferências editáveis da conta, requisitos de notificações e conteúdo aprovado para ajuda/sobre.
- Banco implantado, migrações aplicadas, resultado das suítes e execução de ponta a ponta das variantes de rota. O levantamento foi estático.

## 9. Ordem recomendada das próximas issues

As faixas abaixo são **estimativas a validar com o grupo**. A unidade de planejamento é **1 dia = 4 h**. Os valores representam esforço de implementação e validação, em horas.

| Ordem | Issue ou conjunto | Estimativa |
|---|---|---|
| 1 | Tela de Planos de ação, integração das quatro operações e estados da interface | **12–16 h** |
| 2 | Perfil somente leitura, página 403 e interface global de erro | **8–12 h** |
| 3 | Limpeza de código, após validar os itens encontrados e seus consumidores | **4–8 h** |
| 4 | Backend de troca de senha | **8–12 h** |
| 4 | Backend de gestão de contas | **12–20 h** |
| 4 | Autorização por papel, após validar a matriz de acesso | **12–20 h** |
| 5 | Notificações e ajuda/sobre, se houver requisito aprovado | **2–4 h** para detalhamento. Estimar a implementação após definir o escopo |

Dentro da etapa 4, a matriz de acesso deve orientar a exposição das operações administrativas. As faixas dessa etapa cobrem o backend. O esforço das telas administrativas depende dos contratos aprovados.

## 10. Ideias sem base

- **Notificações.** Para virar requisito, identificar o problema, os eventos que disparam avisos, os destinatários, o canal e a ação esperada. Com isso, definir critérios de aceite e decidir se o sistema precisa manter histórico ou estado de leitura.
- **Ajuda / Sobre.** Para virar requisito, definir o público e o objetivo, listar o conteúdo ou canal de suporte autorizado e indicar quem pode aprovar e manter a informação. A partir disso, decidir se cabe uma página, um link de suporte ou outra forma de acesso.

## 11. Perguntas em aberto para o grupo e o professor

1. Onde estão as versões aprovadas do backlog, das User Stories e dos critérios de aceite citados no projeto?
2. Qual deve ser a entrada de Planos de ação no menu e como o usuário deve selecionar o estudante e o estudo vinculados?
3. O perfil somente leitura deve mostrar matrícula e papéis como hoje, ou o grupo precisa de campos adicionais? Quais configurações precisam ser editáveis?
4. Quais operações devem exigir `ADMIN` e quais devem depender de papel setorial? Quem pode conceder ou revogar esses acessos?
5. Qual é o fluxo institucional para troca de senha, redefinição, criação e desativação de contas?
6. O 404 deve continuar dentro da área autenticada? Para 403 e erro global, qual ação de recuperação deve ser oferecida em cada caso?
7. Existe requisito aprovado para notificações ou ajuda/sobre? Quem valida o conteúdo e os critérios de aceite?
