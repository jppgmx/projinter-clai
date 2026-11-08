# Revisão interativa — issue #34

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/34
Última atualização consultada: 2026-11-07T19:24:01Z
Estado consultado: OPEN, Backlog, sem responsável. Dependência #33 em In review com MulekePro.

## Antes

Título: T19: Adicionar botão de remoção de laudo

Adicionar na interface de detalhes do estudo de caso a ação de remover o laudo, pedir confirmação antes da remoção, chamar o endpoint da T18 e atualizar a visualização após sucesso. Apresentar erros sem expor conteúdo do documento.

## Depois proposto

Título: T19: Integrar remoção de laudo com confirmação e atualização da interface

**História:** US10 — Remoção do Laudo Anexado.
**Critérios do backlog:** TA.10.1 a TA.10.4.
**Dependência:** #33 — endpoint de remoção de laudo.

Adicionar a ação de remover laudo na interface de documentos do estudo de caso, usando o endpoint entregue pela #33.

**Critérios de aceite**

- [ ] A ação de remoção identifica claramente o laudo selecionado.
- [ ] Antes de remover, a interface pede confirmação; cancelar não envia a requisição.
- [ ] Durante o envio, a ação fica bloqueada contra cliques repetidos.
- [ ] Após sucesso confirmado pela API, o anexo deixa de aparecer e continua ausente após recarregar a página.
- [ ] Erros da API são apresentados sem expor conteúdo do documento e sem informar sucesso indevido.
- [ ] Em falha de conexão com resultado incerto, a interface permite consultar novamente a lista para confirmar o estado antes de repetir a operação.
- [ ] Documento inexistente e estudo bloqueado são tratados conforme o contrato da #33.

**Limite da tarefa:** implementar a interface e sua integração. A remoção no backend pertence à #33; seu contrato não é alterado por esta tarefa.

**Validação:** confirmação e cancelamento, sucesso seguido de recarga, erro da API e falha de conexão. Operações com documentos devem usar arquivos sintéticos em ambiente isolado e ter autorização específica para a execução.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels, campos de planejamento e a issue #33. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Aplicada em 08/11/2026 ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhESX7M` do Projects 8. Título e descrição conferidos no retorno do quadro; status Backlog, ausência de responsável e labels preservados. Nenhuma outra issue alterada. Última atualização da issue após aplicação: 2026-11-08T10:33:33Z.
