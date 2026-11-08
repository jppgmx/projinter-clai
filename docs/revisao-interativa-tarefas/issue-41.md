# Revisão interativa — issue #41

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/41
Última atualização consultada: 2026-11-07T13:47:11Z
Estado consultado: OPEN, Backlog, sem responsável.

## Antes

Título: T25: Atualizar a listagem

Ao editar um plano de ação eles devem ser atualizados para listar os que foram editados corretamente.

## Depois proposto

Título: T25: Atualizar listagem e detalhe após edição de plano de ação

**História:** US13 — Editar um Plano de Ação.  
**Critérios do backlog:** TA.13.1 e TA.13.2.  
**Dependências:** #39 — consultas na interface; #40 — edição na API; #44 — formulário. O fluxo de leitura usa a API da #58.

Integrar o resultado da edição às consultas existentes. Após sucesso confirmado pela API, atualizar os dados da listagem e do detalhe, evitando exibir valores antigos em estado ou cache.

**Critérios de aceite**

- [ ] Ao salvar com sucesso pelo formulário #44, a listagem e o detalhe apresentam os valores atualizados ao retornar a essas telas, sem recarga manual.
- [ ] Atualizar a página ou abrir novamente o plano mantém os valores persistidos, obtidos pela API.
- [ ] Falha na edição não atualiza as telas como se a gravação tivesse sido concluída.
- [ ] Se salvar funcionar, mas a atualização da consulta falhar, a mensagem distingue a falha de leitura da falha de gravação e oferece nova consulta sem repetir automaticamente a escrita.
- [ ] A atualização alcança somente as consultas pertinentes; não mistura registros de planos ou estudantes diferentes.

**Validação:** edição seguida de retorno à lista e ao detalhe, recarga da página, falha de gravação e falha de reconsulta após gravação válida.

**Fronteira:** esta task entrega integração de atualização/reconsulta; não cria um segundo formulário de edição ou endpoint. Combinar com #44 o ponto de atualização para evitar implementação duplicada.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhETC04` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis, labels e demais campos do quadro preservados. Nenhuma outra issue alterada nesta etapa. Última atualização após aplicação: 2026-11-08T11:51:41Z.
