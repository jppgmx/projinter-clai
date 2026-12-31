import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router-dom";
import { AcaoArquivamento } from "@/components/shared/AcaoArquivamento";
import { CabecalhoPlano } from "@/components/shared/CabecalhoPlano";
import { Card } from "@/components/shared/Card";
import { FormSection } from "@/components/shared/FormSection";
import { MensagemStatus } from "@/components/shared/MensagemStatus";
import { StateMessage } from "@/components/shared/StateMessage";
import { Button } from "@/components/ui/button";
import { dataBr, gruposRai, niveis, textosRai } from "@/lib/camposRai";
import { mensagemDeErro } from "@/lib/erros";
import { notificar } from "@/lib/notificar";
import { useSessao } from "@/services/authService";
import { consultaRai, raisApi } from "@/services/raisService";

export function RaiDetailsPage() {
  const { id = "" } = useParams();
  const consulta = useQuery(consultaRai(id));
  const retorno = useLocation().state?.retorno ?? "/rais";
  return (
    <div className="clai-page @container">
      <Link className="text-sm font-medium text-clai-active hover:underline" to={retorno}>
        Voltar à consulta de RAIs
      </Link>
      <h1 className="clai-title">Relatório de acompanhamento individualizado</h1>
      {consulta.isPending && <StateMessage kind="loading" />}
      {consulta.isError && <StateMessage kind="error" message={consulta.error.message} />}
      {consulta.data && <Detalhes key={id} rai={consulta.data} />}
    </div>
  );
}

function Texto({ rotulo, valor }) {
  return (
    <div className="min-w-0">
      <p className="clai-label">{rotulo}</p>
      <p className="whitespace-pre-wrap wrap-anywhere">{valor || "Não informado"}</p>
    </div>
  );
}

function Detalhes({ rai }) {
  const cliente = useQueryClient();
  const admin = useSessao()?.role === "ADMIN";
  const vinculosAtivos = rai.peiAtivo && rai.peaAtivo;
  const { dados } = rai;
  const alterar = useMutation({
    mutationFn: async () => {
      if (!rai.ativo) return raisApi.ativar(rai.idRai);
      await raisApi.arquivar(rai.idRai);
      return { ...rai, ativo: false };
    },
    onSuccess: (atualizado) => {
      cliente.setQueryData(consultaRai(rai.idRai).queryKey, atualizado);
      void cliente.invalidateQueries({ queryKey: ["rais", "lista"] });
      notificar.sucesso(atualizado.ativo ? "RAI reativado." : "RAI arquivado.");
    },
    onError: (erro) => notificar.erro(mensagemDeErro(erro, "Não foi possível alterar o RAI.")),
  });

  return (
    <Card className="space-y-4 p-4">
      <CabecalhoPlano
        nome={rai.nomeEstudante}
        matricula={rai.matriculaEstudante}
        detalhe={`${rai.nomeCurso} · ${rai.componenteCurricular} · ${rai.semestreAno} · ${rai.docente}`}
        ativo={rai.ativo}
      />
      {!vinculosAtivos && (
        <MensagemStatus tipo="neutro">
          O PEA ou o PEI vinculado está arquivado. Este RAI não pode ser editado nem reativado.
        </MensagemStatus>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link className="clai-link-action mr-auto" to={`/peas/${rai.idPea}`}>
          Ver PEA vinculado
        </Link>
        {admin && (
          <AcaoArquivamento
            recurso="RAI"
            estudante={rai.nomeEstudante}
            ativo={rai.ativo}
            pendente={alterar.isPending}
            bloqueado={!rai.ativo && !vinculosAtivos}
            onConfirmar={() => alterar.mutate()}
          />
        )}
        {rai.ativo && vinculosAtivos && (
          <Button variant="clai" asChild>
            <Link to={`/rais/${rai.idRai}/editar`}>Editar RAI</Link>
          </Button>
        )}
      </div>
      <div className="grid gap-3 @3xl:grid-cols-2">
        {gruposRai.map(({ campo, titulo, opcoes }) => (
          <FormSection key={campo} title={titulo}>
            <Texto rotulo="Aspectos observados" valor={opcoes.filter((o) => dados[campo].tipos.includes(o.valor)).map((o) => o.rotulo).join(", ")} />
            {dados[campo].outros && <Texto rotulo="Outros" valor={dados[campo].outros} />}
            <Texto rotulo="Comentário" valor={dados[campo].comentario} />
          </FormSection>
        ))}
        <FormSection title="Avaliação geral">
          {Object.entries(textosRai).map(([id, rotulo]) => <Texto key={id} rotulo={rotulo} valor={dados[id]} />)}
          <Texto rotulo="Data do relatório" valor={dataBr(dados.dataRelatorio)} />
        </FormSection>
        <FormSection title="Habilidades desenvolvidas" className="@3xl:col-span-2">
          {!dados.habilidadesDesenvolvidas.length && <p className="text-sm">Nenhuma habilidade registrada.</p>}
          <ol className="list-decimal space-y-3 pl-5">
            {dados.habilidadesDesenvolvidas.map((item, indice) => (
              <li key={indice}>
                <Texto rotulo={niveis.find((n) => n.valor === item.nivelAprendizado)?.rotulo} valor={item.habilidadeDesenvolvida} />
                {item.observacoes && <Texto rotulo="Observações" valor={item.observacoes} />}
              </li>
            ))}
          </ol>
        </FormSection>
      </div>
    </Card>
  );
}
