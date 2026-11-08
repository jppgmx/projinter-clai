# Proposta de tasks — US01: Autenticar usuário

Data: 08/11/2026. Fonte: `/home/jp/Downloads/CLAI - Backlog.md`, US01, TA.1.1–TA.1.4. Conferidos os títulos das issues e cards atuais: maior prefixo TXX encontrado é T42. T43–T48 são números propostos, não reservados e não são IDs de issues; conferir novamente antes de criar os cards. Nenhuma issue criada nesta etapa.

Esta proposta detalha a divisão específica de implementação da US01 em seis tasks: três backend e três frontend. Substitui, para esta finalidade, o esboço R01–R06 do refinamento inicial. Testes pertencem a cada entrega; o parecer independente de outro membro continua necessário para Done.

## Premissas a definir antes de Ready

- **Contas reais:** confirmar origem de credenciais, matrícula de servidor, identificador e papéis setoriais. O modelo Profissional atual não constitui conta autenticável completa; não usar matrícula de estudante como identidade do funcionário nem cargo textual como permissão sem mapeamento definido.
- **Token/sessão:** documentar a interpretação de TA.1.1. Sessão HTTP com identificador opaco e principal no servidor é uma opção recomendada para esta aplicação, mas o cookie não contém claims. Se o aceite exigir dados literalmente dentro de um token autocontido, definir solução que também permita revogação imediata e controle de inatividade no servidor. Não impor JWT sem essa decisão nem alterar o texto do backlog silenciosamente.
- **Inatividade:** definir quais interações renovam o prazo. Polling e requisições automáticas não devem manter sessão ativa indefinidamente quando a exigência é ausência de interação do usuário. Expirar 30 minutos após o login, independentemente da atividade, não é o mesmo requisito.
- **Contratos:** definir entrada/saída de login, consulta da sessão atual, logout e resposta de sessão ausente/expirada. Nomes sugeridos, ainda não existentes: POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout. API devolve erro JSON; a interface faz o redirecionamento. Navegação direta em página protegida deve seguir política compatível.
- **Schema:** reaproveitar estrutura existente ou documentar a necessidade de alteração. Não criar tabelas/colunas implicitamente nem executar migrações no banco compartilhado. Definir provisionamento autorizado da primeira conta, sem senha default versionada.

## T43: Implementar autenticação de usuários com Spring Security no backend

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

## T44: Criar tela de login e integrar a autenticação no frontend

**Área/labels:** frontend, integração. **US:** US01. **Critérios:** TA.1.1 e TA.1.2. **Depende de:** T43.

Implementar a tela real de login e integrar autenticação e consulta da sessão atual. Abranger o frontend React ativo e as chamadas das páginas legadas, preservando os fluxos existentes.

**Critérios de aceite**

- [ ] Formulário acessível valida preenchimento e apresenta envio em andamento sem submissão duplicada.
- [ ] Credenciais válidas encaminham para área interna; inválidas apresentam a mensagem genérica acordada, sem simular sucesso.
- [ ] Recarga consulta a sessão no servidor e mantém acesso somente quando ela continua válida.
- [ ] Acesso direto sem sessão conduz ao login; não basta esconder links ou confiar no guard visual para proteger dados.
- [ ] Cliente React e fetches legados utilizam o mecanismo real de autenticação/CSRF e preservam cadastro, edição e demais operações existentes.
- [ ] API não é interpretada como sucesso ao receber página HTML de login; 403 não é confundido automaticamente com sessão expirada.
- [ ] Falha de rede é diferenciada de credencial inválida e permite nova tentativa; senha não é persistida em armazenamento local.

**Validação:** login válido/inválido, recarga, acesso direto, navegação por teclado e regressão dos clientes existentes com sessão válida. **Fronteira:** logout visual em T46 e tratamento específico de expiração em T48. A base de tratamento HTTP é implementada uma só vez e reaproveitada.

## T45: Implementar logout com invalidação da sessão no backend

