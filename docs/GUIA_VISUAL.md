# Guia visual da repaginação do frontend

Issue: #84 (T52). Documento de decisões visuais, sem alteração de código.

> Itens marcados como **A DEFINIR** dependem das telas de referência, que ficam guardadas localmente (fora do repositório). Itens marcados como **NÃO VERIFICADO** não foram confirmados no navegador.

## 1. Objetivo e princípios

Repaginar o frontend do CLAI em passos pequenos, preservando rotas, contratos da API, mensagens e testes existentes.

- **Simples:** poucas variações de componente, hierarquia clara, foco em ler e preencher.
- **Previsível:** navegação por páginas, menu lateral fixo, tabelas e formulários tradicionais, cartões simples.
- **Sem novos recursos dinâmicos:** nada de animações, atualização em tempo real, arrastar e soltar, painéis que se reorganizam ou estado complexo no navegador.
- **Acessível:** contraste adequado, foco visível por teclado, rótulos em todos os campos, não depender só da cor para indicar estado.
- **Mesma stack:** React, Vite, TypeScript, Tailwind 4 e shadcn/ui.

Nota de segurança: esconder telas no frontend não protege dados. A autorização precisa existir no backend em cada requisição.

## 2. Referências

Telas de referência guardadas localmente, fora do repositório e sem dados pessoais. Este guia descreve em palavras o que se quer aproveitar (organização e hierarquia), sem reproduzir marcas, textos ou imagens institucionais.

| Tela de referência | O que observar | Descrição |
| --- | --- | --- |
| Login | Estrutura do formulário | A DEFINIR |
| Página inicial | Organização dos blocos | A DEFINIR |
| Menu lateral aberto | Agrupamento e hierarquia dos itens | A DEFINIR |
| Lista com filtros e tabela | Posição dos filtros, colunas, ações por linha | A DEFINIR |
| Detalhe com abas | Divisão do conteúdo em abas | A DEFINIR |
| Formulário | Agrupamento de campos, botões, mensagens | A DEFINIR |
| Mensagens de erro ou sucesso | Posição e destaque | A DEFINIR |

## 3. Layout

Estrutura prevista para as telas autenticadas:

- **Menu lateral fixo** à esquerda, com itens agrupados (hoje: `sidebar.tsx`, `sidebar-group.tsx`, `nav-items.ts`).
- **Cabeçalho** simples no topo da área de conteúdo, com o nome da página e a ação de Sair.
- **Migalhas de pão** (caminho da página) acima do título, nas telas de detalhe e edição.
- **Área de conteúdo** com largura máxima definida e espaçamento constante.
- **Rodapé** discreto, se necessário.
- Tela de login fora do layout autenticado, como hoje (`/login`).

Comportamento em telas pequenas (menu recolhido): A DEFINIR.

## 4. Tokens visuais

Os valores exatos saem das referências. Regras já decididas:

| Token | Regra | Valor |
| --- | --- | --- |
| Cor primária | Uma única cor de destaque para ações principais | A DEFINIR |
| Fundo | Claro e neutro | A DEFINIR |
| Texto | Contraste mínimo de 4,5:1 sobre o fundo (WCAG AA) | A DEFINIR |
| Bordas | Neutras e discretas | A DEFINIR |
| Sucesso, erro, aviso | Sempre com texto ou ícone, não só cor | A DEFINIR |
| Tipografia | Uma família sem serifa, poucos tamanhos (corpo, subtítulo, título) | A DEFINIR |
| Espaçamento | Escala única do Tailwind, usada de forma consistente | A DEFINIR |
| Raio de borda | Um único valor para campos, botões e cartões | A DEFINIR |

Conferir o contraste de cada par de cores com uma ferramenta antes de fechar a paleta.

## 5. Componentes shadcn/ui

O que existe hoje em `apps/frontend/src/shared/components`: `card.tsx`, `logo.tsx`, `state-message.tsx`, `status-badge.tsx`. O `Button` do shadcn entra com o PR #83 (T51). NÃO VERIFICADO se o #83 já foi mesclado na `development`.

| Componente | Uso | Situação |
| --- | --- | --- |
| Button | Ações principais e secundárias | Chega com o PR #83 |
| Input / Label | Campos de texto de todos os formulários | A adicionar |
| Select | Campos de seleção (ex.: situação) | A adicionar |
| Table | Listas de estudantes e estudos | A adicionar |
| Card | Blocos do painel e do detalhe | Já existe um `card.tsx` próprio; decidir se migra |
| Tabs | Detalhe com abas | A adicionar |
| Alert | Mensagens de erro e sucesso em formulários | A adicionar |
| Dialog / AlertDialog | Confirmações (ex.: antes de excluir) | A adicionar |
| Badge | Situação do estudo | Já existe `status-badge.tsx`; decidir se migra |
| Breadcrumb | Migalhas de pão | A adicionar |

Também já existem `estudos-caso-table.tsx` e `form-controls.tsx` (em `features/estudos-caso/components`) e `sidebar-group.tsx` (grupos expansíveis do menu, hoje sem uso: todos os itens são links diretos).

Cada componente novo entra junto da issue que o usa, não todos de uma vez.

## 6. Mapa de telas

