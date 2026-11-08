# Revisão interativa — issue #35

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/35
Última atualização consultada: 2026-11-07T19:19:31Z

## Antes

Título: T20: Entidade plano de ação

Criar a entidade, serviço, repositório e controller do plano de ação no backend, respeitando o schema existente. Relacionar o plano ao estudo de caso. Não criar tabelas ou colunas implicitamente.

## Depois proposto

Título: T20: Registrar plano de ação na API com validação e persistência

**História:** US11 — Registrar Plano de Ação.  
**Critérios do backlog:** TA.11.1, TA.11.2 e TA.11.3.  
**Tarefa complementar:** #37 entrega a validação do vínculo com estudo existente.  
**Consumidor:** #36 — formulário de registro.  
**Coordenação:** #38 trata de identificador único no cadastro; alinhar essa regra sem duplicar sua implementação ou encerrar a issue nesta edição.

Implementar o registro de plano de ação no backend, incluindo contrato de entrada e saída, validação dos campos, serviço e persistência conforme o schema existente. Relacionar o plano ao estudo de caso e integrar a validação entregue pela #37 no mesmo fluxo de gravação.

**Antes da implementação:** identificar no documento de referência e no schema os campos obrigatórios, tipos, limites e relacionamentos. Registrar o contrato de sucesso e erro que será usado pela #36. Caso falte estrutura no banco, documentar a necessidade; não criar tabelas ou colunas implicitamente.

**Critérios de aceite**

- [ ] Campos obrigatórios, formatos e limites são validados no backend; datas inválidas são rejeitadas.
- [ ] O plano é vinculado ao estudo existente e ao estudante correspondente, com a regra de #37 integrada.
- [ ] A entrada não permite gravar vínculos incompatíveis nem dados fora do contrato definido.
- [ ] Rejeições não deixam registros parciais; a gravação válida é transacional.
- [ ] O sucesso retorna o identificador do plano persistido, e os valores gravados são conferidos em teste de integração.
- [ ] Respostas de erro seguem o formato adotado pela API e não expõem SQL ou dados sensíveis.
- [ ] A entrega só é considerada concluída com a validação de #37 integrada e testada.

**Validação:** registro válido, obrigatórios ausentes, formatos inválidos, limites e ausência de gravação em rejeições. Os cenários específicos de vínculo são cobertos pela #37, sem duplicar o endpoint.

**Fronteira:** esta issue entrega criação. Listagem/detalhe pertencem à #58 e edição à #40. O teste de persistência desta tarefa não exige que a API de consulta da #58 já esteja pronta.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Não editar ou encerrar #37/#38. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhESxow` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis e labels preservados. #37 e #38 não foram alteradas ou encerradas. Última atualização após aplicação: 2026-11-08T11:09:42Z.