**Área/label:** backend. **US:** US01. **Critério:** TA.1.3. **Depende de:** T43.

Implementar logout real usando os mecanismos do Spring Security. Encerrar o acesso no servidor, e não apenas remover informação do navegador.

**Critérios de aceite**

- [ ] Logout invalida imediatamente a sessão ou revoga o token conforme o mecanismo definido.
- [ ] Reutilizar o identificador/token anterior em nova consulta ou escrita não permite acesso após logout.
- [ ] Contexto de autenticação e cookie de sessão, quando adotado, são tratados conforme o contrato de encerramento.
- [ ] Logout mantém as proteções de requisição pertinentes, incluindo CSRF no desenho por cookie.
- [ ] Respostas sensíveis recebem política de cache adequada para apoiar a proteção ao voltar no histórico.
- [ ] Testes verificam logout real, rejeição do acesso anterior e ausência de efeitos de escrita após encerramento.

**Fronteira:** botão, limpeza de estado frontend e retorno ao login pertencem à T46. Não confundir expiração natural de token com invalidação imediata.

## T46: Integrar logout e limpar dados da sessão no frontend

**Área/labels:** frontend, integração. **US:** US01. **Critério:** TA.1.3. **Depende de:** T44 e T45.

Adicionar ação de sair nas interfaces e chamar o logout do backend. Após encerramento confirmado, limpar dados protegidos da sessão na aplicação e encaminhar ao login.

**Critérios de aceite**

- [ ] A ação de sair chama a API real, trata envio e evita cliques repetidos.
- [ ] Logout confirmado limpa usuário, dados protegidos em estado/cache e encaminha ao login.
- [ ] Voltar pelo histórico, recarregar ou restaurar página preservada pelo navegador não restabelece acesso ou reapresenta dados protegidos sem revalidação.
- [ ] A solução considera React e páginas legadas; outra aba aberta não recupera dados ou operações com a sessão encerrada.
- [ ] Falha de rede não é apresentada como confirmação de invalidação no servidor; a interface mantém comportamento coerente e permite revalidar a sessão.

**Validação:** sair, voltar no navegador, recarregar, restaurar página e repetir acesso em outra aba. **Fronteira:** não prometer apagar informação já vista ou copiada pelo usuário; controlar cache/revalidação e impedir novas operações autenticadas.

## T47: Expirar a sessão após 30 minutos de inatividade no backend

**Área/label:** backend. **US:** US01. **Critério:** TA.1.4. **Depende de:** T43.

Controlar no servidor a validade por inatividade, segundo a definição de interação documentada, e exigir novas credenciais após 30 minutos sem atividade válida.

**Critérios de aceite**

- [ ] Sessão/token ocioso é rejeitado no servidor após atingir o prazo, mesmo se o cliente não executar temporizador.
- [ ] Atividade válida renova o prazo segundo a regra acordada; tempo desde login não substitui medição de inatividade.
- [ ] Polling/renovação automática não contornam o requisito definido de interação.
- [ ] Requisição após expiração não retorna dados protegidos nem executa escrita e responde conforme o contrato de sessão expirada.
- [ ] Autenticação posterior exige credenciais novamente; não há renovação silenciosa que anule esse aceite.
- [ ] Testes cobrem antes/depois do limite, renovação por atividade válida e tráfego automático sem aguardar 30 minutos reais em cada execução.

**Fronteira:** o backend rejeita acesso; redirecionamento da interface pertence à T48. Não exige entrega prévia da interface de logout.

## T48: Tratar sessão expirada e redirecionar para login no frontend

**Área/labels:** frontend, integração. **US:** US01. **Critério:** TA.1.4. **Depende de:** T44 e T47. **Coordenação:** reutilizar limpeza de dados de T46.

Tratar a resposta do servidor quando uma sessão expirar. Encaminhar o usuário ao login e exigir autenticação antes de retomar o acesso, nas interfaces React e legadas.

**Critérios de aceite**

