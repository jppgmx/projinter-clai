import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { sessaoQueryKey } from "@/services/authService";
import { PeaDetailsPage } from "@/pages/peas/Detalhes";
import { PeaFormPage } from "@/pages/peas/Formulario";
import { PeasListPage } from "@/pages/peas/Lista";
import { PeiDetailsPage } from "@/pages/peis/Detalhes";
import { notificar } from "@/lib/notificar";
import { criarQueryClientTeste, renderizarComRotas } from "./test-utils";

afterEach(() => vi.restoreAllMocks());

const json = (corpo, status = 200) => Response.json(corpo, { status });

const pei = {
  idPei: "pei-1",
  nomeEstudante: "Estudante fictício",
  matriculaEstudante: "TESTE",
  nomeCurso: "Curso fictício",
  periodoLetivo: "2026.1",
  ativo: true,
  dados: {
    historico: "Histórico fictício",
    necessidadesEspecificas: "Necessidades fictícias",
    conhecimentosHabilidadesInteresses: "Interesses fictícios",
    dificuldadesApresentadas: "Dificuldades fictícias",
    propostasAdaptacoes: "Propostas fictícias",
  },
};

const conteudo = {
  componenteCurricular: "Matemática",
  semestreAno: "2026.1",
  docente: "Docente fictício",
  objetivoGeral: "Objetivo fictício",
  objetivosEspecificos: "Específicos fictícios",
  conteudosProgramaticos: "Conteúdos fictícios",
  metodologia: "Metodologia fictícia",
  avaliacao: "Avaliação fictícia",
  bibliografiaBasica: "Bibliografia fictícia",
  bibliografiaComplementar: "Complementar fictícia",
  assinaturaDocente: null,
  dataAssinatura: null,
};

const pea = {
  idPea: "pea-1",
  idPei: "pei-1",
  matriculaEstudante: "TESTE",
  nomeEstudante: "Estudante fictício",
  nomeCurso: "Curso fictício",
  peiAtivo: true,
  ativo: true,
  dados: conteudo,
};

function abrir(caminho, respostas, role = "USER") {
  const cliente = criarQueryClientTeste();
  cliente.setQueryDefaults(sessaoQueryKey, { gcTime: Infinity });
  cliente.setQueryData(sessaoQueryKey, { role });
  const api = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) =>
    respostas(String(url), init?.method ?? "GET"),
  );
  const resultado = renderizarComRotas(
    [
      { path: "/peas", element: <PeasListPage /> },
      { path: "/peas/novo", element: <PeaFormPage /> },
      { path: "/peas/:id", element: <PeaDetailsPage /> },
      { path: "/peas/:id/editar", element: <PeaFormPage /> },
      { path: "/peis/:id", element: <PeiDetailsPage /> },
    ],
    [caminho],
    cliente,
  );
  return { ...resultado, api };
}

async function preencherCriacao(user) {
  for (const [campo, valor] of Object.entries(conteudo)) {
    if (valor) await user.type(document.querySelector(`[name="${campo}"]`), valor);
  }
}

test("lista mostra os PEAs do PEI pedindo o filtro idPei", async () => {
  const resumo = {
    idPea: "pea-1",
    idPei: "pei-1",
    matriculaEstudante: "TESTE",
    nomeEstudante: "Estudante fictício",
    componenteCurricular: "Matemática",
    semestreAno: "2026.1",
    docente: "Docente fictício",
    peiAtivo: true,
    ativo: true,
  };
  const { api } = abrir("/peas?idPei=pei-1", () =>
    json({ itens: [resumo], pagina: 0, tamanho: 10, totalRegistros: 1, totalPaginas: 1 }),
  );
  expect(await screen.findByText("Matemática")).toBeVisible();
  expect(String(api.mock.calls[0][0])).toContain("idPei=pei-1");
  expect(String(api.mock.calls[0][0])).toContain("tamanho=10");
});

test("criação usa matrícula e idPei do PEI e envia opcionais vazios como null", async () => {
  const user = userEvent.setup();
  const sucesso = vi.spyOn(notificar, "sucesso");
  const { api } = abrir("/peas/novo?idPei=pei-1", (url, metodo) => {
    if (metodo === "POST") return json(pea, 201);
    if (url.includes("/peis/")) return json(pei);
    return json(pea);
  });
  await screen.findByRole("button", { name: "Salvar PEA" });
  await preencherCriacao(user);
  await user.click(screen.getByRole("button", { name: "Salvar PEA" }));
  await waitFor(() => expect(sucesso).toHaveBeenCalledWith("PEA cadastrado com sucesso."));
  const post = api.mock.calls.find(([, init]) => init?.method === "POST");
  const corpo = JSON.parse(String(post[1].body));
  expect(corpo.matriculaEstudante).toBe("TESTE");
  expect(corpo.idPei).toBe("pei-1");
  expect(corpo.dados.componenteCurricular).toBe("Matemática");
  expect(corpo.dados.bibliografiaComplementar).toBe("Complementar fictícia");
  expect(corpo.dados.assinaturaDocente).toBeNull();
  expect(corpo.dados.dataAssinatura).toBeNull();
});

