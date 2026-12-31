import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router-dom";
import { AcaoArquivamento } from "@/components/shared/AcaoArquivamento";
import { Card } from "@/components/shared/Card";
import { CabecalhoPlano } from "@/components/shared/CabecalhoPlano";
import { MensagemStatus } from "@/components/shared/MensagemStatus";
import { StateMessage } from "@/components/shared/StateMessage";
import { SecoesPea } from "@/components/peas/SecoesPea";
import { Button } from "@/components/ui/button";
import { mensagemDeErro } from "@/lib/erros";
import { notificar } from "@/lib/notificar";
import { useSessao } from "@/services/authService";
import { consultaPea, peasApi } from "@/services/peasService";

export function PeaDetailsPage() {
  const { id = "" } = useParams();
  const consulta = useQuery(consultaPea(id));
  const { state } = useLocation();
  const retorno = state?.retorno ?? "/peas";

  return (
    <div className="clai-page @container">
      <Link className="text-sm font-medium text-clai-active hover:underline" to={retorno}>
        Voltar à consulta de PEAs
      </Link>
      <h1 className="clai-title">Plano de ensino adaptado</h1>
      {consulta.isPending && <StateMessage kind="loading" />}
      {consulta.isError && <StateMessage kind="error" message={consulta.error.message} />}
      {consulta.data && <Detalhes key={id} pea={consulta.data} retorno={retorno} />}
    </div>
  );
}

function Detalhes({ pea, retorno }) {
  const cliente = useQueryClient();
  const admin = useSessao()?.role === "ADMIN";
  const alterar = useMutation({
    mutationFn: async () => {
      if (!pea.ativo) return peasApi.ativar(pea.idPea);
      await peasApi.arquivar(pea.idPea);
      return { ...pea, ativo: false };
    },
    onSuccess: (atualizado) => {
      cliente.setQueryData(consultaPea(pea.idPea).queryKey, atualizado);
      void cliente.invalidateQueries({ queryKey: ["peas", "lista"] });
      notificar.sucesso(atualizado.ativo ? "PEA reativado." : "PEA arquivado.");
    },
    onError: (erro) => notificar.erro(mensagemDeErro(erro, "Não foi possível alterar o PEA.")),
  });

  return (
    <Card className="space-y-4 p-4">
      <CabecalhoPlano
        nome={pea.nomeEstudante}
        matricula={pea.matriculaEstudante}
        detalhe={`${pea.nomeCurso} · ${pea.dados.componenteCurricular} · ${pea.dados.semestreAno}`}
        ativo={pea.ativo}
      />
      {!pea.peiAtivo && (
        <MensagemStatus tipo="neutro">
          O PEI vinculado está arquivado. Este PEA só pode ser consultado até o PEI ser reativado.
        </MensagemStatus>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {admin && (
          <AcaoArquivamento
            recurso="PEA"
            estudante={pea.nomeEstudante}
            ativo={pea.ativo}
            pendente={alterar.isPending}
            bloqueado={!pea.ativo && !pea.peiAtivo}
            onConfirmar={() => alterar.mutate()}
          />
        )}
        <Link className="clai-link-action" to={`/rais?idPea=${pea.idPea}`}>
          Ver RAI
        </Link>
        {pea.ativo && pea.peiAtivo && (
          <Button variant="clai-outline" asChild>
            <Link to={`/rais/novo?idPea=${pea.idPea}`}>Novo RAI</Link>
          </Button>
        )}
        {pea.ativo && pea.peiAtivo && (
          <Button variant="clai" asChild>
            <Link to={`/peas/${pea.idPea}/editar`} state={{ retorno }}>
              Editar PEA
            </Link>
          </Button>
        )}
      </div>
      <SecoesPea dados={pea.dados} leitura />
    </Card>
  );
}
