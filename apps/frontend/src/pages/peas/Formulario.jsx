import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Card } from "@/components/shared/Card";
import { CabecalhoPlano } from "@/components/shared/CabecalhoPlano";
import { MensagemStatus } from "@/components/shared/MensagemStatus";
import { PageHeader } from "@/components/shared/PageHeader";
import { StateMessage } from "@/components/shared/StateMessage";
import { SecoesPea } from "@/components/peas/SecoesPea";
import { Button } from "@/components/ui/button";
import { camposPea, camposPeaObrigatorios } from "@/lib/camposPea";
import { mensagemDeErro } from "@/lib/erros";
import { notificar } from "@/lib/notificar";
import { ApiError } from "@/services/apiError";
import { consultaPei } from "@/services/peisService";
import { consultaPea, peasApi } from "@/services/peasService";

export function PeaFormPage() {
  const { id = "" } = useParams();
  const [parametros] = useSearchParams();
  const idPei = parametros.get("idPei") ?? "";
  if (id) return <EdicaoPea id={id} />;
  if (idPei) return <CriacaoPea idPei={idPei} />;
  return (
    <Pagina titulo="Novo PEA">
      <StateMessage kind="empty" message="Abra o novo PEA a partir do PEI do estudante." />
      <Link className="clai-link-action" to="/peis">Consultar PEIs</Link>
    </Pagina>
  );
}

function Pagina({ titulo, children }) {
  return (
    <div className="clai-page @container">
      <PageHeader titulo={titulo} />
      {children}
    </div>
  );
}

function CriacaoPea({ idPei }) {
  const consulta = useQuery(consultaPei(idPei));
  if (consulta.isPending) return <Pagina titulo="Novo PEA"><StateMessage kind="loading" /></Pagina>;
  if (consulta.isError)
    return <Pagina titulo="Novo PEA"><StateMessage kind="error" message={consulta.error.message} /></Pagina>;
  const pei = consulta.data;
  const bloqueio = pei.ativo ? "" : "O PEI precisa estar ativo para criar um PEA.";
  return <Formulario pei={pei} bloqueio={bloqueio} />;
}

function EdicaoPea({ id }) {
  const consulta = useQuery(consultaPea(id));
  if (consulta.isPending) return <Pagina titulo="Editar PEA"><StateMessage kind="loading" /></Pagina>;
  if (consulta.isError)
    return <Pagina titulo="Editar PEA"><StateMessage kind="error" message={consulta.error.message} /></Pagina>;
  const pea = consulta.data;
  const bloqueio = !pea.peiAtivo
    ? "O PEI vinculado precisa estar ativo."
    : !pea.ativo
      ? "Reative o PEA antes de editá-lo."
      : "";
  return <Formulario key={id} pea={pea} bloqueio={bloqueio} />;
}

function Formulario({ pea, pei, bloqueio = "" }) {
  const { state } = useLocation();
  const retorno = state?.retorno ?? "/peas";
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [faltantes, setFaltantes] = useState([]);
  const [aviso, setAviso] = useState("");
  const salvar = useMutation({
    mutationFn: (dados) =>
      pea
        ? peasApi.editar(pea.idPea, dados)
        : peasApi.criar({ matriculaEstudante: pei.matriculaEstudante, idPei: pei.idPei, dados }),
    onSuccess: (salvo) => {
      cliente.setQueryData(consultaPea(salvo.idPea).queryKey, salvo);
      void cliente.invalidateQueries({ queryKey: ["peas", "lista"] });
      notificar.sucesso(pea ? "PEA atualizado com sucesso." : "PEA cadastrado com sucesso.");
      navegar(`/peas/${salvo.idPea}`, { replace: true, state: { retorno } });
    },
    onError: (erro) => notificar.erro(mensagemDeErro(erro, "Não foi possível salvar o PEA.")),
  });
  const erros = salvar.error instanceof ApiError ? salvar.error.campos : undefined;

  function enviar(evento) {
    evento.preventDefault();
    if (salvar.isPending || bloqueio) return;
    salvar.reset();
    const form = new FormData(evento.currentTarget);
    const dados = {};
    // Opcionais vazios vão como null: o PUT apaga o que não for enviado.
    for (const campo of Object.keys(camposPea)) dados[campo] = String(form.get(campo) ?? "").trim() || null;
    const vazios = camposPeaObrigatorios.filter((campo) => !dados[campo]);
    setFaltantes(vazios);
    if (vazios.length) return setAviso("Preencha os campos obrigatórios do PEA.");
    if (!/^(19[0-9]{2}|20[0-9]{2}|2100)\.[12]$/.test(dados.semestreAno))
      return setAviso("Informe o semestre no formato AAAA.1 ou AAAA.2, entre 1900 e 2100.");
    setAviso("");
    salvar.mutate(dados);
  }

  const erroPorCampo = {
    ...erros,
    ...Object.fromEntries(faltantes.map((campo) => [campo, "Preencha este campo."])),
  };

  return (
    <Pagina titulo={pea ? "Editar PEA" : "Novo PEA"}>
      <Card className="p-4">
        <form onSubmit={enviar} noValidate>
          <fieldset disabled={salvar.isPending || Boolean(bloqueio)} className="min-w-0 space-y-4">
            {bloqueio && <MensagemStatus tipo="erro">{bloqueio}</MensagemStatus>}
            <p className="text-sm text-clai-text">Todos os campos com * são obrigatórios.</p>
            {pea ? (
              <CabecalhoPlano nome={pea.nomeEstudante} matricula={pea.matriculaEstudante} detalhe={pea.nomeCurso} ativo={pea.ativo} />
            ) : (
              <CabecalhoPlano
                nome={pei.nomeEstudante}
                matricula={pei.matriculaEstudante}
                detalhe={`${pei.nomeCurso} · PEI ${pei.periodoLetivo}`}
                ativo={pei.ativo}
              />
            )}
            <SecoesPea dados={pea?.dados} erros={erroPorCampo} />
            {aviso && <StateMessage compact kind="error" message={aviso} />}
            <div className="flex flex-wrap justify-end gap-2">
              {!salvar.isPending && (
                <Button variant="clai-outline" asChild>
                  <Link to={pea ? `/peas/${pea.idPea}` : retorno} state={{ retorno }}>Cancelar</Link>
                </Button>
              )}
              <Button type="submit" variant="clai">
                {salvar.isPending ? "Salvando…" : "Salvar PEA"}
              </Button>
            </div>
          </fieldset>
        </form>
      </Card>
    </Pagina>
  );
}
