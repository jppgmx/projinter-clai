# Revisão interativa — issue #39

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/39
Última atualização consultada: 2026-11-07T13:42:33Z
Estado consultado: OPEN, Backlog, sem responsável.

## Antes

Título: T23: Exibir os planos de ação

Implementar uma página que permita a visualização de planos de ação criados, com uma visão geral e também uma visualização detalhada (a visão geral deve conter, pelo menos, o estudo de caso a que se refere e/ou o estudante).

## Depois proposto

Título: T23: Listar e consultar planos de ação na interface

**História:** US12 — Visualizar um Plano de Ação.  
**Critério do backlog:** TA.12.1.  
**Dependência:** #58 — API de listagem e detalhe.  
**Integração de cadastro:** #35 e #36.

Implementar a listagem geral e a consulta detalhada de planos de ação, consumindo os endpoints da #58. Identificar o estudante e o estudo de caso correspondente a cada registro.

**Critérios de aceite**

- [ ] A listagem exibe os planos persistidos disponíveis ao usuário conforme a política de acesso vigente.
- [ ] Cada item identifica o estudante e o estudo correspondente e permite consultar o detalhe.
- [ ] Carregamento, lista vazia, falha e nova tentativa são apresentados; plano inexistente no detalhe é tratado.
- [ ] Atualizar a página consulta novamente o servidor e exibe os dados persistidos.
- [ ] Após registrar um plano pelo fluxo #36, retornar ou acessar a listagem exibe o novo registro sem exigir limpeza manual de cache.
- [ ] A tela não usa dados fictícios em produção nem apresenta conteúdos de laudos médicos como parte da listagem de PA.

**Validação:** listagem com dados fictícios em teste, vazio, erro/retry, detalhe inexistente e cadastro seguido de acesso à listagem.

**Fronteira:** endpoints pertencem à #58; formulário de registro à #36; formulário de edição à #44. Exibir planos também dentro do detalhe do estudante é opcional no backlog e não bloqueia esta entrega. A atualização após edição será integrada pela #41.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhES4wc` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis, labels e demais campos do quadro preservados. Nenhuma outra issue alterada. Última atualização após aplicação: 2026-11-08T11:38:32Z.
