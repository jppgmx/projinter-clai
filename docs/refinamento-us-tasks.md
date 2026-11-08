# Refinamento das USs e tarefas — CLAI

Consulta do Projects 8 atualizada em 07/11/2026: 40 cards. Base: backlog fornecido, descrições das issues e código da development auditado. Nenhuma issue criada, editada ou movimentada. As referências R abaixo são identificadores desta proposta, não números de issue ou novas tarefas Txx.

## Parecer

A decomposição é parcialmente adequada. Separar API e interface funciona bem quando cada task possui comportamento verificável, contrato, critérios do backlog e dependências. Não é necessário criar uma issue para cada classe, camada ou teste de aceite. Também não é necessário refatorar tasks já concluídas só para uniformizar títulos.

Os problemas centrais são US01 sem tasks, US03 sem autorização, US06/08/09 sem rastreabilidade própria, descrições insuficientes nas tarefas antigas e sobreposição nas US11/13. Tarefas de infraestrutura e melhorias do professor devem ser distinguidas da entrega funcional das USs.

## Avaliação por US

| US | Tasks existentes | Parecer e ajuste |
|---|---|---|
| 01 | Nenhuma | Incompleta. Acrescentar R01–R06 abaixo, incluindo Spring Security e integração com legado. |
| 02 | #6 e #7; melhorias #29/#30/#31/#57 | Boa separação backend/frontend. Completar critérios TA.2.1–2, duplicidade e consulta após salvar. #57 já tem comportamento no JS: refinar apresentação com evidência antes de desenvolver novamente. #29 continua divergente do código. |
| 03 | #8; melhorias #49/#47 | #8 junta listagem, detalhe e histórico, mas o fluxo já existe: preservar e detalhar aceite. Acrescentar R07/R08 para TA.3.2. Filtros/paginação são melhorias adicionais, não substituem confidencialidade. |
| 04 | #9 | Uma task ponta a ponta é aceitável para esse tamanho. Incluir TA.4.1–3: campos editáveis, confirmação e dados atualizados no estudo. Não criar backend/frontend retroativamente só por padrão. |
| 05 | #14; melhorias #32/#46 | Cobertura incompleta do aceite. Criar R09 para obrigatoriedade das demandas e verificar a aba/lista de estudos abertos (TA.5.2), sem confundir simples histórico com lista filtrada. #32 exige contrato de busca para não carregar a base inteira; #46 precisa especificar melhoria visual observável. |
| 06 | Nenhuma específica | Implementação existe. Criar R10 para rastrear e validar vínculo, reconsulta e conteúdo, aproveitando upload/listagem/download existentes. Criar correções somente se houver falha. |
| 07 | #15 | Task ponta a ponta aceitável. Completar aceite com reconsulta após salvar/recarregar, isolamento de estudante e bloqueios de edição. |
| 08 | Nenhuma específica | Criar R11 de rastreabilidade/validação da implementação existente: motivo, histórico, bloqueio e reabertura formal. Não reimplementar tudo. |
| 09 | Nenhuma específica | Criar R12 para resolver conflito de estados e validar justificativa e novo caso. A narrativa pede trancar arquivado; código rejeita arquivado. Não assumir regra nova sem decisão explícita. |
| 10 | #33 e #34 | Boa separação backend/frontend. Fortalecer #33 com vínculo documento-estudo, inexistente, situação bloqueada e remoção persistida; #34 com confirmação/cancelamento, atualização e recarga. Dependência #34→#33. |
| 11 | #35/#36/#37 | #35 tem título de entidade, mas corpo já inclui API completa. Renomear para registrar PA na API; incorporar validação de referência de #37 como critério/subtask, ou manter #37 com fronteira explícita se tiver entrega independente. #36 cuida do formulário integrado. |
| 12 | #58/#39 | Boa separação API/interface. Registrar TA.12.1: recarga e inclusão de novo plano atualizam listagem; estados vazio/erro. Consulta por aluno no detalhe é opcional no backlog. Tratar possível duplicata #38 antes de criar outra issue. |
| 13 | #40/#44/#41 | API e formulário bem separados. #41 é atualização decorrente da edição: pode ser aceite de #44 se a lista já existir. Só mantê-la independente se houver trabalho concreto de invalidação/refetch compartilhado. TA.13.2 exige nova consulta ao servidor, não apenas alteração local da tela. |

## Decisão de autenticação necessária

