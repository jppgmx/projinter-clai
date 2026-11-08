**Área/labels:** frontend, integração. **US:** US01. **Critério:** TA.1.4. **Depende de:** #61 (T44) e #64 (T47). **Coordenação:** reutilizar limpeza de dados de #63 (T46).

Tratar a resposta do servidor quando uma sessão expirar. Encaminhar o usuário ao login e exigir autenticação antes de retomar o acesso, nas interfaces React e legadas.

**Critérios de aceite**

- [ ] Na primeira requisição protegida após expiração, a interface trata a resposta e redireciona para login, informando o encerramento da sessão.
- [ ] Dados protegidos em estado/cache são limpos utilizando a base comum com #63 (T46); não criar duas implementações independentes de limpeza.
- [ ] Recarga ou acesso direto com sessão expirada também exige login.
- [ ] Requisição recusada não aparece como sucesso e nenhuma escrita é repetida automaticamente após novo login.
- [ ] Falha de rede, ausência de permissão e expiração não são confundidas.
- [ ] Requisições simultâneas recusadas não criam ciclos de redirecionamento ou mensagens repetidas.

**Validação:** expiração durante consulta/submissão, múltiplas requisições, reentrada com novas credenciais e páginas legadas. O critério não exige redirecionamento sem requisição; se desejado, temporizador local só complementa a decisão do servidor.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
