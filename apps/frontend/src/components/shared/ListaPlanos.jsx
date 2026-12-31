import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card } from "@/components/shared/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { StateMessage } from "@/components/shared/StateMessage";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { acessoNegado } from "@/services/apiError";

/**
 * Lista paginada de planos e relatórios. `config` define o recurso:
 * textos, serviço, filtros fixos vindos da URL e a coluna própria.
 */
export function ListaPlanos({ config }) {
  const { recurso, sigla, api, filtroComponente, vinculos, coluna } = config;
  const id = `id${sigla[0]}${sigla.slice(1).toLowerCase()}`;
  const lerFiltro = (p) => ({
    busca: p.get("busca") ?? "",
    componente: p.get("componente") ?? "",
    ativo: p.get("ativo") ?? "",
  });
  const [parametros] = useSearchParams();
  const fixos = Object.fromEntries(
    vinculos.map((nome) => [nome, parametros.get(nome)]).filter(([, valor]) => valor),
  );
  const [rascunho, setRascunho] = useState(() => lerFiltro(parametros));
  const [filtro, setFiltro] = useState(() => lerFiltro(parametros));
  const [pagina, irPara] = useState(() => {
    const indice = Number(parametros.get("pagina"));
    return Number.isSafeInteger(indice) && indice > 0 ? indice : 0;
  });

  const busca = filtro.busca.trim();
  const componente = filtro.componente.trim();
  const filtros = new URLSearchParams();
  // A matrícula aceita até 30 caracteres na API.
  const porMatricula = busca.length <= 30 && /\d/.test(busca);
  if (busca) filtros.set(porMatricula ? "matricula" : "nome", busca);
  if (componente) filtros.set("componenteCurricular", componente);
  if (filtro.ativo) filtros.set("ativo", filtro.ativo);
  for (const [nome, valor] of Object.entries(fixos)) filtros.set(nome, valor);
  filtros.set("pagina", String(pagina));
  const retorno =
    `/${recurso}?` +
    new URLSearchParams(
      Object.entries({ busca, componente, ativo: filtro.ativo, ...fixos, pagina: String(pagina) }).filter(
        ([, valor]) => valor,
      ),
    ).toString();
  filtros.set("tamanho", "10");

  const consulta = useQuery({
    queryKey: [recurso, "lista", filtros.toString()],
    queryFn: async () => {
      const resultado = await api.listar(filtros);
      if (resultado.totalRegistros || !busca || porMatricula || busca.length > 30) return resultado;
      // Sem resultado pelo nome: tenta como matrícula (pode ter só letras).
      const alternativa = new URLSearchParams(filtros);
      alternativa.delete("nome");
      alternativa.set("matricula", busca);
      return api.listar(alternativa);
    },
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
    const vazio = { busca: "", componente: "", ativo: "" };
    setRascunho(vazio);
    setFiltro(vazio);
    irPara(0);
  }

  return (
    <div className="clai-page @container">
      <PageHeader
        titulo={config.titulo}
        descricao={config.descricao}
        acao={
          Object.keys(fixos).length ? (
            <Link className="clai-link-action" to={`/${recurso}`}>Ver todos os {sigla}s</Link>
          ) : null
        }
      />
      <Card className="space-y-4 p-4">
        <form role="search" onSubmit={filtrar} className={`grid items-end gap-3 ${filtroComponente ? "@lg:grid-cols-[2fr_1fr_1fr_auto]" : "@lg:grid-cols-[2fr_1fr_auto]"}`}>
          <label className="text-sm font-medium">
            Nome ou matrícula
            <input className="clai-field mt-1" type="search" maxLength={150} value={rascunho.busca} onChange={alterar("busca")} />
          </label>
          {filtroComponente && (
            <label className="text-sm font-medium">
              Componente curricular
              <input className="clai-field mt-1" maxLength={200} value={rascunho.componente} onChange={alterar("componente")} />
            </label>
          )}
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
        {dados && !dados.itens.length && (
          <div>
            <StateMessage kind="empty" message={`Nenhum ${sigla} encontrado.`} />
            {pagina > 0 && (
              <Button type="button" variant="clai-outline" onClick={() => irPara(0)}>
                Voltar à primeira página
              </Button>
            )}
          </div>
        )}
        {dados && dados.itens.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-lg border border-clai-divider">
              <table className="clai-table @max-3xl:block" aria-label={config.rotuloTabela}>
                <thead className="@max-3xl:sr-only">
                  <tr>
                    <th scope="col">Estudante</th>
                    <th scope="col">Componente</th>
                    <th scope="col">{coluna.titulo}</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody className="@max-3xl:block">
                  {dados.itens.map((item) => (
                    <tr
                      key={item[id]}
                      className="@max-3xl:grid @max-3xl:grid-cols-[1fr_auto] @max-3xl:items-center @max-3xl:py-2 @max-3xl:[&>td]:py-1"
                    >
                      <td className="min-w-0 wrap-anywhere">
                        <span className="block font-semibold">{item.nomeEstudante}</span>
                        <span className="text-xs text-clai-text">{item.matriculaEstudante}</span>
                      </td>
                      <td className="col-span-full wrap-anywhere">{item.componenteCurricular}</td>
                      <td>
                        <span className="hidden @max-3xl:inline">{coluna.titulo} </span>
                        {coluna.valor(item)}
                      </td>
                      <td className="col-start-2 row-start-1">
                        <StatusBadge variant={item.ativo ? "progress" : "neutral"} label={item.ativo ? "Ativo" : "Arquivado"} />
                      </td>
                      <td>
                        <Link className="clai-link-action" state={{ retorno }} to={`/${recurso}/${item[id]}`}>
                          Ver {sigla}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label={`Paginação de ${sigla}s`} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-auto">
                {dados.totalRegistros} {dados.totalRegistros === 1 ? config.unidade : `${config.unidade}s`}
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
