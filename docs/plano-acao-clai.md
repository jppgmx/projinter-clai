# API de Planos de Ação

Envie `Authorization: Bearer <token>` em todas as chamadas e `Content-Type: application/json` no POST e no PUT.

| Operação | Rota | Envie | Receba |
| --- | --- | --- | --- |
| Criar | `POST /api/planos-acao` | JSON com `idEstudoCaso` e `dados`, o objeto de campos editáveis. | `201` e o plano criado. O backend obtém a matrícula a partir do estudo. |
| Listar | `GET /api/planos-acao` | Sem parâmetros nem corpo. | `200` e um array de planos em ordem decrescente de ID. Sem registros, retorna `[]`. |
| Editar | `PUT /api/planos-acao/{idPlanoAcao}` | ID na URL e o objeto de campos editáveis diretamente no corpo. | `200` e o plano atualizado. Preserva o ID, a matrícula, o estudo de caso e a data de emissão. |
| Excluir | `DELETE /api/planos-acao/{idPlanoAcao}` | ID na URL, sem corpo. | `204` com corpo vazio. A exclusão é definitiva. |

## Campos editáveis

Envie os campos obrigatórios como texto no POST e no PUT. Todos devem conter pelo menos um caractere além de espaços em branco.

- **Período** — `periodoLetivo` (até 20 caracteres).
- **Saúde e apoio** — `comorbidadeRelevanteFlagQuais`, `medicacaoContinuaFlagQuais`, `frequentaServicosApoioFlagQuais` e `apresentouDocsComprobatoriosFlagQuais`.
- **Acompanhamento** — `identificacaoNecessidadesConsideracoes`, `relatoAvancosDificuldadesPotencialidades`, `principaisDemandasCaso` e `propostasIniciaisIntervencao`.
- **Opcional** — `assinaturaCoordenadorClai` aceita texto ou `null`. No PUT, omitir o campo ou enviar `null` limpa a assinatura anterior.
- **IDs** — `idEstudoCaso` no POST e `idPlanoAcao` na URL são inteiros positivos.

## Como usar no frontend

- Use `JSON.stringify({ idEstudoCaso, dados })` no POST e `JSON.stringify(dados)` no PUT.
- Cada plano retornado contém os campos editáveis no primeiro nível, além de `idPlanoAcao` e `idEstudoCaso` como números, `matriculaEstudante` como texto e `dataEmissao` como texto no formato `YYYY-MM-DD`.
- Use `idPlanoAcao` da resposta na URL de edição ou exclusão. Para `204`, finalize a operação sem chamar `response.json()`.

## Erros

| Status | Tratamento |
| --- | --- |
| `400` | Revise o ID ou o JSON. Quando houver `campos`, use as mensagens junto aos inputs. No POST, os campos do plano aparecem como `dados.nomeDoCampo`. |
| `401` | A sessão ou o token não é válido. Solicite autenticação. |
| `404` | O estudo informado na criação ou o plano informado na edição ou exclusão não existe. |
| `409` | Houve um conflito de dados ou de concorrência. Leia `detail` antes de tentar novamente. |
| `415` | Confira o cabeçalho `Content-Type` nas chamadas com corpo. |

Os erros usam `application/problem+json`. Leia `detail` para obter a mensagem da API.

## Referência interna

`PlanoAcaoClaiRepository.findByIdPlanoAcao(id)` devolve um `Optional` com o plano e bloqueia a linha durante a edição ou exclusão. `EstudoCasoRepository.buscarPorId(id)` devolve um `Optional` com o estudo usado na criação.
