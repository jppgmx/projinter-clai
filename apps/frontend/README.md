# CLAI — Frontend

React 19, TypeScript, Vite e Tailwind CSS, com a estilização existente preservada.

```powershell
npm install
npm run dev
```

Acesso: http://localhost:4040/. O backend deve ser iniciado separadamente com Java 21 na porta 8080. A entrada da área interna fica em `/login`. O painel usa GET /api/estudantes e GET /api/estudos-caso; falhas de conexão são exibidas sem números fictícios.

O menu contém apenas consulta/cadastro de estudantes e abertura/consulta/atualização de estudos de caso. Os formulários continuam nas páginas HTML existentes, acessadas por navegação normal, sem duplicar as regras em React. As rotas /alunos e /planos-estudos/estudos redirecionam para essas páginas; as demais telas provisórias foram removidas.

As tarefas de arquivamento/trancamento implementadas na outra pasta T11 não fazem parte do backend desta cópia. Agenda, planos de ação, avaliações, apoiadores e administração não são apresentadas como funcionalidades disponíveis.

## Login de funcionários

Use a matrícula funcional e a senha de uma conta provisionada pelo administrador. O
frontend envia o formulário a `POST /api/auth/login` e guarda apenas o JWT no
`sessionStorage`, para reutilizá-lo em recargas e na navegação entre React e
páginas HTML na mesma aba. A senha permanece apenas no formulário durante a
tentativa de login.

Na entrada da área interna, o frontend confirma o token com `GET /api/auth/me`.
O React e o legado enviam `Authorization: Bearer <token>` às rotas protegidas.
A API usa autenticação stateless e tem CSRF desativado nessa cadeia. O contrato
e o provisionamento das contas estão descritos em [Autenticação de funcionários](../../docs/t43-jwt.md).

Execute `npm test` com Node 22.12+ ou 24+ para testar o fluxo de login e o cliente
HTTP com respostas fictícias. O executor é o `node:test`, sem dependências extras.

## Logout de funcionários

O botão **Sair** envia `POST /api/auth/logout` com o Bearer da aba. O
frontend remove o token, limpa o cache do React Query e substitui a página
pelo login tanto após HTTP 204 quanto em caso de falha. Se o servidor
não confirmar o logout, o login avisa que a sessão pode continuar válida
até expirar.

O React e as páginas HTML aguardam confirmação de `GET /api/auth/me` antes
de mostrar conteúdo protegido na entrada, na restauração pelo histórico e
ao recuperar o foco. Uma resposta 401 em uma requisição protegida limpa
a sessão e o conteúdo/cache da interface e leva ao login. Respostas 403,
falhas de rede e erros do servidor preservam o token e oferecem nova
tentativa de verificação, sem mostrar conteúdo ainda não revalidado.
O botão **Sair** está nos menus React e legado e usa o mesmo fluxo de logout.

O `sessionStorage` é por aba. Sair numa aba não remove o token das outras.
Após o logout confirmado, o backend revoga o `jti` e responde 401 a
requisições protegidas nas demais abas que usam o mesmo token. A aba
revalida ao recuperar o foco e também trata o 401 durante o uso. Logins independentes têm
seus próprios identificadores de sessão. Consulte o
[contrato de logout](../../docs/t45-logout.md).

## Atualização T05 a T13 e organização do frontend

Consulte `docs/auditoria-t05-t13.md` para o resultado tarefa a tarefa. Foram acrescentadas T08 (editar estudante), T10 (laudos), T12 e T13, preservando os fluxos anteriores. O banco continua sendo o Supabase existente; nenhuma migração ou SQL remoto foi executado. As funcionalidades novas dependem das tabelas/colunas já descritas na referência.

Frontend organizado em `apps/frontend/css`, `apps/frontend/html` e `apps/frontend/js`. O código React/TypeScript permanece com seus tipos e componentes em `js/src`; a stack não foi trocada. O `index.html` permanece na raiz do frontend conforme o Vite exige. As URLs antigas `.html` continuam acessíveis por compatibilidade, e as páginas também ficam em `/html/`. Nenhum segredo foi levado ao frontend.

Execute o backend com Java 21 na porta 8080 e `npm run dev` em apps/frontend para acessar http://localhost:4040/. O menu agora inclui laudos/documentos e arquivamento/trancamento. Para editar estudante, use a consulta ou os detalhes; a matrícula é somente leitura. Na lista de estudos é possível abrir edição, documentos ou situação. Motivo e justificativa registrados aparecem ao selecionar o estudo na situação.

Para empacotar: execute `npm run build` no frontend antes de compilar/empacotar o Maven no backend. O build gera as páginas e aliases e o Maven copia dist. Reinicie backend/Vite após a atualização e atualize o navegador com Ctrl+F5. Não inicie Docker automaticamente; a receita não foi executada nesta entrega.

Em desenvolvimento, use preferencialmente o Vite com `npm run dev`. Para abrir a interface React pelo backend ou pelo Nginx, execute antes `npm run build` em `apps/frontend`.