O POM atual não inclui Spring Security. A entidade Profissional tem id, nome e papelCargo; isso não constitui conta autenticável. Não presumir que cargo textual define automaticamente permissões setoriais, que matrícula de estudante é matrícula de servidor, nem que já existe tabela/coluna de senha. A fixture de teste não comprova schema de produção. Investigar metadados/documentação sem consultar registros reais e sem executar DDL no banco compartilhado.

Proposta: Spring Security com sessão HTTP mantida no servidor e cookie de identificador opaco, com atributos HttpOnly, Secure em HTTPS e política SameSite compatível. Identificador, matrícula e authorities ficam no principal associado à sessão, fornecidos pelo servidor. É uma escolha de projeto adequada ao logout imediato e à expiração ociosa, não uma implementação já autorizada/executada.

TA.1.1 diz literalmente “injeta no token de sessão” identificador, matrícula e papéis. Registrar se o aceite admite dados associados à sessão no servidor. Cookie opaco não contém essas informações como claims. Se for obrigatório token autocontido com claims, planejar JWT com revogação consultada no servidor e controle de inatividade: apagar token do navegador ou aguardar expiração não atende TA.1.3. Não acrescentar refresh token/OAuth/SSO sem necessidade definida.

TA.1.4 diz “sem interação”, não simplesmente “sem requisições”. Definir se atividade significa requisição autenticada originada pelo usuário ou interação de teclado/mouse. Polling, refetch em background e carregamento automático não podem manter sessão indefinidamente se a exigência for ausência de interação humana. A regra precisa ser fiscalizada no servidor; temporizador frontend sozinho não atende. Não prometer segurança baseada na confiabilidade de eventos informados pelo cliente.

## Novas tasks para US01

### R01 — Definir identidade, sessão e contrato de autenticação

Labels sugeridos: backend, infraestrutura. US01; habilita TA.1.1–4 e política da US03.

Entregável: decisão curta em docs, mapa do schema existente e contrato de API com payloads fictícios, erros e matriz inicial de permissões. Definir origem das contas, matrícula de servidor, senha/hash ou provedor existente, papéis setoriais e forma autorizada de provisionar o primeiro usuário. Decidir sessão opaca versus token com claims, sem criar tabelas implicitamente. Delimitar o significado de inatividade e a semântica das transições de sessão.

Aceite: identidade e papéis vêm de fonte confiável; nenhuma conta default, credencial real ou privilégio enviado pelo cliente; qualquer necessidade de schema fica documentada para autorização própria. Não incluir cadastro público ou recuperação de senha, ausentes do backlog.

### R02 — Implementar autenticação e proteção de API com Spring Security

Labels: backend. Depende de R01. TA.1.1–2.

Adicionar spring-boot-starter-security pela gestão de versões do Spring Boot e suporte oficial de testes compatível. Configurar SecurityFilterChain, autenticação real, PasswordEncoder se houver senha local, persistência correta do SecurityContext e proteção contra fixação de sessão. Não devolver entidade completa de conta, senha ou hash.

