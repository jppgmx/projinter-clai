import { useRef, useState } from 'react'
import { Campo } from '@/components/shared/Campo'
import { CardSecao } from '@/components/shared/CardSecao'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { ContaDialog } from '@/components/admin/ContaDialog'
import { RedefinirSenhaDialog } from '@/components/admin/RedefinirSenhaDialog'
import { SessoesContaDialog } from '@/components/admin/SessoesContaDialog'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/formatDate'
import { sessaoAtual } from '@/services/authFake'
import { useContas } from '@/services/contasService'

const PERFIS = [
  { valor: 'USER', rotulo: 'USER' },
  { valor: 'ADMIN', rotulo: 'ADMIN' },
]
const STATUS = [
  { valor: 'true', rotulo: 'Ativas' },
  { valor: 'false', rotulo: 'Inativas' },
]
const COLUNAS = ['Matrícula', 'Perfil', 'Papéis setoriais', 'Status', 'Último login', 'Ações']

export function ContasAdminPage() {
  const matriculaAtual = sessaoAtual()?.matricula
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState({ busca: '', role: '', ativa: '', pagina: 0, tamanho: 20 })
  const [acao, setAcao] = useState(null)
  const criarRef = useRef(null)
  const acionador = useRef(null)
  const consulta = useContas(filtros)
  const dados = consulta.data

  const filtrar = (campo) => (evento) =>
    setFiltros((atuais) => ({ ...atuais, [campo]: evento.target.value, pagina: 0 }))
  const irParaPagina = (pagina) => setFiltros((atuais) => ({ ...atuais, pagina }))

  function abrirDialogo(evento, proximaAcao) {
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
    <div className="clai-page">
      <PageHeader
        titulo="Administração de contas"
        acao={
          <Button
            ref={criarRef}
            variant="clai"
            onClick={(evento) => abrirDialogo(evento, { tipo: 'criar' })}
          >
            Nova conta
          </Button>
        }
      />

      <CardSecao titulo="Contas cadastradas" className="space-y-4">
        <form
          aria-label="Filtros de contas"
          className="grid items-end gap-3 md:grid-cols-[minmax(0,2fr)_1fr_1fr]"
          onSubmit={(evento) => {
            evento.preventDefault()
            setFiltros((atuais) => ({ ...atuais, busca: busca.trim(), pagina: 0 }))
          }}
        >
          <div className="flex items-end gap-2">
            <Campo
              id="contas-busca"
              type="search"
              label="Buscar por matrícula"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
            />
            <Button type="submit" variant="clai-outline">
              Buscar
            </Button>
          </div>
          <Campo
            tipo="select"
            id="contas-perfil"
            label="Perfil"
            vazio="Todos"
            opcoes={PERFIS}
            value={filtros.role}
            onChange={filtrar('role')}
          />
          <Campo
            tipo="select"
            id="contas-status"
            label="Status"
            vazio="Todos"
            opcoes={STATUS}
            value={filtros.ativa}
            onChange={filtrar('ativa')}
          />
        </form>

        {consulta.isPending && <StateMessage kind="loading" message="Carregando contas…" />}
        {consulta.isError && (
          <ErroComTentativa
            mensagem={consulta.error.message}
            onTentar={() => void consulta.refetch()}
          />
        )}
        {dados && (
          <>
            {dados.conteudo.length === 0 ? (
              <StateMessage kind="empty" message="Nenhuma conta encontrada." />
            ) : (
              <div
                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2"
                role="region"
                aria-label="Tabela de contas"
                tabIndex={0}
              >
                <table className="clai-table min-w-[40rem]">
                  <caption className="sr-only">Contas de funcionários</caption>
                  <thead>
                    <tr>
                      {COLUNAS.map((coluna) => (
                        <th scope="col" key={coluna}>
                          {coluna}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dados.conteudo.map((conta) => {
                      const propria = conta.matricula === matriculaAtual
                      return (
                        <tr key={conta.id} className="align-top">
                          <th scope="row">{conta.matricula}</th>
                          <td>{conta.role}</td>
                          <td className="max-w-60 wrap-anywhere">
                            {conta.papeisSetoriais.join(', ') || 'Nenhum papel'}
                          </td>
                          <td>{conta.ativa ? 'Ativa' : 'Inativa'}</td>
                          <td className="whitespace-nowrap">
                            {conta.ultimoAcessoEm ? (
                              <time dateTime={conta.ultimoAcessoEm}>
                                {formatDateTime(conta.ultimoAcessoEm)}
                              </time>
                            ) : (
                              'Nunca'
                            )}
                          </td>
                          <td>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              {[
                                ['editar', 'Editar', `Editar ${conta.matricula}`, false],
                                [
                                  'status',
                                  conta.ativa ? 'Desativar' : 'Ativar',
                                  `${conta.ativa ? 'Desativar' : 'Ativar'} ${conta.matricula}`,
                                  false,
                                ],
                                ['sessoes', 'Sessões', `Sessões de ${conta.matricula}`, true],
                                [
                                  'senha',
                                  'Redefinir senha',
                                  `Redefinir senha de ${conta.matricula}`,
                                  true,
                                ],
                              ]
                                .filter(([, , , soOutras]) => !(soOutras && propria))
                                .map(([tipo, rotulo, aria], indice) => (
                                  <span key={tipo} className="flex items-center gap-3">
                                    {indice > 0 && (
                                      <span className="text-neutral-400" aria-hidden="true">
                                        |
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      aria-label={aria}
                                      className="clai-link-action"
                                      onClick={(evento) => abrirDialogo(evento, { tipo, conta })}
                                    >
                                      {rotulo}
                                    </button>
                                  </span>
                                ))}
                            </div>
                            {propria && (
                              <p className="mt-2 text-xs text-clai-text">
                                Use “Sair” para encerrar sua sessão. A redefinição da própria senha
                                é restrita.
                              </p>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <nav
              aria-label="Paginação de contas"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <p className="text-sm text-clai-text" aria-live="polite">
                Página {dados.pagina + 1} · {dados.total} {dados.total === 1 ? 'conta' : 'contas'}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="clai-outline"
                  disabled={dados.pagina === 0}
                  onClick={() => irParaPagina(dados.pagina - 1)}
                >
                  Anterior
                </Button>
                <Button
                  variant="clai-outline"
                  disabled={(dados.pagina + 1) * dados.tamanho >= dados.total}
                  onClick={() => irParaPagina(dados.pagina + 1)}
                >
                  Próxima
                </Button>
              </div>
            </nav>
          </>
        )}
      </CardSecao>

      {acao &&
        (acao.tipo === 'sessoes' ? (
          <SessoesContaDialog conta={acao.conta} {...dialogo} />
        ) : acao.tipo === 'senha' ? (
          <RedefinirSenhaDialog conta={acao.conta} {...dialogo} />
        ) : (
          <ContaDialog acao={acao} {...dialogo} />
        ))}
    </div>
  )
}
