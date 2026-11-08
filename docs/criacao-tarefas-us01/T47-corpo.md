**Área/label:** backend. **US:** US01. **Critério:** TA.1.4. **Depende de:** #60 (T43).

Controlar no servidor a validade por inatividade, segundo a definição de interação documentada, e exigir novas credenciais após 30 minutos sem atividade válida.

**Critérios de aceite**

- [ ] Sessão/token ocioso é rejeitado no servidor após atingir o prazo, mesmo se o cliente não executar temporizador.
- [ ] Atividade válida renova o prazo segundo a regra acordada; tempo desde login não substitui medição de inatividade.
- [ ] Polling/renovação automática não contornam o requisito definido de interação.
- [ ] Requisição após expiração não retorna dados protegidos nem executa escrita e responde conforme o contrato de sessão expirada.
- [ ] Autenticação posterior exige credenciais novamente; não há renovação silenciosa que anule esse aceite.
- [ ] Testes cobrem antes/depois do limite, renovação por atividade válida e tráfego automático sem aguardar 30 minutos reais em cada execução.

**Fronteira:** o backend rejeita acesso; redirecionamento da interface pertence à #65 (T48). Não exige entrega prévia da interface de logout.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
