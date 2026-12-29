import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertDialog } from "radix-ui";
import { Link, useLocation, useParams } from "react-router-dom";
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
  const acao = pea.ativo ? "Arquivar" : "Reativar";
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
          <AlertDialog.Root>
            <AlertDialog.Trigger asChild>
              <Button variant="clai-outline" disabled={alterar.isPending || (!pea.ativo && !pea.peiAtivo)}>
                {alterar.isPending ? "Atualizando…" : `${acao} PEA`}
              </Button>
            </AlertDialog.Trigger>
            <AlertDialog.Portal>
              <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
              <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl bg-clai-panel p-5 text-clai-ink">
                <AlertDialog.Title className="clai-section-title">
                  {acao} PEA de {pea.nomeEstudante}?
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {pea.ativo
                    ? "O plano continuará disponível para consulta e poderá ser reativado."
                    : "O PEA voltará a ser editável."}
                </AlertDialog.Description>
                <div className="flex justify-end gap-2">
                  <AlertDialog.Cancel asChild>
                    <Button variant="clai-outline">Cancelar</Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action asChild>
                    <Button variant="clai" onClick={() => alterar.mutate()}>
                      Confirmar
                    </Button>
                  </AlertDialog.Action>
                </div>
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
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
