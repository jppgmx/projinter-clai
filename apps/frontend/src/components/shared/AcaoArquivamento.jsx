import { AlertDialog } from "radix-ui";
import { Button } from "@/components/ui/button";

/** Botão de arquivar ou reativar um plano ou relatório, com confirmação. */
export function AcaoArquivamento({ recurso, estudante, ativo, pendente, bloqueado, onConfirmar }) {
  const acao = ativo ? "Arquivar" : "Reativar";
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button variant="clai-outline" disabled={pendente || bloqueado}>
          {pendente ? "Atualizando…" : `${acao} ${recurso}`}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl bg-clai-panel p-5 text-clai-ink">
          <AlertDialog.Title className="clai-section-title">
            {acao} {recurso} de {estudante}?
          </AlertDialog.Title>
          <AlertDialog.Description>
            {ativo
              ? `O ${recurso} continuará disponível para consulta e poderá ser reativado.`
              : `O ${recurso} voltará a ser editável.`}
          </AlertDialog.Description>
          <div className="flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="clai-outline">Cancelar</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="clai" onClick={onConfirmar}>
                Confirmar
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
