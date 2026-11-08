# Revisão interativa — issue #40

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/40
Última atualização consultada: 2026-11-07T19:19:27Z
Estado consultado: OPEN, Backlog, sem responsável.

## Antes

Título: T24: Implementar edição de plano de ação na API

Implementar o endpoint PATCH para edição do plano de ação no backend. Validar os dados recebidos e retornar respostas de erro consistentes para dados inválidos ou plano inexistente. A interface de edição será acompanhada por tarefa frontend separada.

## Depois proposto

Título: T24: Editar plano de ação na API com validação e persistência

**História:** US13 — Editar um Plano de Ação.  
**Critérios relacionados:** persistência e dados atualizados de TA.13.1 e TA.13.2.  
**Pré-requisito:** estrutura persistida pelo registro da #35.  
**Consumidores:** #44 — formulário; #41 — atualização das consultas. A API de leitura pertence à #58.

Implementar PATCH para editar plano existente, definindo os campos editáveis, os limites e a semântica de campos ausentes e null. Validar o estado final antes de persistir.

**Critérios de aceite**

- [ ] Somente campos previstos no contrato podem ser editados; campos ausentes são preservados.
- [ ] Null só limpa campos opcionais quando essa operação estiver prevista no contrato.
- [ ] Valores inválidos ou limpeza de obrigatórios são rejeitados sem gravação parcial.
- [ ] Plano inexistente gera erro e não é criado implicitamente.
- [ ] Alteração do vínculo com estudo/estudante só é permitida se houver regra explícita; caso contrário, os campos não integram o contrato de edição.
- [ ] Atualização válida persiste e pode ser comprovada em nova leitura do registro, sem depender de estado local da interface.
- [ ] Sucesso e erros seguem o contrato usado por #44, sem exposição de dados sensíveis.

**Validação:** atualização válida, preservação de ausentes, null permitido/proibido, campo não editável, inexistente e ausência de gravação parcial. A persistência pode ser verificada em teste antes da conclusão da interface.

**Fronteira:** não implementar formulário ou atualização visual da listagem nesta issue.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhETBj8` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis, labels e demais campos do quadro preservados. Nenhuma outra issue alterada. Última atualização após aplicação: 2026-11-08T11:43:57Z.
