# Plano de Ensino Adaptado (PEA)

Cada PEA pertence a um PEI. Um mesmo PEI pode ter vários planos, por exemplo, um por componente curricular. A matrícula do estudante é obtida pelo PEI e conferida no cadastro. A edição preserva esse vínculo.

## Operações

As rotas exigem autenticação e respeitam os [perfis e vínculos](ACESSO.md). Administração, coordenação, equipe CLAI e professores podem cadastrar, editar, arquivar e reativar dentro do seu alcance. O aluno apoiador tem acesso de leitura. O perfil legado `USER` mantém consulta, cadastro e edição.

| Método e rota | Resultado |
| --- | --- |
| `POST /api/peas` | Cria um PEA ativo e devolve os detalhes e o cabeçalho `Location` (201). |
| `GET /api/peas` | Lista resumos paginados sem os textos pedagógicos (200). |
| `GET /api/peas/{id}` | Consulta os dados completos, inclusive de planos inativos (200). |
| `PUT /api/peas/{id}` | Substitui o conteúdo de um PEA ativo (200). |
| `DELETE /api/peas/{id}` | Desativa o plano e preserva o histórico (204). |
| `PATCH /api/peas/{id}/ativar` | Reativa o plano e devolve os detalhes (200). |

A criação, a edição e a reativação exigem um PEI ativo. As respostas distinguem a situação do PEA (`ativo`) da situação do PEI (`peiAtivo`). Desativar um PEI preserva a situação de cada PEA vinculado.

## Cadastro e edição

O corpo do `POST` exige `matriculaEstudante` (até 30 caracteres), `idPei` (UUID) e o objeto `dados`. No `PUT`, envie diretamente o conteúdo de `dados`. Os nove campos obrigatórios devem estar preenchidos em ambas as operações.

| Campo de dados | Regra |
| --- | --- |
| `componenteCurricular` | Até 200 caracteres. |
| `semestreAno` | Formato `AAAA.1` ou `AAAA.2`, de 1900 a 2100. |
| `docente` | Até 255 caracteres. |
| `objetivoGeral`, `objetivosEspecificos`, `conteudosProgramaticos`, `metodologia`, `avaliacao` e `bibliografiaBasica` | Até 10.000 caracteres por campo. |

Os campos opcionais são `bibliografiaComplementar` (até 10.000 caracteres), `assinaturaDocente` (até 255 caracteres) e `dataAssinatura` (formato `AAAA-MM-DD`, de 1900 a 2100). Omitir um opcional no `PUT` limpa seu valor anterior.

## Consulta

A listagem aceita os filtros combinados `idPei`, `matricula`, `nome`, `componenteCurricular` e `ativo`. A busca por nome e componente ignora acentos e diferenças entre maiúsculas e minúsculas. A matrícula permite busca parcial.

A primeira página é `pagina=0`. O parâmetro `tamanho` aceita de 1 a 100 e vale 20 por padrão. A resposta contém `itens`, `pagina`, `tamanho`, `totalRegistros` e `totalPaginas`.

A API responde com 400 para dados inválidos ou matrícula incompatível, 401 para requisição sem autenticação, 403 para acesso negado, 404 para plano inexistente e 409 para operação bloqueada pela situação do plano.
