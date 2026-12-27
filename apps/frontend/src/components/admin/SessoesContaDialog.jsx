import { useLayoutEffect, useRef, useState } from 'react'
import { StateMessage } from '@/components/shared/StateMessage'
import { DialogoAdmin } from '@/components/admin/DialogoAdmin'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/formatDate'
import { useMutacoesSessoes, useSessoesConta } from '@/services/contasService'
export function SessoesContaDialog({ conta, aoFechar, restaurarFoco }) {
  const consulta = useSessoesConta(conta.id)
  const { encerrar, encerrarTodas } = useMutacoesSessoes(conta.id)
  const podeEncerrarTodas =
    consulta.isSuccess &&
    (consulta.data.length >= 50 || consulta.data.some((sessao) => sessao.ativa))
  const [confirmacao, setConfirmacao] = useState(null)
  const acao = confirmacao?.tipo === 'uma' ? encerrar : encerrarTodas
  const [mensagem, setMensagem] = useState('')
  const fecharRef = useRef(null)
  const cancelarRef = useRef(null)
  const origemRef = useRef(null)
  useLayoutEffect(() => {
    if (confirmacao) {
      cancelarRef.current?.focus()
    } else if (origemRef.current) {
      const origem = origemRef.current
      origemRef.current = null
      const destino = origem.isConnected && !origem.disabled ? origem : fecharRef.current
      destino?.focus()
    }
  }, [confirmacao])
  function pedirConfirmacao(evento, encerramento) {
    origemRef.current = evento.currentTarget
    encerrar.reset()
    encerrarTodas.reset()
    setMensagem('')
    setConfirmacao(encerramento)
  }
  function confirmar() {
    if (!confirmacao || acao.isPending) return
    const todas = confirmacao.tipo === 'todas'
    const onSuccess = () => {
      setMensagem(todas ? 'Sessões encerradas.' : 'Sessão encerrada.')
      setConfirmacao(null)
    }
    if (confirmacao.tipo === 'uma') {
      encerrar.mutate(confirmacao.sessao.id, { onSuccess })
    } else {
      encerrarTodas.mutate(undefined, { onSuccess })
    }
  }
  return (
    <DialogoAdmin
      titulo="Sessões da conta"
      descricao={`Matrícula ${conta.matricula}`}
      ocupado={acao.isPending}
      aoFechar={aoFechar}
      restaurarFoco={restaurarFoco}
      largo
      onEscapeKeyDown={(evento) => {
        if (!confirmacao) return
        evento.preventDefault()
        if (!acao.isPending) setConfirmacao(null)
      }}
    >
      <div className="mt-4 space-y-4" hidden={Boolean(confirmacao)}>
        <p className="text-sm text-clai-text">
          A última atividade é aproximada e pode voltar à data de início se o servidor for
          reiniciado.
        </p>
        {mensagem && (
          <p role="status" className="text-sm">
            {mensagem}
          </p>
        )}
        {consulta.isPending && <StateMessage kind="loading" message="Carregando sessões…" />}
        {consulta.isError && (
          <div>
            <StateMessage kind="error" message={consulta.error.message} />
            <Button type="button" variant="clai-outline" onClick={() => void consulta.refetch()}>
              Tentar novamente
            </Button>
          </div>
        )}
        {consulta.isSuccess &&
          (consulta.data.length === 0 ? (
            <StateMessage kind="empty" message="Nenhuma sessão encontrada." />
          ) : (
            <ul className="divide-y divide-clai-divider rounded-lg border border-clai-divider">
              {consulta.data.map((sessao, indice) => (
                <li
                  key={sessao.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3"
                >
                  <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-clai-text">Iniciada em</dt>
                      <dd>{formatDateTime(sessao.criadaEm)}</dd>
                    </div>
                    <div>
                      <dt className="text-clai-text">Última atividade</dt>
                      <dd>{formatDateTime(sessao.ultimaAtividadeEm)}</dd>
                    </div>
                    <div>
                      <dt className="text-clai-text">Status</dt>
                      <dd>{sessao.ativa ? 'Ativa' : 'Inativa'}</dd>
                    </div>
                  </dl>
                  {sessao.ativa && (
                    <Button
                      type="button"
                      variant="clai-outline"
                      aria-label={`Encerrar sessão ${indice + 1}`}
                      onClick={(evento) => pedirConfirmacao(evento, { tipo: 'uma', sessao })}
                    >
                      Encerrar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          ))}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" ref={fecharRef} variant="clai-outline" onClick={aoFechar}>
            Fechar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!podeEncerrarTodas}
            onClick={(evento) => pedirConfirmacao(evento, { tipo: 'todas' })}
          >
            Encerrar todas
          </Button>
        </div>
      </div>
      {confirmacao && (
        <div className="mt-4 space-y-4">
          <h3 className="font-semibold">
            {confirmacao.tipo === 'todas' ? 'Encerrar todas as sessões?' : 'Encerrar esta sessão?'}
          </h3>
          <p className="text-sm text-clai-text">
            {confirmacao.tipo === 'todas'
              ? 'A conta precisará entrar novamente em todos os dispositivos.'
              : `Sessão iniciada em ${formatDateTime(confirmacao.sessao.criadaEm)}. Será necessário entrar novamente nesse dispositivo.`}
          </p>
          {acao.error && <StateMessage kind="error" message={acao.error.message} />}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              ref={cancelarRef}
              variant="clai-outline"
              disabled={acao.isPending}
              onClick={() => setConfirmacao(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={acao.isPending}
              onClick={confirmar}
            >
              {acao.isPending ? 'Encerrando…' : 'Confirmar encerramento'}
            </Button>
          </div>
        </div>
      )}
    </DialogoAdmin>
  )
}
