import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, botaoSecundario, linkAcao, campoAdmin, tabelaAdmin } from '@/styles/admin'
import { listarResumosEstudantes } from '@/utils/estudantes'

export function EstudantesLista() {
  const [params, setParams] = useSearchParams()
  const busca = params.get('busca') ?? ''
  const [termo, setTermo] = useState(busca)
  const consulta = useQuery({ queryKey: ['estudantes', busca], queryFn: () => listarResumosEstudantes(busca) })

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setParams(termo.trim() ? { busca: termo.trim() } : {}, { replace: true })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-admin-texto">Estudantes</h1>
        <Link to="/estudantes/novo" className={botaoPrimario}>
          <UserPlus aria-hidden="true" className="size-6 shrink-0 rounded-full bg-admin-azul-suave p-1 text-admin-azul" />
          Novo estudante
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
          <StateMessage kind="empty" message="Nenhum estudante encontrado." />
        ) : (
          <div className="overflow-x-auto">
            <table className={tabelaAdmin}>
              <thead>
                <tr>
                  {['Matrícula', 'Nome', 'Curso', 'Turma', 'Período'].map((c) => (
                    <th key={c} scope="col">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {consulta.data.map((e) => (
                  <tr key={e.matricula}>
                    <td>{e.matricula}</td>
                    <td>
                      <Link to={`/estudantes/${encodeURIComponent(e.matricula)}`} className={linkAcao}>
                        {e.nomeEstudante}
                      </Link>
                    </td>
                    <td>{e.curso.nomeCurso}</td>
                    <td>{e.turma}</td>
                    <td>{e.periodoIngresso}</td>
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
