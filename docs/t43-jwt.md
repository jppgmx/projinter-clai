# Autenticação de funcionários

`POST /api/auth/login` recebe um JSON com `matricula` e `senha`. O sucesso
retorna `token`, `tipo` (Bearer) e `expiraEmSegundos`. Credenciais inválidas
retornam HTTP 401 com `{"erro":"Credenciais inválidas."}`.

Envie o token no cabeçalho `Authorization: Bearer <token>` para acessar a API.
`GET /api/auth/me` retorna `id`, `matricula`, `papeisSetoriais` e `role`.
O token tem validade fixa de 30 minutos por padrão, configurável com
`JWT_TTL_SECONDS`. Revogação individual e renovação por atividade ficam fora
desta implementação. Mudanças na conta passam a valer nos tokens novos.
Configure `JWT_SECRET` no ambiente com pelo menos 32 bytes aleatórios em
Base64. Use uma chave distinta em cada ambiente.

## Migração e provisionamento

Em bancos já existentes com schema não vazio e sem histórico do Flyway,
o responsável pelo banco deve registrar o baseline na versão **0** no
schema da aplicação em uma operação autorizada. Em seguida o Flyway pode
aplicar a V1. A V1 pressupõe que as tabelas preexistentes da aplicação já
estejam no schema, conforme exigido pela validação do Hibernate.

O administrador insere as contas em `funcionario_conta` pelo procedimento
administrativo do banco. Informe a matrícula funcional única, o hash BCrypt
de 60 caracteres de uma senha de até 72 bytes em UTF-8, os papéis setoriais
autorizados para o funcionário e o role `USER` ou `ADMIN`. A aplicação não
oferece endpoint de cadastro. A senha em texto claro não deve ser enviada ao
banco nem registrada no procedimento de provisionamento.
