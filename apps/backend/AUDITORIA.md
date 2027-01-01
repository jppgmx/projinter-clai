# Auditoria de alterações

A API registra a autoria das alterações feitas pelos serviços do CLAI a partir da migração Flyway `V8__auditoria_alteracoes.sql`. Registros anteriores não recebem uma autoria presumida. Alterações feitas por SQL externo não passam pelos serviços.

## Consulta

Somente o perfil `ADMIN` pode usar `GET /api/admin/auditoria`. O identificador do responsável vem da conta autenticada. O nome é preservado como estava na sessão da operação. Se uma conta antiga ainda não tiver nome, a API usa a matrícula do responsável.

Para descobrir quem alterou um registro por último, filtre por `entidade` e `entidadeId` com `tamanho=1`. Acrescente `acao=EDITAR` para considerar somente edições. Para descobrir quem cadastrou o registro, use `acao=CRIAR`.

Exemplo com matrícula fictícia

```http
GET /api/admin/auditoria?entidade=ESTUDANTE&entidadeId=74001&pagina=0&tamanho=1
```

| Parâmetro opcional | Regra |
| --- | --- |
| `entidade` | `ESTUDANTE`, `ESTUDO_CASO`, `DOCUMENTO_MEDICO`, `PLANO_ACAO`, `PEI`, `PEA`, `RAI`, `USUARIO` ou `VINCULO`. |
| `entidadeId` | Identificador exato do registro. Para estudantes, use a matrícula. Para PEI, PEA e RAI, use o UUID. Para as demais entidades, use o ID numérico. |
| `usuarioId` | ID positivo do autor da operação. Para consultar alterações em uma conta, combine `entidade=USUARIO` com o ID da conta em `entidadeId`. |
| `acao` | `CRIAR`, `EDITAR`, `EXCLUIR`, `ATIVAR`, `DESATIVAR`, `ARQUIVAR`, `DESARQUIVAR`, `TRANCAR` ou `REVOGAR_ACESSO`. |
| `inicio` e `fim` | Limites inclusivos em ISO 8601 com fuso, como `2026-01-01T00:00:00Z`. |
| `pagina` e `tamanho` | A primeira página é 0. O tamanho padrão é 20, com limite de 100 itens. |

A resposta contém `itens`, `pagina`, `tamanho`, `totalRegistros` e `totalPaginas`. Cada item contém `id`, `usuarioId`, `responsavel`, `acao`, `entidade`, `entidadeId` e `registradoEm`. Os eventos vêm do mais recente para o mais antigo, com desempate pelo ID decrescente. Uma consulta sem resultados devolve uma lista vazia.

A API retorna 400 para filtros inválidos, 401 para ausência de autenticação e 403 quando o perfil não é autorizado.

## Gravação e privacidade

O serviço registra o evento na mesma transação da operação. Uma falha que desfaz a transação também desfaz o evento. Consultas, login e logout ficam fora deste histórico. A sincronização de vínculos gera eventos individuais para os vínculos incluídos ou removidos. Contas e documentos excluídos preservam os eventos já registrados.

O histórico identifica a operação e seu responsável. Ele não armazena senhas, tokens, textos dos formulários, nomes de arquivos, laudos ou cópias dos dados antes e depois da alteração. Os identificadores e os nomes dos responsáveis devem permanecer restritos à administração.

## Testes

Configure o PostgreSQL exclusivo de testes `clai_test` conforme o README. Em `apps/backend`, execute `./mvnw test`. A classe `AuditoriaTests` cobre autenticação, autoria, filtros, paginação e reversão da transação. Os testes de RAI, vínculos e documentos médicos também conferem a sequência de eventos.