- [ ] Na primeira requisição protegida após expiração, a interface trata a resposta e redireciona para login, informando o encerramento da sessão.
- [ ] Dados protegidos em estado/cache são limpos utilizando a base comum com T46; não criar duas implementações independentes de limpeza.
- [ ] Recarga ou acesso direto com sessão expirada também exige login.
- [ ] Requisição recusada não aparece como sucesso e nenhuma escrita é repetida automaticamente após novo login.
- [ ] Falha de rede, ausência de permissão e expiração não são confundidas.
- [ ] Requisições simultâneas recusadas não criam ciclos de redirecionamento ou mensagens repetidas.

**Validação:** expiração durante consulta/submissão, múltiplas requisições, reentrada com novas credenciais e páginas legadas. O critério não exige redirecionamento sem requisição; se desejado, temporizador local só complementa a decisão do servidor.

## Cobertura e sequência

| Critério | Backend | Frontend |
|---|---|---|
| TA.1.1 — autenticação e identidade/papéis | T43 | T44 |
| TA.1.2 — erro genérico | T43 | T44 |
| TA.1.3 — logout e acesso após encerramento | T45 | T46 |
| TA.1.4 — inatividade de 30 minutos | T47 | T48 |

Sequência: contrato e identidade → T43 → T44; T43 → T45 → T46; T43 → T47 → T48. T46 depende também de T44; T48 depende de T44 e coordena a limpeza com T46. Implementação e ativação da proteção devem ser coordenadas com a adaptação dos clientes; não liberar indiscriminadamente APIs para contornar incompatibilidades temporárias.

Todas as novas issues devem relacionar US01. Criar inicialmente em Backlog, sem atribuir responsáveis ou horas fictícias. Prefixos TXX são diferentes dos números de issue: branches e vínculos usarão os números reais quando existirem. Os 3 Story Points da US01 não são 3 horas e não devem ser distribuídos automaticamente pelas tasks. Recomenda-se reestimar a história depois de confirmar identidade/sessão e o esforço de adaptação do legado.

Não acrescentar cadastro público, recuperação de senha, MFA, SSO ou gestão de perfis ao escopo desta US sem requisito. O mapeamento de papéis da identidade pertence à T43; restrição de dados por perfil da US03 permanece uma entrega própria. Não modificar as tasks antigas de infraestrutura, #51 ou #54/#56 para absorver login. Tratar erros dos filtros de segurança na configuração apropriada, preservando o contrato dos handlers existentes.

## Base técnica e limites desta proposta

Spring Security oferece mecanismos para persistir contexto de autenticação, invalidar sessão no logout e proteger requisições contra CSRF. A escolha de sessão, o contrato e as regras de atividade continuam decisões do projeto. Referências consultadas:

- https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html
- https://docs.spring.io/spring-security/reference/servlet/authentication/logout.html
- https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html

Esta é uma proposta documental. Não implementa login, não altera schema, não cria cards e não executa testes da aplicação. A validação independente por outro membro e seu parecer são exigidos na conclusão das entregas.

## Aplicação autorizada

Após aprovação do usuário, as seis tasks foram criadas como issues e adicionadas ao Backlog do Projects 8, relacionadas à US01. O registro completo está em [criacao-tarefas-us01/README.md](criacao-tarefas-us01/README.md). A proposta acima é preservada como referência da decisão; os números TXX propostos agora correspondem às issues abaixo.

| Task | Issue |
|---|---|
| T43 | [#60](https://github.com/jppgmx/projinter-clai/issues/60) |
| T44 | [#61](https://github.com/jppgmx/projinter-clai/issues/61) |
| T45 | [#62](https://github.com/jppgmx/projinter-clai/issues/62) |
| T46 | [#63](https://github.com/jppgmx/projinter-clai/issues/63) |
| T47 | [#64](https://github.com/jppgmx/projinter-clai/issues/64) |
| T48 | [#65](https://github.com/jppgmx/projinter-clai/issues/65) |