Proposta de contrato a confirmar em R01: POST /api/auth/login, GET /api/auth/me; sessão criada somente após sucesso, me devolve id/matrícula/papéis autorizados, credencial inválida sempre com mensagem genérica; API sem sessão retorna 401 JSON, permissão insuficiente retorna 403 JSON. Liberar apenas login, recursos públicos indispensáveis e fluxo de obtenção de CSRF conforme desenho. Proteger demais endpoints sem liberar /api/** para evitar adaptação do frontend.

Aceite: sucesso/erro genérico, tentativa de forjar papéis rejeitada, anônimo sem dados, senha não exposta e testes de filtros. Falhas de autenticação/autorização originadas na filter chain devem ser tratadas por entry point/access denied handler; ControllerAdvice sozinho não resolve essas falhas.

### R03 — Implementar login e restauração de sessão no frontend e legado

Labels: frontend, integração. Depende de R02 e contrato de R04; TA.1.1–2.

Substituir redirecionamento atual de /login por tela real. Consumir login e me, tratar carregamento e erro genérico, obter identidade por resposta real, proteger navegação sem confundir guard visual com autorização. Adaptar cliente React ativo e chamadas fetch legadas para cookie/CSRF e 401/403; arquivos HTML antigos continuam acessíveis conforme política escolhida.

Aceite: recarga mantém sessão válida; acesso direto sem sessão leva ao login; erro não revela usuário existente; retorno seguro apenas a caminho interno permitido. Requisição API não recebe HTML de login como se fosse JSON. Não alterar automaticamente 403 para login, pois usuário autenticado pode apenas não ter permissão.

### R04 — Implementar logout e expiração por inatividade no servidor

Labels: backend. Depende de R02. TA.1.3–4.

Usar suporte de logout do Spring Security, invalidar sessão/contexto no servidor e expirar cookie. Proposta de URI: POST /api/auth/logout, conforme R01. Implementar prazo ocioso de 30 minutos com regra definida, sem remember-me/renovação silenciosa que contorne o requisito. Manter proteção CSRF nas operações por cookie, incluindo login/logout conforme configuração. Definir headers para não armazenar respostas sensíveis.

Aceite: identificador capturado antes do logout não permite nova consulta nem escrita após logout; sessão expirada é rejeitada pelo backend mesmo com frontend alterado; teste de fronteira antes/depois de 30 minutos sem aguardar 30 minutos reais; cookies e cache tratados. Se mantido JWT, revogação e estado ocioso exigem implementação específica.

### R05 — Integrar logout, expiração e limpeza de dados nas interfaces

Labels: frontend, integração. Depende de R03/R04. TA.1.3–4.

Botão de logout real, tratamento de 401 por sessão expirada e retorno ao login; limpar dados protegidos em estado/query cache e impedir reuso de formulário/detalhe após voltar pelo histórico. Revalidar sessão ao restaurar página preservada pelo navegador e tratar múltiplas abas de forma consistente. Não armazenar token de sessão em localStorage na proposta por cookie.

Aceite: voltar/recarregar após logout não restabelece acesso a dados; nova requisição depois de inatividade exige credenciais; nenhuma repetição automática de escrita após novo login; erro de rede não é confundido com logout confirmado. Headers e revalidação reduzem exposição por cache, mas não podem desfazer informação já vista/copiada pelo usuário.

### R06 — Validar TA.1.1–4 e regressão dos fluxos protegidos

Labels: QA, integração. Depende de R02–R05. Executada por outro membro.

Registrar cenário e parecer: credencial válida/inválida, principal correto, me, acesso anônimo, logout com replay de sessão antiga, inatividade com tráfego background, cache/histórico e acesso direto a páginas legadas. Revalidar cadastro, edição, abertura, upload, mudança de situação e remoção quando houver autorização para operações de documentos em ambiente isolado com arquivos sintéticos.

Testes automatizados fazem parte de R02/R04 e não devem ser adiados para R06. Esta é a validação independente integrada. Banco apenas clai_test quando houver persistência; nenhum documento real. Usar configuração de testes de segurança de forma que haja casos reais de autenticação e filtros, não somente mocks de usuário.

## Tasks novas ou complementares das demais USs

### R07 — Aplicar autorização e projeções de dados no backend (US03 TA.3.2)

Depende da matriz R01 e autenticação R02. Labels backend.

Mapear papéis/setores a ações e campos autorizados; negar por padrão. Implementar autorização no servidor e DTO/projeção compatível com o perfil. Abranger listagem, detalhe, histórico e endpoints de visualizar/download de laudos: retirar link ou esconder coluna não basta. Perfis não podem fornecer authorities na requisição. Testar cada perfil, ausência de dados vedados e acesso direto por URL/ID. Não inventar limitação por setor sem regra de negócio explicitada.

### R08 — Adequar visualização às permissões reais (US03 TA.3.2)

Depende de R07 e infraestrutura frontend R03. Labels frontend, integração.

Renderizar somente campos/ações autorizados, tratar 403 e validar que respostas de rede não contêm informações vedadas. A ocultação deve decorrer de política/dados reais, sem roles simuladas. Cobrir estudantes, histórico e acesso aos anexos. TA.3.1 continua obrigatório dentro do perfil permitido.

### R09 — Corrigir validação das demandas na abertura (US05 TA.5.1)

Backend e frontend em uma task pequena, com testes pertinentes. Exigir os três campos no DTO e formulário; manter validação da origem e Outro. Como o DTO de abertura é reutilizado na atualização, definir tratamento de registros antigos com demandas vazias para não criar bloqueios inesperados de US07. Verificar TA.5.2–3 na mesma regressão sem criar outro fluxo.

### R10 — Rastrear e validar anexação já existente (US06 TA.6.1–3)

Task de QA/integração com referência aos arquivos e commits existentes. Validar vínculo correto, persistência na reconsulta e bytes do arquivo sintético. Não marcar Done só porque existe código; não enviar/anexar arquivo sem autorização específica para a execução. Se falhar, criar correção limitada à falha.

### R11 — Rastrear e validar arquivamento já existente (US08 TA.8.1–3)

Motivo obrigatório, situação alterada, dados/histórico consultáveis e edição rejeitada pelo backend até reabertura formal. Confirmar schema suportado e persistência em teste isolado; corrigir apenas falhas encontradas. O código atual de desarquivamento remove motivo/data atuais; esclarecer caso seja requerida trilha de todas as transições.

### R12 — Alinhar e validar trancamento e retorno (US09 TA.9.1–2)

Registrar decisão sobre trancar estudo arquivado e o significado de reabrir versus criar novo. Hoje serviço/SQL rejeitam arquivado. Implementar a regra acordada e testar justificativa persistida, situação coerente e novo estudo para a mesma matrícula sem perder histórico anterior. TA.9.2 permite reabrir OU iniciar novo: não criar ambas as funcionalidades sem necessidade.

## Refinamento das tasks de plano de ação

- #35: título sugerido “Registrar plano de ação na API com validação e persistência”. Aceite TA.11.1–3: campos obrigatórios definidos a partir de documentação/schema, datas tipadas, estudo existente, coerência estudante-estudo, transação e ausência de gravação quando inválido. Entidade é parte da implementação.
- #37: incorporar a validação de existência à #35, ou manter como subtask claramente dependente; não executar duas implementações da mesma regra. Não fechar nem apagar issue automaticamente.
- #36: “Criar formulário de registro de plano de ação integrado à API”. Campo de estudante deve corresponder ao estudo escolhido; feedback por campo, sucesso/erro e consulta após salvar. Interface não pode aprovar referência que backend rejeita.
- #58: listar/detalhar PA com associação a estudo/estudante, inexistente e resposta vazia definidos, sem conteúdo médico. Base para #39 e carregamento inicial de #44.
- #39: listagem/detalhe reais com vazio/erro; recarga após registro e atualização da página conforme TA.12.1. Visualização no cadastro de estudante é opcional.
- #40: editar na API com campos permitidos, obrigatórios do estado resultante, datas, referência válida e rejeição de inexistente sem criar novo PA. Estabelecer vínculo editável ou imutável explicitamente. TA.13.2 verificado com nova leitura do banco.
- #44: carregar PA existente via #58, editar via #40 e atualizar listagem/detalhe após sucesso, mantendo erros sem falso sucesso.
- #41: absorver em #44 se for somente refetch após edição; manter independente apenas se houver escopo compartilhado concreto. Não perder TA.13.1 ao consolidar.

## Dependências e critérios de pronto

US01: R01 → R02 → R03; R02 → R04; R03+R04 → R05 → R06. R03 e R04 podem evoluir após contrato acordado; proteção e adaptação dos clientes precisam de entrega coordenada para não liberar endpoints como solução provisória. US03: R01+R02 → R07 → R08. Autorização das demais operações deve ser incluída na matriz e nas tasks funcionais respectivas.

PA: #35 (incluindo #37) → #36 e #58 → #39; #35+#58 → #40 → #44 (incluindo #41 se cabível). #44 precisa também da consulta inicial por #58. A integração de listagem depende de #39.

Não criar task isolada por TA quando o critério pertence ao mesmo comportamento. Toda task deve informar US/TA, escopo observável, dependências por número real, contrato, testes pertinentes e resultado verificável. Só registrar Ready com responsável e Estimate/Start date/Target date; horas são diferentes de Story Points. Não inventar horas nem atribuir responsável nesta proposta. US10–13 ainda carecem de prioridade/Story Points no backlog, a definir pela equipe.

Provisionamento de contas e matriz de permissões são pré-requisitos de US01/US03, mas cadastro público, recuperação de senha, MFA e SSO não foram solicitados. Não ampliar o produto implicitamente. Se a origem das credenciais exigir schema novo, obter autorização antes de qualquer migração no banco compartilhado.

## Referências técnicas e limites

- https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html
- https://docs.spring.io/spring-security/reference/servlet/authentication/logout.html
- https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html

A documentação confirma suporte a contexto/sessão, logout que invalida sessão e proteção CSRF para métodos de escrita. O desenho de autorização, contrato de token e definição de atividade continuam decisões do projeto, não consequências automáticas da biblioteca. Esta revisão não implementa autenticação nem executa testes: entrega um refinamento concreto das tasks para revisão e posterior aplicação no quadro.
