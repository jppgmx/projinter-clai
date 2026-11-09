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
de CSRF da API segue a da T43. Login, consulta de identidade e logout
enviam `Cache-Control: no-store`. O Spring Security também aplica sua
política de cache padrão às respostas de erro da API.
