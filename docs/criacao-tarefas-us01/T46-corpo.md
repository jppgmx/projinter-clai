**Área/labels:** frontend, integração. **US:** US01. **Critério:** TA.1.3. **Depende de:** #61 (T44) e #62 (T45).

Adicionar ação de sair nas interfaces e chamar o logout do backend. Após encerramento confirmado, limpar dados protegidos da sessão na aplicação e encaminhar ao login.

**Critérios de aceite**

- [ ] A ação de sair chama a API real, trata envio e evita cliques repetidos.
- [ ] Logout confirmado limpa usuário, dados protegidos em estado/cache e encaminha ao login.
- [ ] Voltar pelo histórico, recarregar ou restaurar página preservada pelo navegador não restabelece acesso ou reapresenta dados protegidos sem revalidação.
- [ ] A solução considera React e páginas legadas; outra aba aberta não recupera dados ou operações com a sessão encerrada.
- [ ] Falha de rede não é apresentada como confirmação de invalidação no servidor; a interface mantém comportamento coerente e permite revalidar a sessão.

**Validação:** sair, voltar no navegador, recarregar, restaurar página e repetir acesso em outra aba. **Fronteira:** não prometer apagar informação já vista ou copiada pelo usuário; controlar cache/revalidação e impedir novas operações autenticadas.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
