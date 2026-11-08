**Área/label:** backend. **US:** US01. **Critério:** TA.1.3. **Depende de:** #60 (T43).

Implementar logout real usando os mecanismos do Spring Security. Encerrar o acesso no servidor, e não apenas remover informação do navegador.

**Critérios de aceite**

- [ ] Logout invalida imediatamente a sessão ou revoga o token conforme o mecanismo definido.
- [ ] Reutilizar o identificador/token anterior em nova consulta ou escrita não permite acesso após logout.
- [ ] Contexto de autenticação e cookie de sessão, quando adotado, são tratados conforme o contrato de encerramento.
- [ ] Logout mantém as proteções de requisição pertinentes, incluindo CSRF no desenho por cookie.
- [ ] Respostas sensíveis recebem política de cache adequada para apoiar a proteção ao voltar no histórico.
- [ ] Testes verificam logout real, rejeição do acesso anterior e ausência de efeitos de escrita após encerramento.

**Fronteira:** botão, limpeza de estado frontend e retorno ao login pertencem à #63 (T46). Não confundir expiração natural de token com invalidação imediata.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
