/*import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/components/shared/Card'
import { StateMessage } from '@/components/shared/StateMessage'
import { estudantesApi } from '@/services/estudantesService'
export function EstudantesListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const buscaAtual = searchParams.get('busca') ?? ''
  const [inputBusca, setInputBusca] = useState(buscaAtual)
  const consulta = useQuery({
    queryKey: ['estudantes', buscaAtual],
    queryFn: () => estudantesApi.consultar(buscaAtual),
  })
  function aoSubmeter(event) {
    event.preventDefault()
    const termo = inputBusca.trim()
    if (termo) {
      setSearchParams({ busca: termo }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }
  return (
    <div className="clai-page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="clai-title">Consultar estudantes</h1>
        </div>
        <Link
          to="/estudantes/novo"
          className="inline-flex items-center gap-2 rounded-clai-control bg-clai-ink px-3 py-2 text-xs font-semibold text-clai-panel hover:bg-clai-text"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Registrar estudante
        </Link>
      </div>

      <Card variant="clai" className="space-y-3 p-4">
        <h2 className="text-[15px] font-semibold">Buscar estudante</h2>
        <form onSubmit={aoSubmeter} role="search" className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 basis-full sm:basis-64">
            <label htmlFor="busca" className="block text-xs font-medium text-clai-ink">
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
              className="clai-field mt-1"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-clai-control bg-clai-ink px-3 py-2 text-xs font-semibold text-clai-panel hover:bg-clai-text"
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
              className="rounded-clai-control border border-clai-control bg-clai-panel px-3 py-2 text-xs font-semibold text-clai-ink hover:bg-clai-subtle"
            >
              Limpar filtro
            </button>
          )}
        </form>
      </Card>

      <Card variant="clai" className="space-y-3 p-4">
        <h2 className="text-[15px] font-semibold">Resultados</h2>
        {consulta.isPending ? (
          <StateMessage compact kind="loading" message="Carregando estudantes…" />
        ) : consulta.isError ? (
          <div className="space-y-3">
            <StateMessage
              compact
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
              className="text-xs font-medium text-clai-active underline"
            >
              Tentar novamente
            </button>
          </div>
        ) : consulta.data.length === 0 ? (
          <StateMessage compact kind="empty" message="Nenhum estudante encontrado." />
        ) : (
          <div className="space-y-3">
            <p role="status" aria-live="polite" className="text-sm text-gray-600">
              {consulta.data.length} estudante(s) encontrado(s).
            </p>
            <div className="overflow-x-auto" role="region" aria-label="Estudantes encontrados">
              <table className="clai-table">
                <caption className="sr-only">Estudantes encontrados</caption>
                <thead>
                  <tr>
                    <th scope="col">Matrícula</th>
                    <th scope="col">Nome</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Turma</th>
                    <th scope="col">Período de ingresso</th>
                    <th scope="col">Consulta</th>
                  </tr>
                </thead>
                <tbody>
                  {consulta.data.map((estudante) => (
                    <tr key={estudante.matricula} className="hover:bg-gray-50">
                      <td className="font-medium text-gray-900">{estudante.matricula}</td>
                      <td className="text-gray-900">{estudante.nomeEstudante}</td>
                      <td className="text-gray-700">
                        {estudante.curso?.nomeCurso ?? 'Não informado'}
                      </td>
                      <td className="text-gray-700">{estudante.turma}</td>
                      <td className="text-gray-700">{estudante.periodoIngresso}</td>
                      <td>
                        <div className="flex w-max items-center gap-2 whitespace-nowrap">
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}`}
                            aria-label={`Ver dados e histórico de ${estudante.nomeEstudante}`}
                            className="font-medium text-clai-active hover:underline"
                          >
                            Ver dados e histórico
                          </Link>
                          <span className="text-gray-300" aria-hidden="true">
                            |
                          </span>
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}/editar`}
                            className="font-medium text-clai-active hover:underline"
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
}*/

import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { estudantesApi } from '@/services/estudantesService'

export function EstudantesListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const buscaAtual = searchParams.get('busca') ?? ''
  const [inputBusca, setInputBusca] = useState(buscaAtual)

  const consulta = useQuery({
    queryKey: ['estudantes', buscaAtual],
    queryFn: () => estudantesApi.consultar(buscaAtual),
  })

  function aoSubmeter(event) {
    event.preventDefault()
    const termo = inputBusca.trim()
    if (termo) {
      setSearchParams({ busca: termo }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  return (
    <div className="clai-page">
      <PageHeader
        titulo="Consultar estudantes"
        acao={
          <Link to="/estudantes/novo" className="clai-btn-primary">
            <UserPlus aria-hidden="true" className="size-4" />
            Registrar estudante
          </Link>
        }
      />

      <CardSecao id="busca-titulo" titulo="Buscar estudante">
        <form onSubmit={aoSubmeter} role="search" className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 basis-full sm:basis-64">
            <label htmlFor="busca" className="clai-label">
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
              className="clai-field mt-1"
            />
          </div>
          <button type="submit" className="clai-btn-primary">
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
              className="clai-btn-secondary"
            >
              Limpar filtro
            </button>
          )}
        </form>
      </CardSecao>

      <CardSecao id="resultados-titulo" titulo="Resultados">
        {consulta.isPending ? (
          <StateMessage kind="loading" message="Carregando estudantes…" />
        ) : consulta.isError ? (
          <div className="space-y-2">
            <StateMessage
              kind="error"
              message={
                consulta.error instanceof Error
                  ? consulta.error.message
                  : 'Não foi possível consultar os estudantes.'
              }
            />
            <button type="button" onClick={() => void consulta.refetch()} className="clai-retry">
              Tentar novamente
            </button>
          </div>
        ) : consulta.data.length === 0 ? (
          <StateMessage kind="empty" message="Nenhum estudante encontrado." />
        ) : (
          <div className="space-y-3">
            <p role="status" aria-live="polite" className="clai-list-text">
              {consulta.data.length} estudante(s) encontrado(s).
            </p>
            <div className="overflow-x-auto" role="region" aria-label="Estudantes encontrados">
              <table className="clai-table">
                <caption className="sr-only">Estudantes encontrados</caption>
                <thead>
                  <tr>
                    <th scope="col">Matrícula</th>
                    <th scope="col">Nome</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Turma</th>
                    <th scope="col">Período de ingresso</th>
                    <th scope="col">Consulta</th>
                  </tr>
                </thead>
                <tbody>
                  {consulta.data.map((estudante) => (
                    <tr key={estudante.matricula} className="hover:bg-clai-subtle">
                      <td className="font-medium text-neutral-950">{estudante.matricula}</td>
                      <td className="text-neutral-950">{estudante.nomeEstudante}</td>
                      <td className="text-neutral-700">{estudante.curso?.nomeCurso ?? 'Não informado'}</td>
                      <td className="text-neutral-700">{estudante.turma}</td>
                      <td className="text-neutral-700">{estudante.periodoIngresso}</td>
                      <td>
                        <div className="flex w-max items-center gap-2 whitespace-nowrap">
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}`}
                            aria-label={`Ver dados e histórico de ${estudante.nomeEstudante}`}
                            className="clai-link-action"
                          >
                            Ver dados e histórico
                          </Link>
                          <span className="text-neutral-400" aria-hidden="true">
                            |
                          </span>
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}/editar`}
                            className="clai-link-action"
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
      </CardSecao>
    </div>
  )
}
