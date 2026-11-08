# Revisão interativa — issue #36

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/36
Última atualização consultada: 2026-11-07T13:40:33Z
Estado consultado: OPEN, Backlog, sem responsável.

## Antes

Título: T21: Criar uma aba pra registrar PA.

Criar uma aba que permita registrar um plano de ação de acordo com os documentos e entidades presentes no banco de dados.

## Depois proposto

Título: T21: Criar formulário de registro de plano de ação integrado à API

**História:** US11 — Registrar Plano de Ação.  
**Critérios do backlog:** TA.11.1, TA.11.2 e TA.11.3.  
**Dependência:** registro na API de #35, incluindo validação de #37.

Criar formulário para registrar um plano de ação com os campos definidos no contrato da API. Permitir selecionar ou receber do contexto o estudo de caso correspondente e enviar os dados ao backend.

**Critérios de aceite**

- [ ] O formulário representa os campos definidos pelo contrato e identifica o estudo e o estudante vinculados.
- [ ] Campos obrigatórios e formatos recebem feedback local, sem substituir a validação do backend.
- [ ] O envio usa a API real; nenhum sucesso é simulado ou inferido apenas da validação local.
- [ ] A interface mostra envio em andamento, impede submissão duplicada e apresenta confirmação após sucesso.
- [ ] Erros por campo e mensagens gerais da API são apresentados de forma clara; dados digitados são preservados em falha recuperável.
- [ ] Estudo inexistente é tratado sem falso sucesso nem gravação aparente somente na tela.
- [ ] Labels, mensagens e navegação por teclado permitem preencher e corrigir os campos.

**Validação:** registro válido com confirmação de persistência, obrigatórios inválidos, estudo inexistente e falha de conexão.

**Fronteira:** esta issue entrega o cadastro integrado. Listagem e consulta de PA pertencem à #39; o aceite deste formulário não exige implementar outra tela. A atualização da listagem após cadastrar será validada na integração da #39.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhES00U` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis, labels e demais campos do quadro preservados. Nenhuma outra issue alterada. Última atualização após aplicação: 2026-11-08T11:32:36Z.
