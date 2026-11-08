# Revisão interativa — issue #37

Status da decisão: **aprovada pelo usuário e aplicada ao conteúdo do card no GitHub Projects**.

URL: https://github.com/jppgmx/projinter-clai/issues/37
Última atualização consultada: 2026-11-07T19:19:32Z
Estado consultado: OPEN, Backlog, sem responsável.

## Antes

Título: T22: Não permitir estudos de caso não existentes ao fazer um PA.

Validar no backend que o estudo de caso referenciado existe antes de registrar um plano de ação. Rejeitar a operação com resposta de erro da API quando a referência for inexistente. A apresentação da mensagem ao usuário fica na tarefa frontend de registro.

## Depois proposto

Título: T22: Validar o vínculo do plano de ação com estudo de caso existente

**História:** US11 — Registrar Plano de Ação.  
**Critérios relacionados:** TA.11.1, TA.11.2 e integridade da persistência de TA.11.3.  
**Integração:** compõe o aceite do registro implementado na #35.

Implementar e testar a regra de existência do estudo de caso no fluxo de registro do plano. Se o estudante também for informado na entrada, conferir sua correspondência com o estudo; caso seja derivado do estudo, obter essa associação no servidor.

**Critérios de aceite**

- [ ] Referência de estudo ausente ou em formato inválido é rejeitada conforme o contrato.
- [ ] Estudo inexistente gera erro de negócio consistente e não cria plano ou registro parcial.
- [ ] Não é possível vincular o plano a um estudante diferente daquele associado ao estudo.
- [ ] Estudo existente e vínculo válido permitem continuar o registro da #35.
- [ ] Testes verificam resposta e ausência de gravação nos cenários rejeitados, inclusive passando pelo fluxo integrado.

**Coordenação:** definir o contrato com #35 antes de implementar. Esta issue entrega a regra e seus testes no serviço de registro; não cria outro endpoint ou outro cadastro. As duas tarefas podem ser desenvolvidas em sequência ou juntas, mas #35 não vai para Done sem a integração desta validação. Evitar um ciclo artificial de dependências bloqueantes no quadro.

**Fronteira:** apresentação do erro é responsabilidade de #36. Não acrescentar bloqueios por situação do estudo sem regra de negócio definida para PA.

## Escopo da futura edição

Alterar somente título e descrição após aprovação. Preservar status, responsáveis, labels e planejamento. Não encerrar ou converter a issue em subissue nesta edição. Conferir alterações concorrentes antes da aplicação.

## Aplicação e conferência

Edição aplicada ao conteúdo da issue vinculada ao card `PVTI_lAHOBG3aJs4BmfnfzhES2V8` do Projects 8. Título e corpo conferidos no retorno do quadro. Status Backlog, responsáveis, labels e demais campos do quadro preservados. Issue mantida aberta, sem conversão em subissue. Nenhuma outra issue alterada. Última atualização após aplicação: 2026-11-08T11:35:06Z.
