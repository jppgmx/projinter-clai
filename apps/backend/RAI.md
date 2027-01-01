# Relatório de Acompanhamento Individualizado (RAI)

Um estudante pode ter vários relatórios, um para cada Plano de Ensino Adaptado (PEA). A migração V5 garante a unicidade por PEA mesmo após o arquivamento. A consulta obtém o estudante e o curso pelo PEI e lê a disciplina, o semestre e o docente no PEA vinculado.

## Operações

| Método e rota | Resultado |
| --- | --- |
| `POST /api/rais` | Cria o relatório ativo e retorna os detalhes e o cabeçalho `Location` (201). |
| `GET /api/rais` | Lista resumos paginados sem os textos pedagógicos (200). |
| `GET /api/rais/{id}` | Consulta um relatório completo, inclusive arquivado (200). |
| `PUT /api/rais/{id}` | Substitui o conteúdo do relatório ativo e preserva o vínculo (200). |
| `DELETE /api/rais/{id}` | Arquiva o relatório, preservando o histórico (204). |
| `PATCH /api/rais/{id}/ativar` | Reativa um relatório arquivado (200). |

As rotas exigem autenticação e respeitam os [perfis e vínculos](ACESSO.md). Administração, coordenação, equipe CLAI e professores podem cadastrar, editar, arquivar e reativar dentro do seu alcance. O aluno apoiador tem acesso de leitura. O perfil legado `USER` mantém consulta, cadastro e edição. O PEA e o PEI precisam estar ativos para cadastrar, editar ou reativar.

## Cadastro e edição

O corpo do `POST` exige `matriculaEstudante` (até 30 caracteres), `idPea` (UUID) e o objeto `dados`. A matrícula deve pertencer ao estudante do plano. O campo `ativo` pode ser omitido e não aceita `false` no cadastro.

No `PUT`, envie diretamente o conteúdo de `dados`. Campos opcionais omitidos são limpos. A mudança de situação é feita pelas rotas específicas.

| Campo em `dados` | Regra |
| --- | --- |
| `relacionamento`, `habilidadesCognitivas`, `habilidadesSocioemocionais` | Cada grupo aceita `tipos` (lista), `outros` (até 255 caracteres) e `comentario`. Marcar `OUTROS` exige descrição em `outros`. |
| `avancosGerais`, `dificuldadesAprendizagem`, `fatoresExternos`, `parecer` | Textos opcionais. |
| `habilidadesDesenvolvidas` | Lista ordenada. Cada item exige `habilidadeDesenvolvida` e `nivelAprendizado` e permite `observacoes`. |
| `dataRelatorio` | Data opcional no formato `AAAA-MM-DD`, até o dia atual. |

Os textos pedagógicos aceitam até 10.000 caracteres por campo. O nível de aprendizado aceita `SATISFATORIO`, `BOM` ou `OTIMO`.

### Opções de cada grupo

- `relacionamento` aceita `AFETIVO`, `AGRESSIVO`, `SOCIALIZADO`, `ANTISSOCIAL`, `OUTROS`.
- `habilidadesCognitivas` aceita `FOCO`, `MEMORIA`, `ATENCAO`, `COMPREENSAO_GERAL`, `CRIATIVIDADE`, `RESPONSABILIDADES_SOCIAIS`, `OUTROS`.
- `habilidadesSocioemocionais` aceita `EMPATIA`, `AUTOESTIMA`, `ETICA`, `AUTOCONHECIMENTO`, `CONFIANCA`, `COMPROMISSO`, `AUTONOMIA`, `CRIATIVIDADE`, `PACIENCIA`, `OUTROS`.

## Consulta e erros

Os filtros `nome`, `matricula`, `idPei`, `idPea` e `ativo` podem ser combinados. A paginação começa em `pagina=0`. O parâmetro `tamanho` aceita de 1 a 100 e vale 20 por padrão. A resposta contém `itens`, `pagina`, `tamanho`, `totalRegistros` e `totalPaginas`.

A API responde com 400 para dados inválidos ou matrícula incompatível, 401 para requisição sem autenticação, 403 para acesso negado, 404 para recurso inexistente e 409 para duplicidade ou operação bloqueada pela situação. Em caso de duplicidade, consulte `GET /api/rais?idPea={idPea}` sem filtro de situação para localizar também relatórios arquivados.