test("semestre fora do formato bloqueia o envio sem chamar a API", async () => {
  const user = userEvent.setup();
  const { api } = abrir("/peas/novo?idPei=pei-1", (url) => (url.includes("/peis/") ? json(pei) : json(pea)));
  await screen.findByRole("button", { name: "Salvar PEA" });
  await preencherCriacao(user);
  await user.clear(document.querySelector('[name="semestreAno"]'));
  await user.type(document.querySelector('[name="semestreAno"]'), "2026.3");
  await user.click(screen.getByRole("button", { name: "Salvar PEA" }));
  expect(await screen.findByText("Informe o semestre no formato AAAA.1 ou AAAA.2, entre 1900 e 2100.")).toBeVisible();
  expect(api.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});

test("criação fica bloqueada quando o PEI está arquivado", async () => {
  abrir("/peas/novo?idPei=pei-1", () => json({ ...pei, ativo: false }));
  expect(await screen.findByText("O PEI precisa estar ativo para criar um PEA.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Salvar PEA" })).toBeDisabled();
});

test("edição envia só o conteúdo de dados e limpa o opcional esvaziado", async () => {
  const user = userEvent.setup();
  const { api } = abrir("/peas/pea-1/editar", () => json(pea));
  await screen.findByDisplayValue("Matemática");
  await user.clear(document.querySelector('[name="bibliografiaComplementar"]'));
  await user.click(screen.getByRole("button", { name: "Salvar PEA" }));
  await waitFor(() => expect(api.mock.calls.some(([, init]) => init?.method === "PUT")).toBe(true));
  const put = api.mock.calls.find(([, init]) => init?.method === "PUT");
  const corpo = JSON.parse(String(put[1].body));
  expect(corpo).not.toHaveProperty("dados");
  expect(corpo.componenteCurricular).toBe("Matemática");
  expect(corpo.bibliografiaComplementar).toBeNull();
  expect(corpo.dataAssinatura).toBeNull();
});

test("edição mostra o bloqueio quando o PEA está arquivado", async () => {
  abrir("/peas/pea-1/editar", () => json({ ...pea, ativo: false }));
  expect(await screen.findByText("Reative o PEA antes de editá-lo.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Salvar PEA" })).toBeDisabled();
});

test("erro 409 da API vira toast e mantém o formulário preenchido", async () => {
  const user = userEvent.setup();
  const erro = vi.spyOn(notificar, "erro");
  abrir("/peas/pea-1/editar", (url, metodo) =>
    metodo === "PUT" ? json({ title: "Conflito", detail: "Operação bloqueada." }, 409) : json(pea),
  );
  await screen.findByDisplayValue("Matemática");
  await user.click(screen.getByRole("button", { name: "Salvar PEA" }));
  await waitFor(() => expect(erro).toHaveBeenCalledWith("Operação bloqueada."));
  expect(screen.getByDisplayValue("Matemática")).toBeVisible();
});

test("usuário comum não vê arquivar nem reativar o PEA", async () => {
  abrir("/peas/pea-1", () => json(pea), "USER");
  expect(await screen.findByText("Matemática")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Arquivar PEA" })).toBeNull();
});

test("administrador arquiva o PEA com confirmação", async () => {
  const user = userEvent.setup();
  const sucesso = vi.spyOn(notificar, "sucesso");
  const { api } = abrir(
    "/peas/pea-1",
    (url, metodo) => (metodo === "DELETE" ? new Response(null, { status: 204 }) : json(pea)),
    "ADMIN",
  );
  await user.click(await screen.findByRole("button", { name: "Arquivar PEA" }));
  await user.click(await screen.findByRole("button", { name: "Confirmar" }));
  await waitFor(() => expect(sucesso).toHaveBeenCalledWith("PEA arquivado."));
  expect(api.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(true);
});

test("detalhe do PEI oferece Novo PEA e Ver PEAs com o idPei", async () => {
  abrir("/peis/pei-1", () => json(pei));
  expect(await screen.findByRole("link", { name: "Novo PEA" })).toHaveAttribute("href", "/peas/novo?idPei=pei-1");
  expect(screen.getByRole("link", { name: "Ver PEAs" })).toHaveAttribute("href", "/peas?idPei=pei-1");
});
