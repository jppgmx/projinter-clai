import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { acessoNegado } from "@/services/apiError";
import { Card } from "@/components/shared/Card";
import { StateMessage } from "@/components/shared/StateMessage";
import { Button } from "@/components/ui/button";
import { peisApi } from "@/services/peisService";
import { SituacaoPei } from "@/components/peis/SecoesPei";

export function PeisListPage() {
  const [iniciais] = useSearchParams();
  const inicial = iniciais.get("matricula") || iniciais.get("nome") || "";
  const [texto, setTexto] = useState(inicial);
  const [termo, setTermo] = useState(inicial);
  const [situacao, setSituacao] = useState(iniciais.get("ativo") ?? "");
  const [pagina, irPara] = useState(() => {
    const indice = Number(iniciais.get("pagina"));
    return Number.isSafeInteger(indice) && indice > 0 ? indice : 0;
  });

  useEffect(() => {
    const busca = texto.trim();
    if (busca === termo) return;
    const timer = window.setTimeout(
      () => {
        setTermo(busca.length >= 3 ? busca : "");
        irPara(0);
      },
      busca.length >= 3 ? 300 : 0,
    );
    return () => window.clearTimeout(timer);
  }, [texto, termo]);

  const filtros = new URLSearchParams();
  const porMatricula =
    termo.length <= 30 &&
    (/\d/.test(termo) || termo === iniciais.get("matricula"));
  if (termo) filtros.set(porMatricula ? "matricula" : "nome", termo);
  if (situacao) filtros.set("ativo", situacao);
  filtros.set("pagina", String(pagina));
  const retorno = "/peis?" + filtros.toString();
  filtros.set("tamanho", "10");
  const consulta = useQuery({
    queryKey: ["peis", "lista", filtros.toString()],
    queryFn: async () => {
      const resultado = await peisApi.listar(filtros);
      if (
        resultado.totalRegistros ||
        !termo ||
        porMatricula ||
        termo.length > 30
      )
        return resultado;
      const alternativa = new URLSearchParams(filtros);
      alternativa.delete("nome");
      alternativa.set("matricula", termo);
      return peisApi.listar(alternativa);
    },
    throwOnError: (erro) => acessoNegado(erro),
  });
  const dados = consulta.data;

  return (
    <div className="clai-page @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="clai-title">Planos educacionais individualizados</h1>
        <Button variant="clai" asChild>
          <Link to="/peis/novo" state={{ retorno }}>
            <Plus aria-hidden="true" /> Novo PEI
          </Link>
        </Button>
      </div>
      <Card variant="clai" className="space-y-4 p-4">
        <div
          role="search"
          className="grid items-end gap-3 @lg:grid-cols-[2fr_1fr_auto]"
        >
          <label className="text-sm font-medium">
            Nome ou matrícula
            <input
              className="clai-field mt-1"
              type="search"
              maxLength={150}
              placeholder="Digite pelo menos 3 caracteres"
              value={texto}
              onChange={(event) => setTexto(event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Situação
            <select
              className="clai-field mt-1"
              value={situacao}
              onChange={(event) => {
                setSituacao(event.target.value);
                irPara(0);
              }}
            >
              <option value="">Todas</option>
              <option value="true">Ativo</option>
              <option value="false">Arquivado</option>
            </select>
          </label>
          <Button
            variant="clai-outline"
            onClick={() => {
              setTexto("");
              setTermo("");
              setSituacao("");
              irPara(0);
            }}
          >
            Limpar
          </Button>
        </div>
        {consulta.isPending && <StateMessage kind="loading" />}
        {consulta.isError && (
          <div>
            <StateMessage kind="error" message={consulta.error.message} />
            <Button
              variant="clai-outline"
              onClick={() => void consulta.refetch()}
            >
              Tentar novamente
            </Button>
          </div>
        )}
        {dados && !dados.itens.length && (
          <div>
            <StateMessage kind="empty" message="Nenhum PEI encontrado." />
            {pagina > 0 && (
              <Button onClick={() => irPara(0)}>
                Voltar à primeira página
              </Button>
            )}
          </div>
        )}
        {dados && dados.itens.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-lg border border-clai-divider">
              <table
                className="clai-table @max-3xl:block"
                aria-label="Planos encontrados"
              >
                <thead className="@max-3xl:sr-only">
                  <tr>
                    <th scope="col">Estudante</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Período</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody className="@max-3xl:block">
                  {dados.itens.map((pei) => (
                    <tr
                      key={pei.idPei}
                      className="@max-3xl:grid @max-3xl:grid-cols-[1fr_auto] @max-3xl:items-center @max-3xl:py-2 @max-3xl:[&>td]:py-1"
                    >
                      <td className="min-w-0 wrap-anywhere">
                        <span className="block font-semibold">
                          {pei.nomeEstudante}
                        </span>
                        <span className="text-xs text-clai-text">
                          {pei.matriculaEstudante}
                        </span>
                      </td>
                      <td className="col-span-full wrap-anywhere">
                        {pei.nomeCurso}
                      </td>
                      <td>
                        <span className="hidden @max-3xl:inline">Período </span>
                        {pei.periodoLetivo}
                      </td>
                      <td className="col-start-2 row-start-1">
                        <SituacaoPei ativo={pei.ativo} />
                      </td>
                      <td>
                        <Link
                          className="font-medium whitespace-nowrap text-clai-active hover:underline"
                          state={{ retorno }}
                          to={`/peis/${pei.idPei}`}
                        >
                          Ver PEI
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav
              aria-label="Paginação de PEIs"
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="mr-auto">
                {dados.totalRegistros}{" "}
                {dados.totalRegistros === 1 ? "plano" : "planos"}
              </span>
              <Button
                variant="clai-outline"
                disabled={!pagina}
                onClick={() => irPara(pagina - 1)}
              >
                Anterior
              </Button>
              <span>
                Página {pagina + 1} de {dados.totalPaginas}
              </span>
              <Button
                variant="clai-outline"
                disabled={pagina + 1 >= dados.totalPaginas}
                onClick={() => irPara(pagina + 1)}
              >
                Próxima
              </Button>
            </nav>
          </>
        )}
      </Card>
    </div>
  );
}
