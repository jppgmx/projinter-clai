import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CamposRai } from "@/components/rais/CamposRai";
import { CabecalhoPlano } from "@/components/shared/CabecalhoPlano";
import { Card } from "@/components/shared/Card";
import { MensagemStatus } from "@/components/shared/MensagemStatus";
import { PageHeader } from "@/components/shared/PageHeader";
import { StateMessage } from "@/components/shared/StateMessage";
import { Button } from "@/components/ui/button";
import { gruposRai, textosRai } from "@/lib/camposRai";
import { mensagemDeErro } from "@/lib/erros";
import { notificar } from "@/lib/notificar";
import { ApiError } from "@/services/apiError";
import { consultaPea } from "@/services/peasService";
import { consultaRai, raisApi } from "@/services/raisService";

export function RaiFormPage() {
  const { id = "" } = useParams();
  const [parametros] = useSearchParams();
  const idPea = parametros.get("idPea") ?? "";
  if (id) return <Carregar key={id} titulo="Editar RAI" consulta={consultaRai(id)} edicao />;
  if (idPea) return <Carregar key={idPea} titulo="Novo RAI" consulta={consultaPea(idPea)} />;
  return (
    <Pagina titulo="Novo RAI">
      <StateMessage kind="empty" message="Abra o novo RAI a partir do PEA do estudante." />
      <Link className="clai-link-action" to="/peas">Consultar PEAs</Link>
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

function Carregar({ titulo, consulta: opcoes, edicao }) {
  const consulta = useQuery(opcoes);
  // Espera a resposta atual para não abrir o formulário com dados antigos do cache.
  if (consulta.isPending || (consulta.isFetching && !consulta.isFetchedAfterMount))
    return <Pagina titulo={titulo}><StateMessage kind="loading" /></Pagina>;
  if (consulta.isError)
    return <Pagina titulo={titulo}><StateMessage kind="error" message={consulta.error.message} /></Pagina>;
  const plano = consulta.data;
  const bloqueio = !plano.peiAtivo
    ? "O PEI vinculado precisa estar ativo."
    : edicao && !plano.peaAtivo
      ? "O PEA vinculado precisa estar ativo."
      : !plano.ativo
        ? edicao ? "Reative o RAI antes de editá-lo." : "O PEA precisa estar ativo para criar um RAI."
        : "";
  return <Formulario plano={plano} edicao={edicao} bloqueio={bloqueio} />;
}

function lerDados(form) {
  const texto = (nome) => String(form.get(nome) ?? "").trim() || null;
  const dados = { dataRelatorio: texto("dataRelatorio"), habilidadesDesenvolvidas: [] };
  for (const campo of Object.keys(textosRai)) dados[campo] = texto(campo);
  for (const { campo } of gruposRai)
    dados[campo] = {
      tipos: form.getAll(`${campo}.tipos`),
      outros: texto(`${campo}.outros`),
      comentario: texto(`${campo}.comentario`),
    };
  for (let i = 0; form.has(`habilidadesDesenvolvidas[${i}].habilidadeDesenvolvida`); i++) {
    const base = `habilidadesDesenvolvidas[${i}]`;
    dados.habilidadesDesenvolvidas.push({
      habilidadeDesenvolvida: texto(`${base}.habilidadeDesenvolvida`),
      nivelAprendizado: texto(`${base}.nivelAprendizado`),
      observacoes: texto(`${base}.observacoes`),
    });
  }
  return dados;
}

function validar(dados, hoje) {
  const erros = {};
  for (const { campo } of gruposRai)
    if (dados[campo].tipos.includes("OUTROS") && !dados[campo].outros)
      erros[`${campo}.outros`] = "Descreva o aspecto ao selecionar Outros.";
  dados.habilidadesDesenvolvidas.forEach((item, i) => {
    for (const campo of ["habilidadeDesenvolvida", "nivelAprendizado"])
      if (!item[campo]) erros[`habilidadesDesenvolvidas[${i}].${campo}`] = "Preencha este campo.";
  });
  if (dados.dataRelatorio > hoje) erros.dataRelatorio = "A data do relatório não pode ser futura.";
  return erros;
}

function Formulario({ plano, edicao, bloqueio }) {
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [invalidos, setInvalidos] = useState({});
  const hoje = new Date().toLocaleDateString("en-CA");
  const salvar = useMutation({
    mutationFn: (dados) =>
      edicao
        ? raisApi.editar(plano.idRai, dados)
        : raisApi.criar({ matriculaEstudante: plano.matriculaEstudante, idPea: plano.idPea, dados }),
    onSuccess: (salvo) => {
      cliente.setQueryData(consultaRai(salvo.idRai).queryKey, salvo);
      void cliente.invalidateQueries({ queryKey: ["rais", "lista"] });
      notificar.sucesso(edicao ? "RAI atualizado com sucesso." : "RAI cadastrado com sucesso.");
      navegar(`/rais/${salvo.idRai}`, { replace: true });
    },
    onError: (erro) => notificar.erro(mensagemDeErro(erro, "Não foi possível salvar o RAI.")),
  });
  const daApi = salvar.error instanceof ApiError ? salvar.error.campos : undefined;

  function enviar(evento) {
    evento.preventDefault();
    if (salvar.isPending || bloqueio) return;
    salvar.reset();
    const dados = lerDados(new FormData(evento.currentTarget));
    const erros = validar(dados, hoje);
    setInvalidos(erros);
    if (!Object.keys(erros).length) salvar.mutate(dados);
  }

  const dados = plano.dados;
  return (
    <Pagina titulo={edicao ? "Editar RAI" : "Novo RAI"}>
      <Card className="p-4">
        <form onSubmit={enviar} noValidate>
          <fieldset disabled={salvar.isPending || Boolean(bloqueio)} className="min-w-0 space-y-4">
            {bloqueio && <MensagemStatus tipo="erro">{bloqueio}</MensagemStatus>}
            <CabecalhoPlano
              nome={plano.nomeEstudante}
              matricula={plano.matriculaEstudante}
              detalhe={`${plano.nomeCurso} · ${(edicao ? plano : dados).componenteCurricular} · ${(edicao ? plano : dados).semestreAno}`}
              ativo={plano.ativo}
            />
            <CamposRai dados={edicao ? dados : undefined} erros={{ ...daApi, ...invalidos }} hoje={hoje} />
            {Object.keys(invalidos).length > 0 && (
              <StateMessage compact kind="error" message="Revise os campos destacados." />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              {!salvar.isPending && (
                <Button variant="clai-outline" asChild>
                  <Link to={edicao ? `/rais/${plano.idRai}` : `/peas/${plano.idPea}`}>Cancelar</Link>
                </Button>
              )}
              <Button type="submit" variant="clai">
                {salvar.isPending ? "Salvando…" : "Salvar RAI"}
              </Button>
            </div>
          </fieldset>
        </form>
      </Card>
    </Pagina>
  );
}