Rotas lidas em `apps/frontend/src/app/router.tsx`.

| Rota atual | Tela | Mudanças previstas |
| --- | --- | --- |
| `/login` | Login | Formulário no estilo do guia, mantendo o fluxo atual |
| `/` | Painel | Cartões simples com atalhos |
| `/estudantes` | Lista de estudantes | Tabela e ações por linha |
| `/estudantes/novo` | Cadastro de estudante | Formulário padronizado |
| `/estudantes/:matricula` | Detalhe do estudante | Detalhe com migalhas de pão |
| `/estudantes/:matricula/editar` | Edição de estudante | Formulário padronizado |
| `/estudos-caso` | Lista de estudos | Tabela (hoje usa `EstudosCasoEditPage`, NÃO VERIFICADO) |
| `/estudos-caso/novo` | Abertura de estudo | Formulário padronizado |
| `/estudos-caso/:id` | Detalhe/edição do estudo | Detalhe com abas |
| `/estudos-caso/:id/documentos` | Documentos do estudo | Tabela de documentos |
| `/estudos-caso/:id/situacao` | Situação do estudo | Formulário e badge de situação |

Rotas auxiliares que não mudam de visual: `/estudos-caso/documentos` e `/estudos-caso/situacao` (sem `:id`), os redirecionamentos `/alunos` e `/planos-estudos/estudos`, e a página "Página não encontrada" (`*`).

## 7. Estados

Todas as telas com dados precisam tratar:

- **Carregando:** mensagem curta e discreta, sem animação elaborada.
- **Vazio:** texto explicando que não há registros e, quando fizer sentido, o botão para criar.
- **Erro:** mensagem em linguagem simples, com opção de tentar de novo.
- **Sessão expirada:** aviso claro e redirecionamento para `/login`.

Já existem `StateMessage`, `Card` e `StatusBadge` em `shared/components`; o primeiro passo é reaproveitá-los. Texto exato de cada mensagem: A DEFINIR.

## 8. O que não será copiado

- Logotipos, brasões e identidade visual de outras instituições.
- Textos institucionais.
- Imagens e ícones proprietários.
- Dados pessoais de qualquer origem. Imagens de referência ficam fora do repositório.

## 9. Ordem sugerida das próximas issues

Plano levantado por leitura do código atual (sem execução). Caminhos relativos a `apps/frontend/src`.

1. **Integrar a base shadcn/ui.** Depende do PR #83 (T51), que já traz a configuração e o `Button`. Não refazer; só incorporar depois do merge.
2. **Repaginar a navegação autenticada.** Menu fixo no desktop, navegação compacta em telas estreitas, cabeçalho e migalhas de pão derivadas da rota. Arquivos: `app/layout/*` e novos `app-header.tsx` e `breadcrumbs.tsx`.
3. **Padronizar cartões e cabeçalhos no início.** Novo `shared/components/page-header.tsx`; ajustes em `card.tsx`, painel e página de endereço indisponível.
4. **Padronizar as tabelas de consulta.** Novo `shared/components/ui/table.tsx`, aplicado a estudantes, estudos e documentos (só apresentação).
5. **Repaginar cadastro, edição e detalhes de estudante.** Campos compartilhados (`form-field.tsx`, `estudante-form-fields.tsx`).
6. **Repaginar abertura e edição de estudos de caso.** Ajustar `form-controls.tsx`, mantendo controles nativos.
7. **Repaginar documentos e situação.** Formulários, confirmações e estados bloqueados.
8. **Alinhar a tela de login.** Mesmos controles, espaçamento e foco, fora do layout autenticado.

Em cada issue: preservar rotas, payloads, mensagens e testes (`apps/frontend/tests/auth.test.tsx`, `estudantes.test.tsx`, `estudos-caso.test.tsx`); rodar `npm run lint`, `npm test` e `npm run build`; conferir as telas no navegador.

## 10. Pontos em aberto

- Valores de cores, tipografia e espaçamento (dependem das referências).
- Comportamento do menu lateral em telas pequenas.
- Migrar `card.tsx` e `status-badge.tsx` para shadcn/ui ou manter os próprios.
- Confirmar com o professor o que pode ser reaproveitado das referências.
- Confirmar se o PR #83 já foi mesclado e se há `cn` duplicado (`shared/utils.ts` e `shared/utils/`).
- Prazo e quantas pessoas trabalham no frontend.
- Origem do worktree usada na análise (aparecia com HEAD destacado): NÃO VERIFICADO.
- Resultado de lint, testes e build, e comportamento no navegador: NÃO VERIFICADO.

## 11. Decisões da T58

- O login mantém o rótulo “Matrícula” e a orientação para procurar o administrador para redefinir a senha.
- Os filtros extras, incluindo a busca por número do estudo, ficam para a [issue #96](https://github.com/jppgmx/projinter-clai/issues/96).
- O painel mantém a seleção atual de estudos para a prévia e o comportamento atual do indicador por situação. O critério para chamar os estudos de “recentes” e a definição do indicador ficam pendentes.
- Menu e sino mantêm o comportamento atual.
- Foco, erro, carregamento e vazio usam a paleta atual como base e ficam pendentes de revisão visual.
