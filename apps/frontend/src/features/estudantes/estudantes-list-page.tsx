import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { estudantesApi } from './estudantes-api'

export function EstudantesListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const buscaAtual = searchParams.get('busca') ?? ''
  const [inputBusca, setInputBusca] = useState(buscaAtual)

  const consulta = useQuery({
    queryKey: ['estudantes', buscaAtual],
    queryFn: () => estudantesApi.consultar(buscaAtual),
  })

  function aoSubmeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const termo = inputBusca.trim()
    if (termo) {
      setSearchParams({ busca: termo }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-indigo-700 uppercase">
            Estudantes
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Consultar estudantes</h1>
        </div>
        <Link
          to="/estudantes/novo"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Registrar estudante
        </Link>
      </div>

      <Card className="p-5">
        <form onSubmit={aoSubmeter} role="search" className="flex flex-wrap items-end gap-3">
          <div className="min-w-64 flex-1">
            <label htmlFor="busca" className="block text-sm font-medium text-gray-800">
              Nome ou matrícula
            </label>
            <input
              id="busca"
              name="busca"
              type="search"
              maxLength={150}
              value={inputBusca}
              onChange={(e) => setInputBusca(e.target.value)}
              placeholder="Buscar por nome ou matrícula…"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            <Search aria-hidden="true" className="size-4" />
            Buscar
          </button>
          {buscaAtual && (
            <button
              type="button"
              onClick={() => {
                setInputBusca('')
                setSearchParams({}, { replace: true })
              }}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Limpar filtro
            </button>
          )}
        </form>
      </Card>

      <Card className="p-5">
        {consulta.isPending ? (
          <StateMessage kind="loading" message="Carregando estudantes…" />
        ) : consulta.isError ? (
          <div className="space-y-3">
            <StateMessage
              kind="error"
              message={
                consulta.error instanceof Error
                  ? consulta.error.message
                  : 'Não foi possível consultar os estudantes.'
              }
            />
            <button
              type="button"
              onClick={() => void consulta.refetch()}
              className="text-sm font-medium text-indigo-700 underline"
            >
              Tentar novamente
            </button>
          </div>
        ) : consulta.data.length === 0 ? (
          <StateMessage kind="empty" message="Nenhum estudante encontrado." />
        ) : (
          <div className="space-y-3">
            <p role="status" aria-live="polite" className="text-sm text-gray-600">
              {consulta.data.length} estudante(s) encontrado(s).
            </p>
            <div className="overflow-x-auto" role="region" aria-label="Estudantes encontrados">
              <table className="min-w-full divide-y divide-border text-left text-sm">
                <caption className="sr-only">Estudantes encontrados</caption>
                <thead className="border-b border-border bg-table-header text-xs font-semibold text-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3">Matrícula</th>
                    <th scope="col" className="px-4 py-3">Nome</th>
                    <th scope="col" className="px-4 py-3">Curso</th>
                    <th scope="col" className="px-4 py-3">Turma</th>
                    <th scope="col" className="px-4 py-3">Período de ingresso</th>
                    <th scope="col" className="px-4 py-3">Consulta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {consulta.data.map((estudante) => (
                    <tr key={estudante.matricula} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{estudante.matricula}</td>
                      <td className="px-4 py-3 text-gray-900">{estudante.nomeEstudante}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {estudante.curso?.nomeCurso ?? 'Não informado'}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{estudante.turma}</td>
                      <td className="px-4 py-3 text-gray-700">{estudante.periodoIngresso}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}`}
                            aria-label={`Ver dados e histórico de ${estudante.nomeEstudante}`}
                            className="font-medium text-indigo-700 hover:underline"
                          >
                            Ver dados e histórico
                          </Link>
                          <span className="text-gray-300" aria-hidden="true">|</span>
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}/editar`}
                            className="font-medium text-indigo-700 hover:underline"
                          >
                            Editar cadastro
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
