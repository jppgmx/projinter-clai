import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { Button } from '@/components/ui/button'
import { estudantesApi } from '@/services/estudantesService'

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

  function aoSubmeter(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    for (const [campo, valor] of new FormData(event.currentTarget)) {
      const termo = String(valor).trim()
      if (termo) params.set(campo, termo)
    }
    setSearchParams(params)
  }

  function irParaPagina(destino) {
    const params = new URLSearchParams(searchParams)
    if (destino === 0) params.delete('pagina')
    else params.set('pagina', String(destino))
    setSearchParams(params)
  }

  return (
    <div className="clai-page @container">
      <PageHeader
        titulo="Consultar estudantes"
        acao={
          <Link to="/estudantes/novo" className="clai-btn-primary">
            <UserPlus aria-hidden="true" className="size-4" />
            Registrar estudante
          </Link>
        }
      />

      <CardSecao id="busca-titulo" titulo="Buscar estudante" className="space-y-3">
        <form
          key={searchParams.toString()}
          onSubmit={aoSubmeter}
          role="search"
          className="grid items-end gap-3 @lg:grid-cols-2 @5xl:grid-cols-[2fr_1fr_2fr_auto]"
        >
          <div className="min-w-0">
            <label htmlFor="busca" className="clai-label">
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
            <label htmlFor="turma" className="clai-label">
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
            <label htmlFor="idCurso" className="clai-label">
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

      </CardSecao>

      <CardSecao id="resultados-titulo" titulo="Resultados">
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
              className="clai-retry"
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
            <p role="status" aria-live="polite" className="text-sm text-neutral-600">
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
                    <tr key={estudante.matricula} className="hover:bg-clai-subtle">
                      <td className="font-medium tabular-nums text-neutral-900">{estudante.matricula}</td>
                      <td className="text-base font-semibold text-neutral-900">{estudante.nomeEstudante}</td>
                      <td className="text-neutral-700">
                        {estudante.curso?.nomeCurso ?? 'Não informado'}
                      </td>
                      <td className="text-neutral-700">{estudante.turma}</td>
                      <td className="text-neutral-700">{estudante.periodoIngresso}</td>
                      <td>
                        <div className="flex min-w-40 flex-col items-start gap-1 @6xl:flex-row @6xl:items-center @6xl:gap-2">
                          <Link
                            to={`/estudantes/${encodeURIComponent(estudante.matricula)}`}
                            aria-label={`Ver dados e histórico de ${estudante.nomeEstudante}`}
                            className="clai-link-action"
                          >
                            Ver dados e histórico
                          </Link>
                          <span className="hidden text-neutral-300 @6xl:inline" aria-hidden="true">|</span>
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
      </CardSecao>
    </div>
  )
}
