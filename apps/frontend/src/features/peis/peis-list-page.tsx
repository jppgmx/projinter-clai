import { useQuery } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { acessoNegado } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { peisApi } from './peis-api'
import { SituacaoPei } from './pei-secoes'

export function PeisListPage() {
  const [params, navegar] = useSearchParams()
  const retorno = params.size ? `/peis?${params}` : '/peis'
  const filtros = new URLSearchParams()
  for (const chave of ['nome', 'matricula', 'ativo']) {
    const valor = params.get(chave)?.trim()
    if (valor) filtros.set(chave, valor)
  }
  const indice = Number(params.get('pagina'))
  const pagina = Number.isSafeInteger(indice) && indice > 0 ? indice : 0
  filtros.set('pagina', String(pagina))
  filtros.set('tamanho', '10')
  const consulta = useQuery({
    queryKey: ['peis', 'lista', filtros.toString()],
    queryFn: () => peisApi.listar(filtros),
    throwOnError: (erro: Error) => acessoNegado(erro),
  })
  const dados = consulta.data

  function irPara(destino: number) {
    const novos = new URLSearchParams(params)
    novos.set('pagina', String(destino))
    navegar(novos)
  }

  return (
    <div className="clai-page @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="clai-title">Planos educacionais individualizados</h1>
        <Button variant="clai" asChild>
          <Link to="/peis/novo" state={{ retorno }}><Plus aria-hidden="true" /> Novo PEI</Link>
        </Button>
      </div>
      <Card variant="clai" className="space-y-4 p-4">
        <form
          role="search"
          key={params.toString()}
          className="grid items-end gap-3 @lg:grid-cols-2 @5xl:grid-cols-[2fr_1fr_1fr_auto]"
          onSubmit={event => {
            event.preventDefault()
            const novos = new URLSearchParams()
            for (const [campo, valor] of new FormData(event.currentTarget)) {
              if (String(valor).trim()) novos.set(campo, String(valor).trim())
            }
            navegar(novos)
          }}
        >
          <label className="text-sm font-medium">Nome do estudante
            <input className="clai-field mt-1" name="nome" type="search" maxLength={150} defaultValue={params.get('nome') ?? ''} />
          </label>
          <label className="text-sm font-medium">Matrícula
            <input className="clai-field mt-1" name="matricula" maxLength={30} defaultValue={params.get('matricula') ?? ''} />
          </label>
          <label className="text-sm font-medium">Situação
            <select className="clai-field mt-1" name="ativo" defaultValue={params.get('ativo') ?? ''}>
              <option value="">Todas</option>
              <option value="true">Ativo</option>
              <option value="false">Arquivado</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <Button variant="clai" type="submit"><Search aria-hidden="true" /> Buscar</Button>
            <Button variant="clai-outline" type="reset" onClick={() => navegar({})}>Limpar</Button>
          </div>
        </form>
        {consulta.isPending && <StateMessage kind="loading" />}
        {consulta.isError && (
          <div>
            <StateMessage kind="error" message={consulta.error.message} />
            <Button variant="clai-outline" onClick={() => void consulta.refetch()}>Tentar novamente</Button>
          </div>
        )}
        {dados && !dados.itens.length && (
          <div>
            <StateMessage kind="empty" message="Nenhum PEI encontrado." />
            {pagina > 0 && <Button onClick={() => irPara(0)}>Voltar à primeira página</Button>}
          </div>
        )}
        {dados && dados.itens.length > 0 && (
          <>
            <div className="overflow-x-auto rounded-lg border border-clai-divider">
              <table className="clai-table @max-3xl:block" aria-label="Planos encontrados">
                <thead className="@max-3xl:sr-only">
                  <tr>
                    <th scope="col">Estudante</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Período</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody className="@max-3xl:block">
                  {dados.itens.map(pei => (
                    <tr key={pei.idPei} className="@max-3xl:grid @max-3xl:grid-cols-[1fr_auto] @max-3xl:items-center @max-3xl:py-2 @max-3xl:[&>td]:py-1">
                      <td className="min-w-0 wrap-anywhere">
                        <span className="block font-semibold">{pei.nomeEstudante}</span>
                        <span className="text-xs text-clai-text">{pei.matriculaEstudante}</span>
                      </td>
                      <td className="col-span-full wrap-anywhere">{pei.nomeCurso}</td>
                      <td><span className="hidden @max-3xl:inline">Período </span>{pei.periodoLetivo}</td>
                      <td className="col-start-2 row-start-1"><SituacaoPei ativo={pei.ativo} /></td>
                      <td>
                        <Link className="font-medium whitespace-nowrap text-clai-active hover:underline"
                          state={{ retorno }} to={`/peis/${pei.idPei}`}>
                          Ver PEI
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="Paginação de PEIs" className="flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-auto">{dados.totalRegistros} {dados.totalRegistros === 1 ? 'plano' : 'planos'}</span>
              <Button variant="clai-outline" disabled={!pagina} onClick={() => irPara(pagina - 1)}>Anterior</Button>
              <span>Página {pagina + 1} de {dados.totalPaginas}</span>
              <Button variant="clai-outline" disabled={pagina + 1 >= dados.totalPaginas} onClick={() => irPara(pagina + 1)}>Próxima</Button>
            </nav>
          </>
        )}
      </Card>
    </div>
  )
}
