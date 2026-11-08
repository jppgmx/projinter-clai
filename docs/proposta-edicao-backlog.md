# Proposta revisada de edição das tarefas do Backlog

Revisão: 08/11/2026. Os textos abaixo são propostas prontas para os corpos das issues; nenhuma alteração foi aplicada ao GitHub.

## Escopo e preservação do estado anterior

Editar somente título e descrição de #34, #35, #36, #37, #39, #40 e #41. Preservar números, prefixos Txx, labels, responsáveis, estimativas, datas e status. A proposta mantém as sete tarefas abertas; não inclui encerramento, consolidação automática, atribuição ou movimentação de cards.

O [estado anterior](estado-tarefas/2026-11-08T093027Z-antes-refinamento/README.md) contém os originais e os metadados para comparação. Antes de aplicar, conferir se títulos, corpos e responsáveis atuais continuam compatíveis com essa cópia; preservar alterações concorrentes.

#33 está em revisão e permanece intocada. #30/#31/#32 já estão atribuídas e ficam fora da edição. Tasks posteriores como #44 e #58 são referências de integração, não alvos de edição nesta proposta. As tasks de autenticação/Spring Security continuam no [refinamento das USs](refinamento-us-tasks.md).

## Decisões da revisão

- Manter #37 como uma entrega de validação que compõe o aceite de #35. Não criar outro endpoint de registro nem repetir a regra em duas implementações.
- Manter #41 como integração entre edição e consultas já existentes. #44 entrega o formulário; #41 entrega atualização de listagem/detalhe e comportamento após recarga.
- Concluir #36 pelo registro persistido e feedback, sem bloquear seu aceite pela existência da tela #39. A inclusão do novo registro na listagem é validada em #39, conforme US12.
- Definir campos de PA pelo documento de referência e schema confirmado. Não inventar nomes de tabelas, rotas de PA, campos obrigatórios ou permissões ausentes do backlog.
- Testes pertinentes pertencem às tarefas; o parecer por outro membro continua necessário para Done. Não criar uma issue por classe ou por cada teste.

## #34 — título proposto

**T19: Integrar remoção de laudo com confirmação e atualização da interface**

### Corpo proposto

**História:** US10 — Remoção do Laudo Anexado.  
**Critérios do backlog:** TA.10.1, TA.10.2, TA.10.3 e TA.10.4.  
**Dependência:** #33 — endpoint de remoção.

Adicionar a ação de remover laudo no fluxo de documentos do estudo de caso. Pedir confirmação antes de enviar a requisição e consumir o endpoint entregue pela #33, preservando seu contrato.

**Critérios de aceite**

- [ ] O usuário identifica o laudo e encontra a ação de remoção no estudo correspondente.
- [ ] A interface pede confirmação; cancelar não envia requisição de remoção.
- [ ] Durante o envio, a ação fica bloqueada contra cliques repetidos.
- [ ] Após sucesso confirmado pela API, o anexo deixa de aparecer; após recarregar a página, continua ausente.
- [ ] Em falha ou resultado incerto por perda de conexão, não apresentar sucesso indevido; permitir reconsulta para confirmar o estado persistido.
- [ ] Documento inexistente e estudo bloqueado são apresentados conforme as respostas da API, sem expor conteúdo do documento.
- [ ] A confirmação e as mensagens podem ser operadas por teclado e possuem identificação acessível.

**Validação:** confirmar e cancelar; sucesso seguido de recarga; erro de API e rede; ausência de remoção de outro documento. Executar operações de documentos somente com autorização específica e arquivos sintéticos em ambiente isolado.

## #35 — título proposto

**T20: Registrar plano de ação na API com validação e persistência**

### Corpo proposto

**História:** US11 — Registrar Plano de Ação.  
**Critérios do backlog:** TA.11.1, TA.11.2 e TA.11.3.  
**Tarefa complementar:** #37 entrega a validação do vínculo com estudo existente.  
**Consumidor:** #36 — formulário de registro.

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

## #36 — título proposto

**T21: Criar formulário de registro de plano de ação integrado à API**

### Corpo proposto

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

## #37 — título proposto

**T22: Validar o vínculo do plano de ação com estudo de caso existente**

### Corpo proposto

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

## #39 — título proposto

**T23: Listar e consultar planos de ação na interface**

### Corpo proposto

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

## #40 — título proposto

**T24: Editar plano de ação na API com validação e persistência**

### Corpo proposto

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

## #41 — título proposto

