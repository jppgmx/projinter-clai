import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card } from "@/components/shared/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { StateMessage } from "@/components/shared/StateMessage";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { acessoNegado } from "@/services/apiError";
import { peasApi } from "@/services/peasService";

const semFiltro = { busca: "", componente: "", ativo: "" };

function lerFiltro(parametros) {
  return {
    busca: parametros.get("busca") ?? "",
    componente: parametros.get("componente") ?? "",
    ativo: parametros.get("ativo") ?? "",
  };
}

export function PeasListPage() {
  const [parametros] = useSearchParams();
  const idPei = parametros.get("idPei") ?? "";
  const [rascunho, setRascunho] = useState(() => lerFiltro(parametros));
  const [filtro, setFiltro] = useState(() => lerFiltro(parametros));
  const [pagina, irPara] = useState(() => {
    const indice = Number(parametros.get("pagina"));
    return Number.isSafeInteger(indice) && indice > 0 ? indice : 0;
  });

  const busca = filtro.busca.trim();
  const componente = filtro.componente.trim();
  const filtros = new URLSearchParams();
  if (busca) filtros.set(/\d/.test(busca) ? "matricula" : "nome", busca);
  if (componente) filtros.set("componenteCurricular", componente);
  if (filtro.ativo) filtros.set("ativo", filtro.ativo);
  if (idPei) filtros.set("idPei", idPei);
  filtros.set("pagina", String(pagina));
  const retorno =
    "/peas?" +
    new URLSearchParams(
      Object.entries({ busca, componente, ativo: filtro.ativo, idPei, pagina: String(pagina) }).filter(
        ([, valor]) => valor,
      ),
    ).toString();
  filtros.set("tamanho", "10");

  const consulta = useQuery({
    queryKey: ["peas", "lista", filtros.toString()],
    queryFn: () => peasApi.listar(filtros),
    throwOnError: (erro) => acessoNegado(erro),
  });
  const dados = consulta.data;
  const alterar = (campo) => (evento) =>
    setRascunho((atual) => ({ ...atual, [campo]: evento.target.value }));

  function filtrar(evento) {
    evento.preventDefault();
    setFiltro(rascunho);
    irPara(0);
  }

  function limpar() {
    setRascunho(semFiltro);
    setFiltro(semFiltro);
    irPara(0);
  }

  return (
    <div className="clai-page @container">
      <PageHeader
        titulo="Planos de ensino adaptados"
        descricao="Para criar um PEA, abra o PEI do estudante."
        acao={idPei ? <Link className="clai-link-action" to="/peas">Ver todos os PEAs</Link> : null}
      />
      <Card className="space-y-4 p-4">
        <form role="search" onSubmit={filtrar} className="grid items-end gap-3 @lg:grid-cols-[2fr_1fr_1fr_auto]">
          <label className="text-sm font-medium">
            Nome ou matrícula
            <input className="clai-field mt-1" type="search" maxLength={150} value={rascunho.busca} onChange={alterar("busca")} />
          </label>
          <label className="text-sm font-medium">
            Componente curricular
            <input className="clai-field mt-1" maxLength={200} value={rascunho.componente} onChange={alterar("componente")} />
          </label>
          <label className="text-sm font-medium">
            Situação
            <select className="clai-field mt-1" value={rascunho.ativo} onChange={alterar("ativo")}>
              <option value="">Todas</option>
              <option value="true">Ativo</option>
              <option value="false">Arquivado</option>
            </select>
          </label>
          <div className="flex gap-2">
            <Button type="submit" variant="clai">Filtrar</Button>
            <Button type="button" variant="clai-outline" onClick={limpar}>Limpar</Button>
          </div>
        </form>

        {consulta.isPending && <StateMessage kind="loading" />}
        {consulta.isError && (
          <div>
            <StateMessage kind="error" message={consulta.error.message} />
            <Button type="button" variant="clai-outline" onClick={() => void consulta.refetch()}>
              Tentar novamente
            </Button>
          </div>
        )}
        {dados && !dados.itens.length && <StateMessage kind="empty" message="Nenhum PEA encontrado." />}
        {dados && dados.itens.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-lg border border-clai-divider">
              <table className="clai-table" aria-label="Planos de ensino encontrados">
                <thead>
                  <tr>
                    <th scope="col">Estudante</th>
                    <th scope="col">Componente</th>
                    <th scope="col">Semestre</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.itens.map((pea) => (
                    <tr key={pea.idPea}>
                      <td className="min-w-0 wrap-anywhere">
                        <span className="block font-semibold">{pea.nomeEstudante}</span>
                        <span className="text-xs text-clai-text">{pea.matriculaEstudante}</span>
                      </td>
                      <td className="wrap-anywhere">{pea.componenteCurricular}</td>
                      <td>{pea.semestreAno}</td>
                      <td>
                        <StatusBadge variant={pea.ativo ? "progress" : "neutral"} label={pea.ativo ? "Ativo" : "Arquivado"} />
                      </td>
                      <td>
                        <Link className="clai-link-action" state={{ retorno }} to={`/peas/${pea.idPea}`}>
                          Ver PEA
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="Paginação de PEAs" className="flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-auto">
                {dados.totalRegistros} {dados.totalRegistros === 1 ? "plano" : "planos"}
              </span>
              <Button variant="clai-outline" disabled={!pagina} onClick={() => irPara(pagina - 1)}>
                Anterior
              </Button>
              <span>
                Página {pagina + 1} de {dados.totalPaginas}
              </span>
              <Button variant="clai-outline" disabled={pagina + 1 >= dados.totalPaginas} onClick={() => irPara(pagina + 1)}>
                Próxima
              </Button>
            </nav>
          </>
        )}
      </Card>
    </div>
  );
}
