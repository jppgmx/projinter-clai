import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { estudantesApi } from './estudantes-api'

export function EstudantesListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filtros = {
    busca: searchParams.get('busca') ?? '',
    turma: searchParams.get('turma') ?? '',
    idCurso: searchParams.get('idCurso') ?? '',
  }
  const indice = Number(searchParams.get('pagina'))
  const pagina = Number.isSafeInteger(indice) && indice >= 0 ? indice : 0
  const cursos = useQuery({ queryKey: ['cursos'], queryFn: estudantesApi.listarCursos })
  const consulta = useQuery({
    queryKey: ['estudantes', filtros, pagina],
    queryFn: () => estudantesApi.consultarPagina(filtros, pagina),
  })

  function aoSubmeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    for (const [campo, valor] of new FormData(event.currentTarget)) {
      const termo = String(valor).trim()
      if (termo) params.set(campo, termo)
    }
    setSearchParams(params)
  }

  function irParaPagina(destino: number) {
    const params = new URLSearchParams(searchParams)
    if (destino === 0) params.delete('pagina')
    else params.set('pagina', String(destino))
    setSearchParams(params)
  }

  return (
    <div className="clai-page @container">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="clai-title">Consultar estudantes</h1>
        </div>
        <Link
          to="/estudantes/novo"
          className="inline-flex items-center gap-2 rounded-clai-control bg-clai-ink px-3 py-2.5 text-sm font-semibold text-clai-panel hover:bg-clai-text"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Registrar estudante
        </Link>
      </div>

      <Card variant="clai" className="space-y-3 p-4">
        <h2 className="clai-section-title">Buscar estudante</h2>
        <form
          key={searchParams.toString()}
          onSubmit={aoSubmeter}
          role="search"
          className="grid items-end gap-3 @lg:grid-cols-2 @5xl:grid-cols-[2fr_1fr_2fr_auto]"
        >
          <div className="min-w-0">
            <label htmlFor="busca" className="block text-sm font-medium text-clai-ink">
              Nome ou matrícula
            </label>
            <input
              id="busca"
              name="busca"
              type="search"
              maxLength={150}
              defaultValue={filtros.busca}
              placeholder="Buscar por nome ou matrícula…"
              className="clai-field mt-1"
            />
          </div>
          <div>
            <label htmlFor="turma" className="block text-sm font-medium text-clai-ink">
              Turma
            </label>
            <input
              id="turma"
              name="turma"
              maxLength={50}
              defaultValue={filtros.turma}
              placeholder="Turma exata"
              className="clai-field mt-1"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="idCurso" className="block text-sm font-medium text-clai-ink">
              Curso
            </label>
            <select
              key={cursos.isPending ? 'carregando' : 'pronto'}
              id="idCurso"
              name="idCurso"
              defaultValue={filtros.idCurso}
              className="clai-field mt-1"
            >
              <option value="">{cursos.isPending ? 'Carregando cursos…' : 'Todos os cursos'}</option>
              {filtros.idCurso && !cursos.data?.some(c => String(c.idCurso) === filtros.idCurso) && (
                <option value={filtros.idCurso}>Curso {filtros.idCurso}</option>
              )}
              {cursos.data?.map((curso) => (
                <option key={curso.idCurso} value={curso.idCurso}>{curso.nomeCurso}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="clai" size="lg">
              <Search aria-hidden="true" />
              Buscar
            </Button>
            <Button
              type="reset"
              variant="clai-outline"
              size="lg"
              onClick={() => setSearchParams({})}
            >
              Limpar filtros
            </Button>
          </div>
        </form>
        {cursos.isError && (
          <p role="alert" className="text-sm text-red-700">
            Não foi possível carregar os cursos.{' '}
            <button type="button" className="underline" onClick={() => void cursos.refetch()}>
              Tentar novamente
            </button>
          </p>
        )}

        <h2 className="clai-section-title border-t border-clai-divider pt-3">Resultados</h2>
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
              className="text-sm font-medium text-clai-active underline"
            >
              Tentar novamente
            </button>
          </div>
        ) : consulta.data.itens.length === 0 && pagina > 0 ? (
          <div className="space-y-2">
            <StateMessage compact kind="empty" message="Esta página não possui estudantes." />
            <Button variant="clai-outline" onClick={() => irParaPagina(0)}>Voltar à primeira página</Button>
          </div>
        ) : consulta.data.itens.length === 0 ? (
          <StateMessage compact kind="empty" message="Nenhum estudante encontrado." />
        ) : (
          <div className="space-y-3">
            <p role="status" aria-live="polite" className="text-sm text-gray-600">
              Exibindo {consulta.data.pagina * consulta.data.tamanho + 1} a{' '}
              {consulta.data.pagina * consulta.data.tamanho + consulta.data.itens.length} de{' '}
              {consulta.data.totalRegistros} {consulta.data.totalRegistros === 1 ? 'estudante' : 'estudantes'}
            </p>
            <div className="overflow-x-auto rounded-lg border border-clai-divider" role="region" aria-label="Estudantes encontrados">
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
                  {consulta.data.itens.map((estudante) => (
                    <tr key={estudante.matricula} className="hover:bg-gray-50">
                      <td className="font-medium tabular-nums text-gray-900">{estudante.matricula}</td>
                      <td className="text-base font-semibold text-gray-900">{estudante.nomeEstudante}</td>
                      <td className="text-gray-700">
                        {estudante.curso?.nomeCurso ?? 'Não informado'}
                      </td>
                      <td className="text-gray-700">{estudante.turma}</td>
                      <td className="text-gray-700">{estudante.periodoIngresso}</td>
                      <td>
                        <div className="flex min-w-40 flex-col items-start gap-1 @6xl:flex-row @6xl:items-center @6xl:gap-2">
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}`}
                            aria-label={`Ver dados e histórico de ${estudante.nomeEstudante}`}
                            className="font-medium text-clai-active hover:underline"
                          >
                            Ver dados e histórico
                          </Link>
                          <span className="hidden text-gray-300 @6xl:inline" aria-hidden="true">|</span>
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
            <nav aria-label="Paginação de estudantes" className="flex flex-wrap items-center justify-end gap-3">
              <Button variant="clai-outline" disabled={pagina === 0} onClick={() => irParaPagina(pagina - 1)}>
                Anterior
              </Button>
              <span className="text-sm font-medium tabular-nums">Página {consulta.data.pagina + 1} de {consulta.data.totalPaginas}</span>
              <Button
                variant="clai-outline"
                disabled={pagina + 1 >= consulta.data.totalPaginas}
                onClick={() => irParaPagina(pagina + 1)}
              >
                Próxima
              </Button>
            </nav>
          </div>
        )}
      </Card>
    </div>
  )
}
