# Auditoria do GitHub Projects 8 — CLAI

Data da coleta original: 07/11/2026. Relatório recriado em `docs/` a pedido do usuário, pois a cópia temporária anterior não estava mais disponível. Os achados abaixo são da auditoria já realizada; não representam uma nova execução de testes.

Fontes: [Projects 8](https://github.com/users/jppgmx/projects/8), backlog `/home/jp/Downloads/CLAI - Backlog.md`, [instruções do professor](https://gist.githubusercontent.com/ReneDouglas/c8682724c8d5aa75c60f5ba2f7583e12/raw/98ed5d8636780e6011e462c70113b848c7a68ac6/instrucoes-projeto.md) e [avaliação #28](https://github.com/jppgmx/projinter-clai/issues/28).

Código auditado: development, commit `4c703860ee79c4dcaeebf9c83db1bfab20cc129f`, também confirmado como ponta remota na coleta. Inspeção de código, cards, campos, comentários, PRs, reviews e regras efetivas das branches. Nenhum card ou dado do banco foi alterado.

## Resultado

40 cards não arquivados: 25 Backlog, 14 Done e 1 In review. São 39 issues e o PR #43. O PR duplica a entrega da issue #42, portanto 14 Done não significam 14 funcionalidades concluídas. Cards arquivados e histórico completo das transições não foram auditados.

Não há evidência suficiente para declarar cumprimento integral do backlog. Há um Done incompatível com a fonte ativa (#29), histórias sem tasks próprias, autorização ausente e conflitos de regra de negócio.

## Achados prioritários

1. **Credenciais:** o professor considera credenciais Supabase expostas; #50 permanece pendente. Rotação operacional não comprovada. Não foram inspecionados nem reproduzidos valores secretos.
2. **Login e confidencialidade:** US01 sem task e sem autenticação implementada. `/login` redireciona para o início. US03 TA.3.2 não está coberta por autorização no servidor, inclusive nos fluxos de documentos.
3. **Done divergente:** #29 pede turma como select, mas `apps/frontend/html/cadastro-estudante.html:23` e `editar-estudante.html:23` usam texto. Essas fontes são usadas pelo build. Recomenda-se reabrir para correção e teste.
4. **Trancamento:** US09 pede trancar estudo arquivado; `SituacaoEstudoCasoService.java:44` e o SQL rejeitam arquivado. Registrar decisão explícita antes de aprovar a história.
5. **Abertura:** TA.5.1 exige demandas de estudante, família e equipe. Esses campos não têm NotBlank no DTO nem required no HTML.
6. **Infraestrutura:** Compose dev/prod têm apenas backend e Nginx, sem serviço de banco. #45 cobre apenas dev. A separação da interface exige coordenar #56/#54 com Docker, Compose e gateway.
7. **Documentação:** README tem apenas título e uma linha. Faltam apresentação, versões, instalação e justificativa da arquitetura/alternativas. `docs/arquitetura.md`, citado em AGENTS, não existe.
8. **Fonte frontend:** index.html, alias Vite e TypeScript usam `js/src`; AGENTS descreve `src` como principal. Resolver a divergência para evitar mudanças que não entram no build.
9. **Artefatos:** HTML gerado e assets compilados estão rastreados em `apps/backend/src/main/resources/static`, além das fontes. O empacotamento pode sobrepor cópias e preservar arquivos antigos sem dist atualizado.

## Todos os cards

Presença de código é evidência estática, não aprovação funcional.

| Card | Status consultado | Resultado |
|---|---|---|
| [#42](https://github.com/jppgmx/projinter-clai/issues/42) T27: Revisar AGENTS.md e criar skills do Codex | Done | AGENTS e skills presentes; sem parecer independente registrado; campos de planejamento ausentes. |
| [#33](https://github.com/jppgmx/projinter-clai/issues/33) T18: Remover laudo anexado | In review | PR #59 aberto com DELETE, vínculo documento-estudo e bloqueio por situação; ainda não integrado. Sem novos testes ou aprovação registrada na consulta. |
| [#29](https://github.com/jppgmx/projinter-clai/issues/29) T14: O campo turma no sistema deve ser um "select" | Done | Divergência: Done, mas turma segue input type=text nas fontes html de cadastro e edição. |
| [#15](https://github.com/jppgmx/projinter-clai/issues/15) T11: Implementar a atualização dos estudos de caso e sua interface de edição | Done | Atualização com campos permitidos e bloqueio por situação presente; persistência não executada. |
| [#9](https://github.com/jppgmx/projinter-clai/issues/9) T08: Implementar a edição dos dados cadastrais, incluindo atualização no backend e formulário no frontend | Done | Edição integrada presente; falta responsável no card. |
| [#22](https://github.com/jppgmx/projinter-clai/issues/22) T12:  Migrar o frontend para React | Done | Base React presente, mantendo legado; build usa js/src; Target date ausente. |
| [#8](https://github.com/jppgmx/projinter-clai/issues/8) T07: Implementar a consulta de estudantes e a visualização dos dados cadastrais e histórico de estudos de caso | Done | Consulta e histórico presentes; falta autorização de TA.3.2. |
| [#6](https://github.com/jppgmx/projinter-clai/issues/6) T05: Implementar o registro de estudantes no backend, com entidade, repositório, validações e API | Done | Registro e validação implementados; persistência não executada na auditoria. |
| [#14](https://github.com/jppgmx/projinter-clai/issues/14) T09: Implementar a abertura de estudos de caso, incluindo registro no backend e interface de criação | Done | Abertura presente; demandas dos três atores opcionais, divergindo de TA.5.1. |
| [#7](https://github.com/jppgmx/projinter-clai/issues/7) T06: Criar o formulário de registro de estudantes e integrá-lo à API | Done | Formulário integrado com validação e feedback; não executado em navegador. |
| [#12](https://github.com/jppgmx/projinter-clai/issues/12) T02: Configurar o frontend, as rotas e a biblioteca de estilos | Done | Configuração frontend presente; conferir divergência src versus js/src. |
| [#1](https://github.com/jppgmx/projinter-clai/issues/1) T01: Configurar esqueleto do projeto | Done | Estrutura presente; documentação obrigatória incompleta. |
| [#3](https://github.com/jppgmx/projinter-clai/issues/3) T03: Configurar o banco de dados, as migrações e a infraestrutura com Docker Compose e Nginx | Done | Parcial: Compose/Nginx presentes; banco ausente dos Compose e migrações não localizadas. |
| [#2](https://github.com/jppgmx/projinter-clai/issues/2) T02: Criar projeto Spring Boot | Done | Java 21, Spring Boot 4 e JPA declarados; autenticação não incluída. |
| [#30](https://github.com/jppgmx/projinter-clai/issues/30) T15: O campo de data deve ser um "date" | Backlog | Pendente coerente: campos temporais ainda textuais; preservar compatibilidade do schema. |
| [#31](https://github.com/jppgmx/projinter-clai/issues/31) T16: O campo de parentesco deve ser um "select" | Backlog | Pendente coerente: parentesco ainda é campo textual. |
| [#32](https://github.com/jppgmx/projinter-clai/issues/32) T17: Melhorar a seleção da matrícula ao abrir um registro de caso | Backlog | Pendente coerente: abertura carrega estudantes em select, sem autocomplete especificado. |
| [#35](https://github.com/jppgmx/projinter-clai/issues/35) T20: Entidade plano de ação | Backlog | Backend de PA ausente; título de entidade subestima o escopo do corpo. |
| [#34](https://github.com/jppgmx/projinter-clai/issues/34) T19: Adicionar botão de remoção de laudo | Backlog | Botão de remoção e confirmação ausentes; depende de #33. |
| [#36](https://github.com/jppgmx/projinter-clai/issues/36) T21: Criar uma aba pra registrar PA. | Backlog | Formulário de registro de PA ausente; depende de #35/#37. |
| [#37](https://github.com/jppgmx/projinter-clai/issues/37) T22: Não permitir estudos de caso não existentes ao fazer um PA. | Backlog | Validação de estudo existente pertence ao registro de PA; evitar duplicação com #35. |
| [#39](https://github.com/jppgmx/projinter-clai/issues/39) T23: Exibir os planos de ação | Backlog | Listagem/detalhes de PA ausentes; depende de #58. Verificar duplicidade com #38 fora do quadro. |
| [#40](https://github.com/jppgmx/projinter-clai/issues/40) T24: Implementar edição de plano de ação na API | Backlog | Edição de PA na API ausente; depende de persistência e validações. |
| [#41](https://github.com/jppgmx/projinter-clai/issues/41) T25: Atualizar a listagem | Backlog | Atualização da lista de PA pendente; pode integrar o aceite de #44. |
| [#43](https://github.com/jppgmx/projinter-clai/pull/43)    docs: revisa AGENTS.md e adiciona skills do Codex | Done | PR de documentação duplica a entrega da issue #42 no Done; não contar como funcionalidade adicional. |
| [#44](https://github.com/jppgmx/projinter-clai/issues/44) T28: Criar formulário para editar plano de ação | Backlog | Formulário de edição PA ausente; depende de #40 e consulta #58. |
| [#47](https://github.com/jppgmx/projinter-clai/issues/47) T36: Adicionar filtros e paginação à listagem de estudantes | Backlog | Filtros por turma/curso e paginação de UI ausentes; depende de #49. |
| [#45](https://github.com/jppgmx/projinter-clai/issues/45) T30: Adicionar PostgreSQL local ao Compose de desenvolvimento | Backlog | Compose dev sem PostgreSQL; também falta cobertura explícita do banco em produção. |
| [#50](https://github.com/jppgmx/projinter-clai/issues/50) T29: Usar variáveis de ambiente para credenciais do backend | Backlog | Avaliação #28 registra credenciais expostas. Rotação não comprovada; valores não foram lidos. |
| [#52](https://github.com/jppgmx/projinter-clai/issues/52) T37: Implementar endpoints de dados acadêmicos | Backlog | GET de cursos presente; gestão completa de cursos/disciplinas/turmas ausente. |
| [#54](https://github.com/jppgmx/projinter-clai/issues/54) T41: Preservar acesso às páginas legadas na separação frontend/backend | Backlog | Aliases e inclusão do legado já existem; validar preservação ao separar serviços em #56. |
| [#56](https://github.com/jppgmx/projinter-clai/issues/56) T34: Manter o backend exclusivamente como API REST | Backlog | Backend ainda serve páginas; coordenar separação com frontend, gateway e #54. |
| [#55](https://github.com/jppgmx/projinter-clai/issues/55) T33: Avaliar migração dos repositórios JDBC para JPA | Backlog | JPA e JDBC coexistem; avaliar migração conforme recomendação do professor e schema. |
| [#53](https://github.com/jppgmx/projinter-clai/issues/53) T38: Criar tela de gerenciamento de dados acadêmicos | Backlog | Tela de gestão acadêmica ausente; depende de #52. |
| [#51](https://github.com/jppgmx/projinter-clai/issues/51) T32: Unificar tratamento de erros com RestControllerAdvice | Backlog | Já existem handlers por controller; escopo é unificação e cobertura global. |
| [#46](https://github.com/jppgmx/projinter-clai/issues/46) T40: Apresentar confirmação ao abrir estudo de caso | Backlog | Retorno já existe no script de abertura; refinar melhoria de apresentação com validação do fluxo. |
| [#48](https://github.com/jppgmx/projinter-clai/issues/48) T31: Criar stage dev no Dockerfile e usá-lo no Compose | Backlog | Dockerfile sem stage dev; Compose configura imagem Maven diretamente. |
| [#49](https://github.com/jppgmx/projinter-clai/issues/49) T35: Implementar filtros e paginação na API de estudantes | Backlog | API de estudantes recebe busca e retorna lista sem paginação/filtros de turma e curso. |
| [#57](https://github.com/jppgmx/projinter-clai/issues/57) T39: Exibir resultado do cadastro de estudante | Backlog | Feedback de cadastro já existe; validar apresentação antes de reconstruir comportamento. |
| [#58](https://github.com/jppgmx/projinter-clai/issues/58) T42: Consultar planos de ação pela API | Backlog | API de consulta PA ausente; dependência de #39 e carregamento de #44. |

## Cobertura do backlog

| US | Evidência / lacuna |
|---|---|
| US01 | TA.1.1–4 ausentes: autenticação, papéis, erro genérico, invalidação no logout e inatividade. |
| US02 | #6/#7 implementam cadastro; validação e persistência não executadas. #29 diverge do código. |
| US03 | #8 implementa dados/histórico; TA.3.2 sem autorização. #49/#47 são melhorias adicionais. |
| US04 | #9 implementa edição, confirmação e reconsulta; TA.4.1–3 não executados. |
| US05 | #14 implementa vínculo e abertura; TA.5.1 parcial pelas demandas opcionais. Verificar listagem de abertos de TA.5.2. |
| US06 | Upload/listagem/visualização/download existem, com validação de tamanho e conteúdo; falta task própria e execução de TA.6.1–3. |
| US07 | #15 implementa atualização e bloqueios; TA.7.1–2 dependem de teste de persistência. |
| US08 | Arquivamento, motivo e bloqueio existem; falta task própria e execução integrada. Desarquivar apaga motivo/data atuais: esclarecer se é exigida trilha histórica. |
| US09 | Justificativa/estado existem, mas há conflito sobre arquivado; testar retorno com novo estudo sem perder histórico. |
| US10 | #33 em PR; #34 pendente. TA.10.1–4 não entregues no fluxo integrado. |
| US11 | #35/#36/#37 pendentes; backend e formulário de PA ausentes. |
| US12 | #58/#39 pendentes; API e tela de PA ausentes. |
| US13 | #40/#44/#41 pendentes; edição e atualização persistida ausentes. |

Vínculos desta tabela são semânticos; vários cards antigos não têm Related User Story preenchido. US10–13 estão sem Story Points e prioridade no backlog fornecido. Não confundir pontos com estimativa em horas.

## Processo e conformidade

- As seis opções de Status estão corretas e na ordem exigida. Estimate, Start date, Target date e Actual existem com os tipos esperados.
- #29 e #42 estão Done sem os quatro campos de planejamento; #22 sem Target date; #9 sem responsável. #30/#31/#32 estão atribuídas no Backlog e sem estimativa. Não inventar horas para completar campos.
- #33 registra duas horas estimadas/realizadas e datas previstas de 08/11, posteriores à data da coleta, embora já em revisão: conferir planejamento.
- Zero comentários nas 39 issues consultadas: falta parecer de teste por outro membro. Os 11 PRs mesclados consultados não têm APPROVED registrado. Não se pode concluir daí que nenhuma revisão ou teste informal aconteceu fora do GitHub.
- main tem ruleset com bloqueio de remoção/force push e duas aprovações exigidas. development não teve regras efetivas retornadas. Ausência de branchProtectionRules tradicionais não significa que main esteja desprotegida.
- Dos 11 PRs mesclados, 10 têm base development; #17 foi mesclado em outra feature. Não apareceu PR mesclado development→main entre os 16 PRs retornados. PRs fechados para main não foram tratados como merges indevidos.
- Branch do PR #59 usa task-T-18 em vez da issue #33. Outros nomes antigos usam números Txx, chaves ou formato incorreto. #43 usa corretamente docs/task-42. #2 e #12 compartilham prefixo T02: usar número real da issue nas branches.
- PR #59 não referencia #33 no corpo consultado; vários PRs antigos têm descrição vazia. PR #43 contém Closes #42 no texto, embora o campo closingIssuesReferences tenha vindo vazio.
- Todos os sete labels exigidos existem. Cor de frontend diverge; descrições de infraestrutura/integração divergem. #1 não tem labels; formulários e infraestrutura precisam melhor classificação.
- #11, #28 e #38 estão fora dos cards de issue auditados. Conferir duplicidade #11/#12 e #38/#39 antes de fechar/importar. #28 pode funcionar como avaliação agregadora vinculada às correções.
- ReneDouglas consta como colaborador do repositório. Acesso ao Projects e origem como cópia do modelo não foram comprovados.
- POM declara Java 21, Spring Boot 4.1.1, JPA/PostgreSQL; Docker/Nginx presentes. Não foi localizada dependência H2/SQLite. Versões declaradas não comprovam execução.
- Arquivos de ambiente dev/prod existem, mas valores sensíveis não foram lidos. Perfil/configuração em runtime não verificados.
- Camadas são visíveis nos fluxos inspecionados. O gist aceita MVC ou desacoplado; API exclusiva vem da avaliação #28. JPA é recomendado pelo professor; não interpretar isso como proibição geral de SQL.
- AGENTS e skills estão versionados via PR #43; falta evidência de aceite independente e consistência dos caminhos documentados.

## Próximas ações recomendadas

Priorizar #50, proteção de development, autenticação/autorização e documentação. Corrigir #29/TA.5.1 e resolver a regra da US09. Registrar US06/08/09 existentes, sem reimplementar por ausência de card. Revisar #59 com testes de vínculo/inexistência/bloqueio e depois integrar #34. Coordenar banco/serviços/legado e resolver a fonte React. Refinar #57/#46 para não duplicar feedback já presente. Implementar PA por dependências e registrar testes independentes antes de Done.

A proposta específica de divisão das USs está em [refinamento-us-tasks.md](refinamento-us-tasks.md).

## Validação e limites

Na auditoria original, npm run lint e npm run build foram tentados e bloqueados por npm indisponível. ./mvnw test falhou por falta de permissão de execução; bash ./mvnw test foi bloqueado ao criar /home/jp/.m2/wrapper em filesystem somente leitura. Java e Maven não estavam no PATH.

Nenhum teste executou: não há contagem de testes aprovados, falhos ou ignorados de uma execução. Existem testes unitários e integrações condicionadas a CLAI_TEST_DATABASE_URL, mas a passagem deles não foi comprovada. Não foram executados package, Docker/Compose, navegador ou integração HTTP/banco. Não foram validados schema real, persistência, gateway, cache ou caminhos legados em runtime.

Não foram lidos valores de .env/properties, laudos ou registros reais. Não foi realizada varredura atual de segredos; exposição é informação da avaliação do professor. Alterações preexistentes do worktree foram preservadas. A criação dos documentos não altera status, comentários ou tarefas do GitHub.
