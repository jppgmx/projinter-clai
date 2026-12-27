import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { BuscaEstudante } from "@/components/shared/BuscaEstudante";
import { ApiError } from "@/services/apiError";
import { Card } from "@/components/shared/Card";
import { StateMessage } from "@/components/shared/StateMessage";
import { Button } from "@/components/ui/button";
import { consultaPei, peisApi } from "@/services/peisService";
import { IdentificacaoPei, SecoesPei } from "@/components/peis/SecoesPei";
import { secoesPei } from "@/lib/camposPei";
import { notificar } from "@/lib/notificar";

export function PeiFormPage() {
  const { id = "" } = useParams();
  const consulta = useQuery({ ...consultaPei(id), enabled: Boolean(id) });
  if (
    id &&
    (consulta.isPending ||
      (consulta.isFetching && !consulta.isFetchedAfterMount))
  )
    return <StateMessage kind="loading" />;
  if (id && consulta.isError)
    return <StateMessage kind="error" message={consulta.error.message} />;
  return <Formulario key={id} pei={id ? consulta.data : undefined} />;
}

function Formulario({ pei }) {
  const { state } = useLocation();
  const retorno = state?.retorno ?? "/peis";
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [texto, setTexto] = useState("");
  const [matricula, setMatricula] = useState("");
  const [faltantes, setFaltantes] = useState([]);
  const [aviso, setAviso] = useState("");
  const salvar = useMutation({
    mutationFn: ({ periodo, dados }) =>
      pei
        ? peisApi.editar(pei.idPei, dados)
        : peisApi.criar({
            matriculaEstudante: matricula,
            periodoLetivo: periodo,
            dados,
          }),
    onSuccess: (plano) => {
      cliente.setQueryData(consultaPei(plano.idPei).queryKey, plano);
      void cliente.invalidateQueries({ queryKey: ["peis", "lista"] });
      notificar.sucesso(
        pei ? "PEI atualizado com sucesso." : "PEI cadastrado com sucesso.",
      );
      navegar("/peis/" + plano.idPei, {
        replace: true,
        state: { retorno },
      });
    },
  });
  const erros =
    salvar.error instanceof ApiError ? salvar.error.campos : undefined;

  function enviar(evento) {
    evento.preventDefault();
    if (salvar.isPending) return;
    salvar.reset();
    const form = new FormData(evento.currentTarget);
    const periodo = String(form.get("periodo") ?? "").trim();
    if (!pei && !matricula)
      return setAviso("Selecione um estudante na lista de sugestões.");
    if (!pei && !periodo) return setAviso("Informe o período letivo.");
    const dados = {};
    for (const campo of secoesPei) {
      const valor = String(form.get(campo) ?? "").trim();
      if (valor || pei?.dados[campo]) dados[campo] = valor;
    }
    const vazias = secoesPei.filter((campo) => !dados[campo]);
    setFaltantes(vazias);
    if (vazias.length)
      return setAviso("Preencha as cinco seções obrigatórias do PEI.");
    setAviso("");
    salvar.mutate({ periodo, dados });
  }

  return (
    <div className="clai-page @container">
      <h1 className="clai-title">{pei ? "Editar PEI" : "Novo PEI"}</h1>
      <Card variant="clai" className="p-4">
        <form onSubmit={enviar} noValidate>
          <fieldset disabled={salvar.isPending} className="min-w-0 space-y-4">
            <p className="text-sm text-clai-text">
              Todos os campos com * são obrigatórios.
              {!pei &&
                " Cada estudante pode ter apenas um PEI ativo. Para iniciar outro período, um administrador deve arquivar o plano anterior."}
            </p>
            {pei ? (
              <IdentificacaoPei pei={pei} />
            ) : (
              <div className="grid gap-3 @2xl:grid-cols-[2fr_1fr]">
                <BuscaEstudante
                  texto={texto}
                  selecionado={Boolean(matricula)}
                  erro={erros?.matriculaEstudante}
                  aoAlterar={(nome, registro) => {
                    setTexto(nome);
                    setMatricula(registro);
                  }}
                />
                <label className="text-sm font-medium">
                  Período letivo *
                  <input
                    required
                    name="periodo"
                    maxLength={20}
                    placeholder="Ex.: 2026.1"
                    className="clai-field mt-1"
                  />
                  {erros?.periodoLetivo && (
                    <span className="text-red-700">{erros.periodoLetivo}</span>
                  )}
                </label>
              </div>
            )}
            <fieldset
              className="min-w-0"
              onInput={(event) => {
                const campo = event.target;
                if (
                  campo instanceof HTMLTextAreaElement &&
                  campo.value.trim() &&
                  faltantes.includes(campo.name)
                ) {
                  const restantes = faltantes.filter(
                    (nome) => nome !== campo.name,
                  );
                  setFaltantes(restantes);
                  if (!restantes.length) setAviso("");
                }
              }}
            >
              <legend className="clai-section-title mb-3">Seções do PEI</legend>
              <SecoesPei
                pei={pei}
                erros={{
                  ...erros,
                  ...Object.fromEntries(
                    faltantes.map((campo) => [campo, "Preencha esta seção."]),
                  ),
                }}
              />
            </fieldset>
            {(aviso || salvar.error) && (
              <StateMessage
                compact
                kind="error"
                message={aviso || salvar.error?.message}
              />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              {!salvar.isPending && (
                <Button variant="clai-outline" asChild>
                  <Link
                    to={pei ? "/peis/" + pei.idPei : retorno}
                    state={{ retorno }}
                  >
                    Cancelar
                  </Link>
                </Button>
              )}
              <Button type="submit" variant="clai">
                {salvar.isPending ? "Salvando…" : "Salvar PEI"}
              </Button>
            </div>
          </fieldset>
        </form>
      </Card>
    </div>
  );
}
