# Logout de funcionários

A migration Flyway V2 cria `funcionario_sessao`. Cada login gera um JWT
com um `jti` único e registra a matrícula e o instante de criação antes
de devolver o token. Após validar assinatura, emissor e expiração, o
Spring Security exige uma sessão ativa para o mesmo `jti` e matrícula.
Tokens emitidos antes da V2 exigem um novo login.

`POST /api/auth/logout` recebe `Authorization: Bearer <token>`. A API
preenche `revogada_em`, limpa o contexto de autenticação da requisição
e responde HTTP 204. Novas requisições com o mesmo token recebem HTTP
401 com `{"erro":"Autenticação necessária ou token inválido."}`, mesmo
antes da expiração. Cada login tem seu próprio `jti`, então as outras
sessões do funcionário continuam válidas.

A cadeia de segurança da API usa o cabeçalho Bearer e segue sem sessão
HTTP ou cookie de autenticação. Como o navegador não anexa esse
cabeçalho automaticamente em requisições de outra origem, a configuração
de CSRF da API segue a da T43.

## Respostas HTTP

| Requisição | Condição | Status | Corpo | WWW-Authenticate | Cache-Control |
| --- | --- | --- | --- | --- | --- |
| `POST /api/auth/logout` | JWT válido com sessão ativa | 204 | Vazio | — | `no-store` explícito |
| `POST /api/auth/logout` | JWT ausente, inválido, expirado ou revogado, inclusive no logout repetido | 401 | `{"erro":"Autenticação necessária ou token inválido."}` | `Bearer` | Inclui `no-store` pela política padrão |
| `GET /api/auth/me` | JWT válido com sessão ativa | 200 | Identidade do funcionário | — | `no-store` explícito |
| `GET /api/auth/me` | JWT ausente, inválido, expirado ou revogado | 401 | `{"erro":"Autenticação necessária ou token inválido."}` | `Bearer` | Inclui `no-store` pela política padrão |

O controller define `Cache-Control: no-store` nos sucessos de login,
consulta de identidade e logout. Os 401 da tabela herdam a política
padrão do Spring Security. A diretiva `no-store` pode vir acompanhada de
outras diretivas, em qualquer ordem.

## Roteiro de revisão

1. Em `apps/backend`, rode `./mvnw -Dtest=LoginFuncionarioTests test`.
   Confira o 204, as rejeições sem token e com token inválido e o 401
   do JWT expirado em `/api/auth/me` e no logout. O caso expirado
   também verifica que o repositório não recebe a chamada de revogação.
2. Configure `CLAI_TEST_DATABASE_URL`, `CLAI_TEST_DATABASE_USERNAME` e
   `CLAI_TEST_DATABASE_PASSWORD` para o PostgreSQL de teste
   `clai_test` e rode `./mvnw -Dtest=LogoutFuncionarioPostgresTests test`.
   O teste usa um schema isolado.
3. No teste com PostgreSQL, confira que o primeiro logout persiste
   `revogada_em` para o primeiro JWT. Antes de expirar, esse JWT deve
   receber 401 na consulta de identidade, na leitura e na escrita de
   estudantes e no logout repetido. A escrita rejeitada deve deixar
   zero linhas para a matrícula fictícia.
4. Confira que o segundo JWT da mesma conta recebe 200 com `no-store`
   na consulta de identidade e 201 para o mesmo cadastro.

## Checklist do revisor

- [ ] Logout com sessão ativa retorna 204 sem corpo e com `no-store`.
- [ ] Rejeições seguem a tabela, incluindo o desafio `Bearer`.
- [ ] JWT expirado é rejeitado sem chamada de revogação.
- [ ] A sessão revogada bloqueia leitura e escrita, e a tentativa de
      cadastro deixa zero linhas.
- [ ] A segunda sessão continua válida para consulta e cadastro.
- [ ] A fixture usa um ID de curso explícito e limpa o estudante e o
      curso ao final.
- [ ] Os resultados da suíte sem banco e da integração com PostgreSQL
      foram conferidos separadamente.
