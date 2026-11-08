**Área/labels:** frontend, integração. **US:** US01. **Critérios:** TA.1.1 e TA.1.2. **Depende de:** #60 (T43).

Implementar a tela real de login e integrar autenticação e consulta da sessão atual. Abranger o frontend React ativo e as chamadas das páginas legadas, preservando os fluxos existentes.

**Critérios de aceite**

- [ ] Formulário acessível valida preenchimento e apresenta envio em andamento sem submissão duplicada.
- [ ] Credenciais válidas encaminham para área interna; inválidas apresentam a mensagem genérica acordada, sem simular sucesso.
- [ ] Recarga consulta a sessão no servidor e mantém acesso somente quando ela continua válida.
- [ ] Acesso direto sem sessão conduz ao login; não basta esconder links ou confiar no guard visual para proteger dados.
- [ ] Cliente React e fetches legados utilizam o mecanismo real de autenticação/CSRF e preservam cadastro, edição e demais operações existentes.
- [ ] API não é interpretada como sucesso ao receber página HTML de login; 403 não é confundido automaticamente com sessão expirada.
- [ ] Falha de rede é diferenciada de credencial inválida e permite nova tentativa; senha não é persistida em armazenamento local.

**Validação:** login válido/inválido, recarga, acesso direto, navegação por teclado e regressão dos clientes existentes com sessão válida. **Fronteira:** logout visual em #63 (T46) e tratamento específico de expiração em #65 (T48). A base de tratamento HTTP é implementada uma só vez e reaproveitada.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
