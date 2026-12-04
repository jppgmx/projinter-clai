import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type MouseEvent } from 'react'
import { sessaoQueryKey, type Identidade } from '@/features/auth/auth-api'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { formatDateTime } from '@/shared/utils/format-date'
import { type Conta, type FiltrosContas, useContas } from './contas-api'
import { classeCampo, ContaDialog, type AcaoConta } from './conta-dialog'
import { RedefinirSenhaDialog } from './redefinir-senha-dialog'
import { SessoesContaDialog } from './sessoes-conta-dialog'

type AcaoPainel = AcaoConta | { tipo: 'sessoes'; conta: Conta } | { tipo: 'senha'; conta: Conta }

const tabelaCelula = 'px-4 py-3 align-top'

export function ContasAdminPage() {
  const queryClient = useQueryClient()
  const [idAdministrador] = useState(() => queryClient.getQueryData<Identidade>(sessaoQueryKey)?.id)
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState<FiltrosContas>({
    busca: '', role: '', ativa: '', pagina: 0, tamanho: 20,
  })
  const [acao, setAcao] = useState<AcaoPainel | null>(null)
  const criarRef = useRef<HTMLButtonElement>(null)
  const acionador = useRef<HTMLButtonElement>(null)
  const consulta = useContas(filtros)
  const dados = consulta.data

  function abrirDialogo(evento: MouseEvent<HTMLButtonElement>, proximaAcao: AcaoPainel) {
    acionador.current = evento.currentTarget
    setAcao(proximaAcao)
  }

  const dialogo = {
    aoFechar: () => setAcao(null),
    restaurarFoco: () => {
      const botao = acionador.current?.isConnected ? acionador.current : criarRef.current
      botao?.focus()
    },
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-semibold">Administração de contas</h1>
        <Button ref={criarRef} size="lg" onClick={(evento) => abrirDialogo(evento, { tipo: 'criar' })}>
          Nova conta
        </Button>
      </header>
      <Card className="space-y-4 p-4 sm:p-6">
        <form
          aria-label="Filtros de contas"
          className="grid gap-3 md:grid-cols-[minmax(0,2fr)_1fr_1fr]"
          onSubmit={(evento) => {
            evento.preventDefault()
            setFiltros((atuais) => ({ ...atuais, busca: busca.trim(), pagina: 0 }))
          }}
        >
          <div className="space-y-1">
            <label htmlFor="contas-busca">Buscar por matrícula</label>
            <div className="flex items-center gap-2">
              <input type="search" id="contas-busca" className={`${classeCampo} min-w-0`} value={busca}
                onChange={(evento) => setBusca(evento.target.value)} />
              <Button type="submit" variant="outline">Buscar</Button>
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="contas-perfil">Perfil</label>
            <select id="contas-perfil" className={classeCampo} value={filtros.role}
              onChange={(evento) => {
                const role = evento.target.value as FiltrosContas['role']
                setFiltros((atuais) => ({ ...atuais, role, pagina: 0 }))
              }}>
              <option value="">Todos</option>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="contas-status">Status</label>
            <select id="contas-status" className={classeCampo} value={filtros.ativa}
              onChange={(evento) => {
                const ativa = evento.target.value as FiltrosContas['ativa']
                setFiltros((atuais) => ({ ...atuais, ativa, pagina: 0 }))
              }}>
              <option value="">Todos</option>
              <option value="true">Ativas</option>
              <option value="false">Inativas</option>
            </select>
          </div>
        </form>

        {consulta.isPending && <StateMessage kind="loading" message="Carregando contas…" />}
        {consulta.isError && (
          <div>
            <StateMessage kind="error" message={consulta.error.message} />
            <Button variant="outline" onClick={() => void consulta.refetch()}>Tentar novamente</Button>
          </div>
        )}
        {consulta.isSuccess && dados && (
          <>
            {dados.conteudo.length === 0 ? (
              <StateMessage kind="empty" message="Nenhuma conta encontrada." />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" role="region"
                aria-label="Tabela de contas" tabIndex={0}
              >
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <caption className="sr-only">Contas de funcionários</caption>
                  <thead className="bg-muted">
                    <tr>
                      {['Matrícula', 'Perfil', 'Papéis setoriais', 'Status', 'Último login', 'Ações'].map((coluna) => (
                        <th scope="col" key={coluna} className={tabelaCelula}>{coluna}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {dados.conteudo.map((conta) => (
                      <tr key={conta.id}>
                        <th scope="row" className={tabelaCelula}>{conta.matricula}</th>
                        <td className={tabelaCelula}>{conta.role}</td>
                        <td className={`${tabelaCelula} max-w-60 wrap-anywhere`}>{conta.papeisSetoriais.join(', ') || 'Nenhum papel'}</td>
                        <td className={tabelaCelula}>{conta.ativa ? 'Ativa' : 'Inativa'}</td>
                        <td className={`${tabelaCelula} whitespace-nowrap`}>
                          {conta.ultimoAcessoEm ? (
                            <time dateTime={conta.ultimoAcessoEm}>{formatDateTime(conta.ultimoAcessoEm)}</time>
                          ) : 'Nunca'}
                        </td>
                        <td className={tabelaCelula}>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="outline" aria-label={`Editar ${conta.matricula}`}
                              onClick={(evento) => abrirDialogo(evento, { tipo: 'editar', conta })}>Editar</Button>
                            <Button variant="outline" aria-label={`${conta.ativa ? 'Desativar' : 'Ativar'} ${conta.matricula}`}
                              onClick={(evento) => abrirDialogo(evento, { tipo: 'status', conta })}>
                              {conta.ativa ? 'Desativar' : 'Ativar'}
                            </Button>
                            {idAdministrador !== undefined && conta.id !== idAdministrador && (
                              <>
                                <Button variant="outline" aria-label={`Sessões de ${conta.matricula}`}
                                  onClick={(evento) => abrirDialogo(evento, { tipo: 'sessoes', conta })}>Sessões</Button>
                                <Button variant="outline" aria-label={`Redefinir senha de ${conta.matricula}`}
                                  onClick={(evento) => abrirDialogo(evento, { tipo: 'senha', conta })}>Redefinir senha</Button>
                              </>
                            )}
                          </div>
                          {conta.id === idAdministrador && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              Use “Sair” para encerrar sua sessão. A redefinição da própria senha é restrita.
                            </p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <nav aria-label="Paginação de contas" className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Página {dados.pagina + 1} · {dados.total} {dados.total === 1 ? 'conta' : 'contas'}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" disabled={dados.pagina === 0}
                  onClick={() => setFiltros((atuais) => ({ ...atuais, pagina: dados.pagina - 1 }))}>Anterior</Button>
                <Button variant="outline" disabled={(dados.pagina + 1) * dados.tamanho >= dados.total}
                  onClick={() => setFiltros((atuais) => ({ ...atuais, pagina: dados.pagina + 1 }))}>Próxima</Button>
              </div>
            </nav>
          </>
        )}
      </Card>
      {acao && (acao.tipo === 'sessoes' ? <SessoesContaDialog conta={acao.conta} {...dialogo} />
        : acao.tipo === 'senha' ? <RedefinirSenhaDialog conta={acao.conta} {...dialogo} />
        : <ContaDialog acao={acao} {...dialogo} />)}
    </div>
  )
}