**T25: Atualizar listagem e detalhe após edição de plano de ação**

### Corpo proposto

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

## Dependências e aplicação futura

| Entrega | Coordenação necessária |
|---|---|
| #34 | Consumir o contrato já desenvolvido em #33, sem alterá-lo nesta revisão. |
| #35 e #37 | Definir contrato/estrutura e integrar validação no mesmo registro. #35 só conclui com #37 integrada. |
| #36 | Entregar registro após #35/#37; não aguardar #39 para concluir o formulário. |
| #39 | Consumir #58 e verificar inclusão de novo registro quando integrada a #36. |
| #40 | Usar estrutura de PA e definir PATCH consumido por #44; leitura pertence a #58. |
| #41 | Integrar #39/#40/#44; não absorver os respectivos formulários/endpoints. |

As tasks de PA exigem campos e relacionamentos confirmados antes de Ready. Não assumir autenticação já implementada: futura autorização deve seguir o contrato real, sem inventar um usuário autenticado ou um 401/403 inexistente para aprovar testes agora.

Para aplicar esta revisão, alterar somente os sete títulos e corpos acima após conferir o estado atual. Não alterar as tasks posteriores para criar dependências automaticamente. A proposta usa referências textuais; a criação de subissues/dependências estruturadas, se desejada, é uma ação separada.

Esta revisão altera somente documentação; não executa testes da aplicação nem confirma funcionalidades em runtime. A cópia histórica anterior permanece intacta.

## Conferência de conflitos com outras tarefas — 08/11/2026

Nova leitura dos cards relacionados e da issue #38, que está fora do Projects. As sete continuam sem responsáveis e em Backlog; #33 continua In review.

### Conflito adicional identificado: #38 versus #35

A issue #38 está aberta e sem responsável. Seu título é “T23: Exibir os planos de ação”, mas o corpo solicita impedir criação de PA com ID já existente. Portanto, a semelhança do título com #39 não comprova duplicidade de consulta: o conteúdo real trata da integridade da criação e se sobrepõe à #35.

Correção da hipótese anterior: não classificar #38 como duplicata da #39 apenas pelo título. Antes de implementar #35, decidir o destino da regra de identificador único: incorporá-la como critério de #35, preservando e referenciando o histórico de #38, ou manter #38 com título e fronteira próprios. Não adicionar tentativas de geração de ID na aplicação sem conferir o mecanismo de chave existente no schema. A garantia de unicidade deve resistir a concorrência e não sobrescrever plano existente.

#38 não faz parte das sete autorizadas para preparação; nenhuma edição ou encerramento nela foi aplicado. O texto proposto de #35 precisa referenciar essa coordenação antes da implementação para não atribuir a dois responsáveis a mesma regra.

### Sobreposição interna: #35 versus #37

A validação de estudo existente é requisito do registro da #35 e entrega explícita de #37. Preservar uma só implementação e combinar quem a entrega. O texto proposto já identifica #37 como parte do aceite de #35. Isso reduz duplicação, mas mantém acoplamento entre as tasks: não planejá-las como dois cadastros independentes nem criar dependências bloqueantes circulares.

### Fronteira de integração: #41 versus #44 e #39

O corpo atual de #44 entrega formulário, validação, PATCH e estados de sucesso/erro; não atribui explicitamente a atualização de listagem/detalhe. Assim, não há conflito direto atual: #41 pode integrar essa atualização. #39 entrega as telas de consulta. Quem implementar #44 deve conhecer essa fronteira para não duplicar invalidação/reconsulta por conta própria. Não é necessário alterar #44 para aplicar as sete descrições, mas o alinhamento precisa anteceder a implementação.

### Dependências sem conflito direto de escopo

- #34 consome a remoção entregue por #33; não altera contrato ou código de #33 nesta revisão.
- #39 consome leitura da #58; uma entrega interface e a outra API.
- #40 entrega PATCH; #44 entrega formulário. #58 entrega GET/listagem/detalhe. Compartilham modelo e contrato, mas não repetem operação.
- #36 entrega registro na interface; #39 verifica que novo plano aparece ao acessar a listagem. Não bloquear conclusão do formulário por uma tela de outra US.

**Resultado:** as sete descrições são compatíveis com as tasks em andamento desde que respeitem #33. Antes de implementar PA, resolver o conflito de escopo #38/#35 e explicitar a divisão de trabalho #35/#37. Não editar ou fechar #38 silenciosamente para resolver o conflito.
