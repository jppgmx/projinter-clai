# Controle de acesso da API

O login continua em `POST /api/auth/login` com matrícula e senha. O JWT e `GET /api/auth/me` incluem o perfil (`role`), `nivelRestricao`, `autorizacaoSaude` e o nome quando disponível. Os papéis setoriais descrevem a lotação e não concedem permissões.

## Perfis e alcance

| Perfil | Estudantes acessíveis | Operações |
| --- | --- | --- |
| `ADMIN` | Todos | Gerencia contas, concede privilégios, revoga acesso e atua nos registros pedagógicos. |
| `COORDENADOR` | Todos | Gerencia vínculos, administra contas sem privilégios reservados e atua nos registros pedagógicos. |
| `CLAI_PSICOPEDAGOGO` | Todos quando não há vínculos. Com vínculos, somente os vinculados. | Atua nos registros pedagógicos. |
| `PROFESSOR` | Somente vinculados | Consulta dados pedagógicos e gerencia PEA e RAI. |
| `ALUNO_APOIADOR` | Somente vinculados | Consulta dados pedagógicos. |

A remoção do último vínculo de um profissional `CLAI_PSICOPEDAGOGO` restaura o acesso a todos os estudantes. Para suspender o acesso, desative a conta. Professor e aluno apoiador sem vínculo recebem listas vazias. O filtro vale para a contagem, paginação, busca e consulta direta por identificador.

## Níveis e saúde

- Com `ACESSO_FUNCIONAL`, professor e aluno apoiador recebem o cadastro sem contatos, nascimento ou histórico de casos. A consulta do estudo de caso mostra apenas campos pedagógicos selecionados. Nos planos de ação, a API omite os valores de comorbidades, medicação, serviços de apoio e documentos comprobatórios.
- `RESTRICAO_MODERADA` e `SUPER_RESTRICAO` permitem também gerenciar estudantes, estudos de caso, planos de ação e PEI dentro do alcance do usuário. Administração, coordenação e equipe CLAI já possuem essas permissões pelo perfil. O nível superior é reservado à concessão pela administração.
- Em PEA e RAI, o perfil define quem cadastra, edita, arquiva e reativa. O nível por si só não concede essas operações.
- Todas as rotas de `/api/estudos-caso/{id}/documentos` exigem `autorizacaoSaude` explícita, inclusive para administradores. O vínculo com o estudante continua sendo verificado. Essa autorização é específica para os documentos médicos.

## Contas

| Método e rota | Uso |
| --- | --- |
| `GET /api/usuarios` | Filtra por `busca` (nome ou matrícula) e `apenasAtivos` (padrão falso). |
| `GET /api/usuarios/{id}` | Consulta a conta sem senha ou hash. |
| `POST /api/usuarios` | Cria uma conta. Retorna 201 e o cabeçalho `Location`. |
| `PUT /api/usuarios/{id}` | Atualiza os dados e revoga as sessões existentes. A matrícula é imutável. |
| `PATCH /api/usuarios/{id}/status` | Recebe `acessoAtivo` booleano. Desativar revoga todas as sessões. |
| `DELETE /api/usuarios/{id}` | Exclui logicamente a conta, remove vínculos e revoga as sessões. A matrícula fica reservada. |
| `PATCH /api/admin/usuarios/{id}/revogar-acesso` | Desativa a conta e revoga as sessões. Apenas administradores. |

Envie `matricula`, `nome`, `role`, `nivelRestricao` e uma lista não vazia de `papeisSetoriais`. A senha é obrigatória na criação, com no mínimo 8 caracteres e no máximo 72 bytes em UTF-8. Omita `senha` na edição para preservar a atual. A conta nasce ativa salvo indicação contrária. Omitir `autorizacaoSaude` na criação ou edição equivale a falso.

O usuário não pode alterar a própria conta por essas rotas. A coordenação não pode conceder ou alterar contas com perfil administrativo, nível superior ou autorização de saúde. Reativar uma conta exige novo login.

## Vínculos

Somente a coordenação usa as rotas abaixo. O identificador do usuário é o da conta, e o identificador do estudante é a matrícula.

| Método e rota | Uso |
| --- | --- |
| `GET /api/vinculos/profissionais` | Pesquisa contas por `busca` e `apenasAtivos` (padrão verdadeiro). |
| `GET /api/vinculos` | Filtra por `usuarioId` e `matriculaEstudante`. |
| `GET /api/vinculos/profissionais/{id}` | Lista os vínculos de uma conta. |
| `GET /api/vinculos/estudantes/{matricula}` | Lista os vínculos de um estudante. |
| `POST /api/vinculos` | Recebe `usuarioId` e `matriculaEstudante`. Duplicidade retorna 409. |
| `PUT /api/vinculos/profissionais/{id}/estudantes` | Substitui os vínculos pela lista `matriculas` em uma transação. Lista vazia remove todos. |
| `DELETE /api/vinculos/{id}` | Remove o vínculo pelo ID do vínculo. |

## Histórico de alterações

O perfil `ADMIN` pode consultar a [auditoria de alterações](AUDITORIA.md) por responsável, operação, registro e período em `GET /api/admin/auditoria`.

## Atualização do banco e validação

As migrações Flyway V6 e V7 ampliam `funcionario_conta` e criam `vinculo_estudante`. Contas existentes começam ativas e sem autorização médica. A migração mantém o perfil legado `USER` com alcance global e as permissões pedagógicas anteriores. Ele não está disponível para novas contas. Revise as contas legadas e atribua perfis e vínculos antes de depender da restrição por estudante.

Com o PostgreSQL exclusivo de testes `clai_test` configurado conforme o README, execute em `apps/backend` o comando `./mvnw test`. Os testes `UsuarioAcessoTests` e `VinculoAcessoTests` cobrem contas, permissões, sessões e isolamento entre estudantes.
