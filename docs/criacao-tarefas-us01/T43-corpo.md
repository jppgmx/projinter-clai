**Área/label:** backend. **US:** US01. **Critérios:** TA.1.1 e TA.1.2.

Implementar autenticação real de funcionários com Spring Security, utilizando a origem de credenciais e os contratos definidos. Estabelecer a sessão autenticada e disponibilizar a consulta da identidade atual para o frontend.

**Critérios de aceite**

- [ ] Credenciais válidas autenticam o usuário e associam identificador, matrícula e papéis setoriais autorizados à sessão/token conforme a decisão documentada.
- [ ] Identidade e papéis são obtidos de fonte confiável no servidor, nunca aceitos como privilégios enviados pelo cliente.
- [ ] Credenciais inválidas retornam mensagem genérica, sem distinguir usuário inexistente de senha incorreta.
- [ ] Credenciais locais, se adotadas, são verificadas com hash adequado; senha/hash e token não aparecem em logs ou respostas de identidade.
- [ ] A configuração Spring Security protege as APIs existentes contra acesso anônimo, permitindo somente recursos públicos explicitamente necessários.
- [ ] O frontend pode consultar a sessão válida após recarga; proteção contra fixação e persistência do contexto seguem o mecanismo escolhido.
- [ ] Erros de autenticação da cadeia de segurança seguem o contrato JSON; não depender somente de ControllerAdvice para falhas nos filtros.
- [ ] Se a autenticação usar cookie enviado automaticamente, manter proteção CSRF e disponibilizar o mecanismo de token necessário aos clientes; não desabilitar globalmente para contornar falhas nos formulários.
- [ ] Testes cobrem credenciais válidas/inválidas, identidade/papéis, persistência da sessão e acesso anônimo sem dados.

**Dependências:** premissas de identidade, schema e sessão confirmadas. **Fronteira:** não inclui formulário, logout ou timeout; autorização detalhada por perfil/campo de TA.3.2 pertence à US03.


**Premissas a confirmar antes de Ready**

- **Contas reais:** confirmar origem de credenciais, matrícula de servidor, identificador e papéis setoriais. O modelo Profissional atual não constitui conta autenticável completa; não usar matrícula de estudante como identidade do funcionário nem cargo textual como permissão sem mapeamento definido.
- **Token/sessão:** documentar a interpretação de TA.1.1. Sessão HTTP com identificador opaco e principal no servidor é uma opção recomendada para esta aplicação, mas o cookie não contém claims. Se o aceite exigir dados literalmente dentro de um token autocontido, definir solução que também permita revogação imediata e controle de inatividade no servidor. Não impor JWT sem essa decisão nem alterar o texto do backlog silenciosamente.
- **Inatividade:** definir quais interações renovam o prazo. Polling e requisições automáticas não devem manter sessão ativa indefinidamente quando a exigência é ausência de interação do usuário. Expirar 30 minutos após o login, independentemente da atividade, não é o mesmo requisito.
- **Contratos:** definir entrada/saída de login, consulta da sessão atual, logout e resposta de sessão ausente/expirada. Nomes sugeridos, ainda não existentes: POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout. API devolve erro JSON; a interface faz o redirecionamento. Navegação direta em página protegida deve seguir política compatível.
- **Schema:** reaproveitar estrutura existente ou documentar a necessidade de alteração. Não criar tabelas/colunas implicitamente nem executar migrações no banco compartilhado. Definir provisionamento autorizado da primeira conta, sem senha default versionada.


**Conclusão:** testes pertinentes fazem parte desta entrega. Antes de Done, outro membro deve validar o fluxo e registrar o parecer na issue, conforme o processo do projeto. Usar somente dados fictícios e ambiente de testes isolado.
