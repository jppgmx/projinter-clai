import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, SquarePen } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, botaoSecundario, linkAcao, tabelaPainel, tentarNovamente, tituloSecao } from '@/styles/clai'
import { consultaPlanos, formatarEmissao } from '@/utils/consulta-planos-acao'
import { listarEstudantes } from '@/utils/estudantes'
import { excluirPlano } from '@/utils/planos-acao'

export function PlanosAcaoLista() {
  const [params, setParams] = useSearchParams()
  const busca = params.get('busca') ?? ''
  const [termo, setTermo] = useState(busca)
  const [confirmacao, setConfirmacao] = useState<number | null>(null)
  const cliente = useQueryClient()
  const consulta = useQuery(consultaPlanos)
  const estudantes = useQuery({
    queryKey: ['estudantes-completos'],
    queryFn: () => listarEstudantes(),
    enabled: Boolean(consulta.data?.length),
  })
  const exclusao = useMutation({
    mutationFn: excluirPlano,
    onSuccess: async (_, id) => {
      await cliente.cancelQueries(consultaPlanos)
      cliente.setQueryData(consultaPlanos.queryKey, (lista) => lista?.filter((plano) => plano.idPlanoAcao !== id))
      setConfirmacao(null)
      void cliente.invalidateQueries(consultaPlanos)
    },
  })

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setParams(termo.trim() ? { busca: termo.trim() } : {}, { replace: true })
  }

  const filtro = busca.trim().toLocaleLowerCase('pt-BR')
  const planos = consulta.data?.filter((plano) =>
    [plano.matriculaEstudante, String(plano.idEstudoCaso), plano.periodoLetivo]
      .some((valor) => valor.toLocaleLowerCase('pt-BR').includes(filtro)),
  ) ?? []
  const nomes = new Map(estudantes.data?.map((item) => [item.matricula, item.nomeEstudante]))

  return (
    <div className="clai-page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="clai-title">Planos de ação</h1>
        <Link to="/planos-acao/novo" className={botaoPrimario}>
          <SquarePen aria-hidden="true" className="size-6 shrink-0 rounded-full bg-admin-azul-suave p-1 text-admin-azul" />
          Novo plano
        </Link>
      </div>

      <Card variant="admin" className="p-4">
        <form onSubmit={buscar} role="search" className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 basis-full text-xs font-medium sm:basis-64">
            Matrícula, nº do estudo ou período
            <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} className="clai-field mt-1" />
          </label>
          <button type="submit" className={botaoPrimario}>
            <Search aria-hidden="true" className="size-6 shrink-0 rounded-full bg-admin-azul-suave p-1 text-admin-azul" />
            Buscar
          </button>
          {busca && (
            <button type="button" className={botaoSecundario} onClick={() => {
              setTermo('')
              setParams({}, { replace: true })
            }}>Limpar</button>
          )}
        </form>
      </Card>

      {confirmacao !== null && (
        <Card variant="admin" className="space-y-2 p-4">
          <section aria-labelledby="confirmar-exclusao" className="space-y-2">
            <h2 id="confirmar-exclusao" className={tituloSecao}>Excluir plano de ação #{confirmacao}?</h2>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={botaoPrimario} disabled={exclusao.isPending}
                onClick={() => exclusao.mutate(confirmacao)}>
                {exclusao.isPending ? 'Excluindo…' : 'Confirmar exclusão'}
              </button>
              <button type="button" className={botaoSecundario} disabled={exclusao.isPending}
                onClick={() => setConfirmacao(null)}>Cancelar</button>
            </div>
            {exclusao.isError && <StateMessage kind="error" compact message={exclusao.error.message} />}
          </section>
        </Card>
      )}
      {exclusao.isSuccess && confirmacao === null && <p role="status" className="text-sm text-admin-texto-suave">Plano de ação excluído.</p>}

      <Card variant="admin" className="p-4">
        {consulta.isPending || (planos.length > 0 && estudantes.isPending) ? (
          <StateMessage kind="loading" />
        ) : consulta.isError ? (
          <>
            <StateMessage kind="error" message={consulta.error.message} />
            <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
          </>
        ) : planos.length === 0 ? (
          <StateMessage kind="empty" message="Nenhum plano de ação encontrado." />
        ) : (
          <>
            {estudantes.isError && (
              <>
                <StateMessage kind="error" compact message="Não foi possível carregar os nomes dos estudantes." />
                <button type="button" className={tentarNovamente} onClick={() => void estudantes.refetch()}>Tentar novamente</button>
              </>
            )}
            <div className="overflow-x-auto">
              <table className={tabelaPainel}>
                <caption className="sr-only">Planos de ação</caption>
                <thead>
                  <tr>{['Nº do plano', 'Matrícula', 'Nome do estudante', 'Nº do estudo', 'Período', 'Emissão', 'Ações'].map((coluna) => <th key={coluna} scope="col">{coluna}</th>)}</tr>
                </thead>
                <tbody>
                  {planos.map((plano) => (
                    <tr key={plano.idPlanoAcao}>
                      <td>{plano.idPlanoAcao}</td>
                      <td>{plano.matriculaEstudante}</td>
                      <td>{nomes.get(plano.matriculaEstudante) ?? '—'}</td>
                      <td>{plano.idEstudoCaso}</td>
                      <td>{plano.periodoLetivo}</td>
                      <td>{formatarEmissao(plano.dataEmissao)}</td>
                      <td>
                        <Link to={`/planos-acao/${plano.idPlanoAcao}`} className={linkAcao} aria-label={`Abrir plano #${plano.idPlanoAcao}`}>Abrir</Link>
                        {' · '}
                        <button type="button" className={linkAcao} disabled={exclusao.isPending}
                          aria-label={`Excluir plano #${plano.idPlanoAcao}`}
                          onClick={() => { exclusao.reset(); setConfirmacao(plano.idPlanoAcao) }}>Excluir</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
