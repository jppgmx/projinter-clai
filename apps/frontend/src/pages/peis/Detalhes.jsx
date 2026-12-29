import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertDialog } from "radix-ui";
import { Link, useLocation, useParams } from "react-router-dom";
import { sessaoQueryKey } from "@/services/authService";
import { Card } from "@/components/shared/Card";
import { StateMessage } from "@/components/shared/StateMessage";
import { Button } from "@/components/ui/button";
import { consultaPei, peisApi } from "@/services/peisService";
import { IdentificacaoPei, SecoesPei } from "@/components/peis/SecoesPei";

export function PeiDetailsPage() {
  const { id = "" } = useParams();
  const consulta = useQuery(consultaPei(id));
  const { state } = useLocation();
  const retorno = state?.retorno ?? "/peis";

  return (
    <div className="clai-page @container">
      <Link
        className="text-sm font-medium text-clai-active hover:underline"
        to={retorno}
      >
        Voltar à consulta de PEIs
      </Link>
      <h1 className="clai-title">Plano educacional individualizado</h1>
      {consulta.isPending && <StateMessage kind="loading" />}
      {consulta.isError && (
        <StateMessage kind="error" message={consulta.error.message} />
      )}
      {consulta.data && (
        <Detalhes
          key={id}
          pei={consulta.data}
          retorno={retorno}
          mensagem={state?.mensagem}
        />
      )}
    </div>
  );
}

function Detalhes({ pei, retorno, mensagem }) {
  const cliente = useQueryClient();
  const admin = cliente.getQueryData(sessaoQueryKey)?.role === "ADMIN";
  const acao = pei.ativo ? "Arquivar" : "Reativar";
  const alterar = useMutation({
    mutationFn: async () => {
      if (!pei.ativo) return peisApi.ativar(pei.idPei);
      await peisApi.arquivar(pei.idPei);
      return { ...pei, ativo: false };
    },
    onSuccess: (atualizado) => {
      cliente.setQueryData(consultaPei(pei.idPei).queryKey, atualizado);
      void cliente.invalidateQueries({ queryKey: ["peis", "lista"] });
    },
  });

  return (
    <Card variant="clai" className="space-y-4 p-4">
      <IdentificacaoPei pei={pei} />
      {alterar.isIdle && mensagem && <p role="status">{mensagem}</p>}
      {alterar.isSuccess && (
        <p role="status">
          {alterar.data.ativo ? "PEI reativado." : "PEI arquivado."}
        </p>
      )}
      {alterar.error && (
        <StateMessage kind="error" message={alterar.error.message} />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {admin && (
          <AlertDialog.Root>
            <AlertDialog.Trigger asChild>
              <Button variant="clai-outline" disabled={alterar.isPending}>
                {alterar.isPending ? "Atualizando…" : acao + " PEI"}
              </Button>
            </AlertDialog.Trigger>
            <AlertDialog.Portal>
              <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
              <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl bg-clai-panel p-5 text-clai-ink">
                <AlertDialog.Title className="clai-section-title">
                  {acao} PEI de {pei.nomeEstudante}?
                </AlertDialog.Title>
                <AlertDialog.Description>
                  {pei.ativo
                    ? "O plano continuará disponível para consulta e poderá ser reativado."
                    : "O estudante só pode ter um PEI ativo por vez."}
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
        {pei.ativo && (
          <Button variant="clai-outline" asChild>
            <Link to={`/peas/novo?idPei=${pei.idPei}`}>Novo PEA</Link>
          </Button>
        )}
        <Button variant="clai-outline" asChild>
          <Link to={`/peas?idPei=${pei.idPei}`}>Ver PEAs</Link>
        </Button>
        {!alterar.isPending && (
          <Button variant="clai" asChild>
            <Link to={`/peis/${pei.idPei}/editar`} state={{ retorno }}>
              Editar PEI
            </Link>
          </Button>
        )}
      </div>
      <SecoesPei pei={pei} leitura />
    </Card>
  );
}
