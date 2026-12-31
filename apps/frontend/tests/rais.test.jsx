import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { sessaoQueryKey } from "@/services/authService";
import { PeaDetailsPage } from "@/pages/peas/Detalhes";
import { RaiDetailsPage } from "@/pages/rais/Detalhes";
import { RaiFormPage } from "@/pages/rais/Formulario";
import { RaisListPage } from "@/pages/rais/Lista";
import { criarQueryClientTeste, renderizarComRotas } from "./test-utils";

afterEach(() => vi.restoreAllMocks());

const json = (corpo, status = 200) => Response.json(corpo, { status });
const base = { nomeEstudante: "Estudante fictício", matriculaEstudante: "TESTE", nomeCurso: "Curso", peiAtivo: true, ativo: true };
const pea = { ...base, idPea: "pea-1", idPei: "pei-1", dados: { componenteCurricular: "Matemática", semestreAno: "2026.1" } };
const grupo = { tipos: [], outros: null, comentario: null };
const rai = {
  ...base,
  idRai: "rai-1",
  idPea: "pea-1",
  idPei: "pei-1",
  componenteCurricular: "Matemática",
  semestreAno: "2026.1",
  docente: "Docente",
  peaAtivo: true,
  dados: {
    relacionamento: { ...grupo, tipos: ["AFETIVO"] },
    habilidadesCognitivas: grupo,
    habilidadesSocioemocionais: grupo,
    avancosGerais: "Avançou",
    dificuldadesAprendizagem: null,
    fatoresExternos: null,
    parecer: null,
    dataRelatorio: "2026-03-10",
    habilidadesDesenvolvidas: [
      { habilidadeDesenvolvida: "Primeira", nivelAprendizado: "BOM", observacoes: null },
      { habilidadeDesenvolvida: "Segunda", nivelAprendizado: "OTIMO", observacoes: null },
    ],
  },
};

function abrir(caminho, resposta, role = "USER") {
  const cliente = criarQueryClientTeste();
  cliente.setQueryDefaults(sessaoQueryKey, { gcTime: Infinity });
  cliente.setQueryData(sessaoQueryKey, { role });
  const api = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) =>
    resposta(String(url), init?.method ?? "GET"),
  );
  renderizarComRotas(
    [
      { path: "/peas/:id", element: <PeaDetailsPage /> },
      { path: "/rais", element: <RaisListPage /> },
      { path: "/rais/novo", element: <RaiFormPage /> },
      { path: "/rais/:id", element: <RaiDetailsPage /> },
      { path: "/rais/:id/editar", element: <RaiFormPage /> },
    ],
    [caminho],
    cliente,
  );
  const enviado = (metodo) => {
    const chamada = api.mock.calls.find(([, init]) => init?.method === metodo);
    return chamada && JSON.parse(String(chamada[1].body));
  };
  return { api, enviado };
}

const salvar = () => screen.getByRole("button", { name: "Salvar RAI" });

test("criação envia o vínculo com o PEA e a habilidade adicionada", async () => {
  const user = userEvent.setup();
  const { enviado } = abrir("/rais/novo?idPea=pea-1", (url, metodo) =>
    json(metodo === "POST" || url.includes("/rais") ? rai : pea),
  );
  await user.click(await screen.findByRole("button", { name: "Adicionar habilidade" }));
  await user.type(screen.getByLabelText("Habilidade 1 *"), "Leitura");
  await user.selectOptions(screen.getByLabelText("Nível de aprendizado 1 *"), "BOM");
  await user.click(screen.getByLabelText("Foco"));
  await user.click(salvar());
  await waitFor(() => expect(enviado("POST")).toBeDefined());
  const corpo = enviado("POST");
  expect(corpo).toMatchObject({ matriculaEstudante: "TESTE", idPea: "pea-1" });
  expect(corpo.dados.habilidadesCognitivas.tipos).toEqual(["FOCO"]);
  expect(corpo.dados.habilidadesDesenvolvidas).toEqual([
    { habilidadeDesenvolvida: "Leitura", nivelAprendizado: "BOM", observacoes: null },
  ]);
});

