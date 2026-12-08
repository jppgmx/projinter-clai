import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { StateMessage } from '@/components/state-message'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { tabelaPainel, tentarNovamente } from '@/styles/clai'
import type { Conta, SessaoConta } from '@/types/admin'
import { listarSessoes, revogarSessoes } from '@/utils/admin-contas'
import { chaveSessoes, formatarAcesso, mensagemAdmin, useEnvioAdmin } from '@/utils/consulta-admin'

export function SessoesConta({ conta, propria, aoFechar }: { conta: Conta; propria: boolean; aoFechar: () => void }) {
  const consulta = useQuery({
    queryKey: chaveSessoes(conta.id),
    queryFn: ({ signal }) => listarSessoes(conta.id, signal),
    retry: false,
  })
  const [confirmacao, setConfirmacao] = useState<SessaoConta | 'todas' | null>(null)
  const [mensagem, setMensagem] = useState('')
  const { enviar, ocupado, erro } = useEnvioAdmin(conta.id)
  const sessoes = consulta.data ?? []
  const podeRevogarTodas = sessoes.length >= 50 || sessoes.some((sessao) => sessao.ativa)

  function confirmar() {
    if (!confirmacao || propria) return
    const todas = confirmacao === 'todas'
    void enviar(() => revogarSessoes(conta.id, todas ? undefined : confirmacao.id), () => {
      setConfirmacao(null)
      setMensagem(todas ? 'Sessões revogadas.' : 'Sessão revogada.')
    })
  }

  return (
    <div className="space-y-2">
      {mensagem && <p role="status">{mensagem}</p>}
      {consulta.isPending && <StateMessage kind="loading" message="Carregando sessões…" />}
      {consulta.isError && (
        <>
          <StateMessage kind="error" message={mensagemAdmin(consulta.error)} />
          <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
        </>
      )}
      {consulta.isSuccess && (sessoes.length === 0 ? (
        <StateMessage kind="empty" message="Nenhuma sessão encontrada." />
      ) : (
        <div className="overflow-x-auto">
          <table className={tabelaPainel}>
            <caption className="sr-only">Sessões da conta</caption>
            <thead>
              <tr>
                <th scope="col">Início</th><th scope="col">Última atividade</th><th scope="col">Status</th>
                {!propria && <th scope="col">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {sessoes.map((sessao, indice) => (
                <tr key={sessao.id}>
                  <td>{formatarAcesso(sessao.criadaEm)}</td>
                  <td>{formatarAcesso(sessao.ultimaAtividadeEm)}</td>
                  <td><StatusBadge variant="neutral" label={sessao.ativa ? 'Ativa' : 'Inativa'} /></td>
                  {!propria && <td>{sessao.ativa && (
                    <Button type="button" variant="clai-outline" disabled={ocupado || Boolean(confirmacao)}
                      aria-label={`Revogar sessão ${indice + 1}`} onClick={() => setConfirmacao(sessao)}>Revogar</Button>
                  )}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {!propria && confirmacao && (
        <>
          <p>{confirmacao === 'todas' ? 'Revogar todas as sessões?' : `Revogar a sessão iniciada em ${formatarAcesso(confirmacao.criadaEm)}?`}</p>
          {erro && <StateMessage kind="error" compact message={mensagemAdmin(erro)} />}
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="clai" disabled={ocupado} onClick={confirmar}>
              {ocupado ? 'Revogando…' : 'Confirmar revogação'}
            </Button>
            <Button type="button" variant="clai-outline" disabled={ocupado} onClick={() => setConfirmacao(null)}>Cancelar</Button>
          </div>
        </>
      )}
      {!confirmacao && (
        <div className="flex flex-wrap gap-3">
          {!propria && <Button type="button" variant="clai-outline" disabled={!podeRevogarTodas}
            onClick={() => setConfirmacao('todas')}>Revogar todas</Button>}
          <Button type="button" variant="clai-outline" onClick={aoFechar}>Fechar</Button>
        </div>
      )}
    </div>
  )
}
