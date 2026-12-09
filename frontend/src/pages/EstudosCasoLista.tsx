import { useQuery } from '@tanstack/react-query'
import { Search, SquarePen } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { StatusBadge } from '@/components/status-badge'
import { botaoPrimario, botaoSecundario, linkAcao, campoAdmin, tabelaAdmin } from '@/styles/admin'
import { rotuloStatus, variantStatus } from '@/utils/campos-estudo-caso'
import { consultarEstudos } from '@/utils/estudos-caso'

export function EstudosCasoLista() {
  const [params, setParams] = useSearchParams()
  const busca = params.get('busca') ?? ''
  const [termo, setTermo] = useState(busca)
  const consulta = useQuery({ queryKey: ['estudos-caso', busca], queryFn: () => consultarEstudos(busca) })

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setParams(termo.trim() ? { busca: termo.trim() } : {}, { replace: true })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-admin-texto">Estudos de caso</h1>
        <Link to="/estudos-caso/novo" className={botaoPrimario}>
          <SquarePen aria-hidden="true" className="size-6 shrink-0 rounded-full bg-admin-azul-suave p-1 text-admin-azul" />
          Abrir estudo de caso
        </Link>
      </div>

      <Card variant="admin" className="p-4">
        <form onSubmit={buscar} role="search" className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 basis-full text-xs font-medium sm:basis-64">
            Nome ou matrícula
            <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} className={`${campoAdmin} mt-1`} />
          </label>
          <button type="submit" className={botaoPrimario}>
            <Search aria-hidden="true" className="size-6 shrink-0 rounded-full bg-admin-azul-suave p-1 text-admin-azul" />
            Buscar
          </button>
          {busca && (
            <button
              type="button"
              onClick={() => {
                setTermo('')
                setParams({}, { replace: true })
              }}
              className={botaoSecundario}
            >
              Limpar
            </button>
          )}
        </form>
      </Card>

      <Card variant="admin" className="p-4">
        {consulta.isPending ? (
          <StateMessage kind="loading" />
        ) : consulta.isError ? (
          <StateMessage kind="error" message={consulta.error.message} />
        ) : consulta.data.length === 0 ? (
          <StateMessage kind="empty" message="Nenhum estudo de caso encontrado." />
        ) : (
          <div className="overflow-x-auto">
            <table className={tabelaAdmin}>
              <caption className="sr-only">Estudos de caso</caption>
              <thead>
                <tr>{['Nº', 'Estudante', 'Matrícula', 'Período', 'Situação'].map((c) => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              <tbody>
                {consulta.data.map((e) => (
                  <tr key={e.idEstudoCaso}>
                    <td>{e.idEstudoCaso}</td>
                    <td>
                      <Link to={`/estudos-caso/${e.idEstudoCaso}`} className={linkAcao}>{e.nomeEstudante}</Link>
                    </td>
                    <td>{e.matriculaEstudante}</td>
                    <td>{e.periodoLetivo}</td>
                    <td><StatusBadge variant={variantStatus(e.status)} label={rotuloStatus(e.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
