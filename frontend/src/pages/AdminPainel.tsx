import { useQuery } from '@tanstack/react-query'
import { useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { VisaoGeralAdmin } from '@/components/admin/visao-geral'
import { PainelConta } from '@/components/admin/painel-conta'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { linkAcao, tabelaPainel, tentarNovamente, tituloSecao } from '@/styles/clai'
import type { ContaListada, FiltrosContas, PainelConta as Acao, PerfilConta } from '@/types/admin'
import { useSessao } from '@/utils/auth'
import { consultaContas, formatarAcesso, mensagemAdmin } from '@/utils/consulta-admin'

const tamanho = 20

export function AdminPainel() {
  const sessao = useSessao()
  const [filtros, setFiltros] = useState<FiltrosContas>({ pagina: 0, tamanho })
  const [acao, setAcao] = useState<Acao | null>(null)
  const [salvou, setSalvou] = useState(false)
  const origem = useRef<HTMLButtonElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const consulta = useQuery(consultaContas(filtros))
  const pagina = filtros.pagina ?? 0
  const dados = consulta.data
  const ultimaPagina = Math.max(0, Math.ceil((dados?.total ?? 0) / tamanho) - 1)

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const ativa = dados.get('ativa')
    setFiltros({
      busca: String(dados.get('busca')).trim(),
      role: (dados.get('role') || undefined) as PerfilConta | undefined,
      ativa: ativa === '' ? undefined : ativa === 'true',
      pagina: 0,
      tamanho,
    })
  }

  function abrir(evento: MouseEvent<HTMLButtonElement>, painel: Acao) {
    origem.current = evento.currentTarget
    setSalvou(false)
    setAcao(painel)
  }

  function fechar() {
    setAcao(null)
    requestAnimationFrame(() => {
      if (origem.current?.isConnected && !origem.current.disabled) origem.current.focus()
      else titulo.current?.focus()
    })
  }

  return (
    <div className="clai-page">
      <h1 className="clai-title">Administração</h1>
      <VisaoGeralAdmin />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 ref={titulo} tabIndex={-1} className={tituloSecao}>Contas</h2>
        <Button type="button" variant="clai" disabled={Boolean(acao) || !consulta.isSuccess}
          onClick={(e) => abrir(e, { tipo: 'criar' })}>Nova conta</Button>
      </div>
      <Card variant="admin" className="p-4">
        <form onSubmit={buscar} role="search">
          <fieldset disabled={Boolean(acao)} className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 basis-full text-xs font-medium sm:basis-64">
              Buscar por matrícula
              <input type="search" name="busca" className="clai-field mt-1" />
            </label>
            <label className="text-xs font-medium">
              Perfil
              <select name="role" className="clai-field mt-1">
                <option value="">Todos</option><option value="USER">USER</option><option value="ADMIN">ADMIN</option>
              </select>
            </label>
            <label className="text-xs font-medium">
              Status
              <select name="ativa" className="clai-field mt-1">
                <option value="">Todas</option><option value="true">Ativa</option><option value="false">Inativa</option>
              </select>
            </label>
            <Button type="submit" variant="clai">Buscar</Button>
          </fieldset>
        </form>
      </Card>
      {acao && (
        <PainelConta acao={acao} propria={acao.tipo !== 'criar' && acao.conta.id === sessao?.id} aoFechar={fechar}
          aoSalvar={() => { setSalvou(true); fechar() }} />
      )}
      {salvou && <p role="status" className="text-sm text-admin-texto-suave">Conta atualizada.</p>}
      <Card variant="admin" className="p-4">
        {consulta.isPending && <StateMessage kind="loading" />}
        {consulta.isError && (
          <>
            <StateMessage kind="error" message={mensagemAdmin(consulta.error)} />
            <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
          </>
        )}
        {consulta.isSuccess && (
          <>
            {dados?.conteudo.length ? (
              <TabelaContas contas={dados.conteudo} propriaId={sessao?.id} bloqueada={Boolean(acao)} abrir={abrir} />
            ) : <StateMessage kind="empty" message="Nenhuma conta encontrada." />}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p role="status">{dados?.total} {dados?.total === 1 ? 'conta' : 'contas'} · {pagina <= ultimaPagina ? `Página ${pagina + 1} de ${ultimaPagina + 1}` : 'Página sem resultados'}</p>
              <div className="flex flex-wrap gap-3">
                <Button type="button" variant="clai-outline" disabled={Boolean(acao) || pagina === 0}
                  onClick={() => setFiltros({ ...filtros, pagina: Math.min(pagina - 1, ultimaPagina) })}>Anterior</Button>
                <Button type="button" variant="clai-outline" disabled={Boolean(acao) || pagina >= ultimaPagina}
                  onClick={() => setFiltros({ ...filtros, pagina: pagina + 1 })}>Próxima</Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}

function TabelaContas({ contas, propriaId, bloqueada, abrir }: {
  contas: ContaListada[]
  propriaId?: number
  bloqueada: boolean
  abrir: (evento: MouseEvent<HTMLButtonElement>, acao: Acao) => void
}) {
  return (
    <div className="overflow-x-auto">
      <table className={tabelaPainel}>
        <caption className="sr-only">Contas</caption>
        <thead>
          <tr>{['Matrícula', 'Perfil', 'Papéis setoriais', 'Status', 'Último acesso', 'Ações'].map((coluna) => <th key={coluna} scope="col">{coluna}</th>)}</tr>
        </thead>
        <tbody>
          {contas.map((conta) => {
            const propria = conta.id === propriaId
            const acaoStatus = conta.ativa ? 'Desativar' : 'Ativar'
            return (
              <tr key={conta.id}>
                <th scope="row">{conta.matricula}</th>
                <td>{conta.role}</td>
                <td>{conta.papeisSetoriais.join(', ') || '—'}</td>
                <td><StatusBadge variant={conta.ativa ? 'progress' : 'neutral'} label={conta.ativa ? 'Ativa' : 'Inativa'} /></td>
                <td>{conta.ultimoAcessoEm ? formatarAcesso(conta.ultimoAcessoEm) : 'Nunca'}</td>
                <td>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" className={linkAcao} disabled={bloqueada} aria-label={`Editar ${conta.matricula}`}
                      onClick={(e) => abrir(e, { tipo: 'editar', conta })}>Editar</button>
                    {(!propria || !conta.ativa) && <button type="button" className={linkAcao} disabled={bloqueada}
                      aria-label={`${acaoStatus} ${conta.matricula}`} onClick={(e) => abrir(e, { tipo: 'status', conta })}>{acaoStatus}</button>}
                    {!propria && <button type="button" className={linkAcao} disabled={bloqueada}
                      aria-label={`Redefinir senha de ${conta.matricula}`} onClick={(e) => abrir(e, { tipo: 'senha', conta })}>Redefinir senha</button>}
                    <button type="button" className={linkAcao} disabled={bloqueada} aria-label={`Sessões de ${conta.matricula}`}
                      onClick={(e) => abrir(e, { tipo: 'sessoes', conta })}>Sessões</button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