test("edição mantém os dados, reordena habilidades e envia só o conteúdo", async () => {
  const user = userEvent.setup();
  const { enviado } = abrir("/rais/rai-1/editar", () => json(rai));
  await screen.findByDisplayValue("Primeira");
  await user.click(screen.getAllByRole("button", { name: "Mover para cima" })[1]);
  await user.click(salvar());
  await waitFor(() => expect(enviado("PUT")).toBeDefined());
  const corpo = enviado("PUT");
  expect(corpo).not.toHaveProperty("dados");
  expect(corpo.habilidadesDesenvolvidas.map((h) => h.habilidadeDesenvolvida)).toEqual(["Segunda", "Primeira"]);
  expect(corpo.relacionamento.tipos).toEqual(["AFETIVO"]);
  expect(corpo.avancosGerais).toBe("Avançou");
  expect(corpo.dataRelatorio).toBe("2026-03-10");
});

test("Outros sem descrição e habilidade vazia bloqueiam o envio", async () => {
  const user = userEvent.setup();
  const { enviado } = abrir("/rais/rai-1/editar", () => json(rai));
  await screen.findByDisplayValue("Primeira");
  await user.click(screen.getAllByLabelText("Outros")[0]);
  await user.click(screen.getByRole("button", { name: "Adicionar habilidade" }));
  await user.click(salvar());
  expect(await screen.findByText("Descreva o aspecto ao selecionar Outros.")).toBeVisible();
  expect(screen.getAllByText("Preencha este campo.")).toHaveLength(2);
  expect(enviado("PUT")).toBeUndefined();
});

test("edição fica bloqueada com o PEA arquivado", async () => {
  abrir("/rais/rai-1/editar", () => json({ ...rai, peaAtivo: false }));
  expect(await screen.findByText("O PEA vinculado precisa estar ativo.")).toBeVisible();
  expect(salvar()).toBeDisabled();
});

test("só o administrador arquiva o RAI", async () => {
  const user = userEvent.setup();
  const { api } = abrir(
    "/rais/rai-1",
    (url, metodo) => (metodo === "DELETE" ? new Response(null, { status: 204 }) : json(rai)),
    "ADMIN",
  );
  await user.click(await screen.findByRole("button", { name: "Arquivar RAI" }));
  await user.click(await screen.findByRole("button", { name: "Confirmar" }));
  expect(await screen.findByRole("button", { name: "Reativar RAI" })).toBeVisible();
  expect(api.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(true);
});

test("usuário comum não vê arquivar", async () => {
  abrir("/rais/rai-1", () => json(rai));
  expect(await screen.findByText("Avançou")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Arquivar RAI" })).toBeNull();
});

test("lista filtra pelo PEA da URL", async () => {
  const { api } = abrir("/rais?idPea=pea-1", () =>
    json({ itens: [{ ...rai, dataRelatorio: "2026-03-10" }], totalRegistros: 1, totalPaginas: 1 }),
  );
  expect(await screen.findByText("10/03/2026")).toBeVisible();
  expect(String(api.mock.calls[0][0])).toContain("idPea=pea-1");
  expect(screen.getByRole("link", { name: "Ver RAI" })).toHaveAttribute("href", "/rais/rai-1");
});

test("detalhe do PEA oferece Novo RAI e Ver RAI", async () => {
  abrir("/peas/pea-1", () => json({ ...pea, dados: { ...pea.dados } }));
  expect(await screen.findByRole("link", { name: "Novo RAI" })).toHaveAttribute("href", "/rais/novo?idPea=pea-1");
  expect(screen.getByRole("link", { name: "Ver RAI" })).toHaveAttribute("href", "/rais?idPea=pea-1");
});
