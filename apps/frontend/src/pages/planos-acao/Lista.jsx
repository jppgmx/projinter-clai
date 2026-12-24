import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertDialog } from 'radix-ui'
import { ApiError } from '@/services/apiError'
import { CardSecao } from '@/components/shared/CardSecao'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { Button } from '@/components/ui/button'
import { planosAcaoApi, planosAcaoQuery } from '@/services/planosAcaoService'
export function PlanosAcaoListPage() {
  const consulta = useQuery(planosAcaoQuery)
  const queryClient = useQueryClient()
  const [idExclusao, setIdExclusao] = useState(null)
  const linkCriar = useRef(null)
  const exclusao = useMutation({
    retry: false,
    mutationFn: planosAcaoApi.excluir,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: planosAcaoQuery.queryKey, exact: true })
      setIdExclusao(null)
    },
  })
  const statusErro = exclusao.error instanceof ApiError ? exclusao.error.status : undefined
  return (
    <div className="clai-page">
      <PageHeader
        titulo="Planos de ação"
        acao={
          <Link ref={linkCriar} to="/planos-acao/novo" className="clai-btn-primary">
            Criar plano
          </Link>
        }
      />
      <CardSecao titulo="Planos cadastrados">
        {consulta.isPending && <StateMessage kind="loading" message="Carregando planos…" />}
        {consulta.isError && (
          <ErroComTentativa
            mensagem={consulta.error.message}
            onTentar={() => void consulta.refetch()}
          />
        )}
        {consulta.isSuccess && consulta.data.length === 0 && (
          <StateMessage kind="empty" message="Nenhum plano de ação cadastrado." />
        )}
        {consulta.data && consulta.data.length > 0 && (
          <div className="overflow-x-auto" role="region" aria-label="Planos de ação">
            <table className="clai-table">
              <caption className="sr-only">Planos de ação</caption>
              <thead>
                <tr>
                  {[
                    'Plano',
                    'Matrícula',
                    'Estudo de caso',
                    'Período letivo',
                    'Data de emissão',
                    'Ações',
                  ].map((titulo) => (
                    <th key={titulo} scope="col">
                      {titulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {consulta.data.map((plano) => (
                  <tr key={plano.idPlanoAcao} className="hover:bg-clai-subtle">
                    <th scope="row" className="font-medium text-neutral-950">
                      {plano.idPlanoAcao}
                    </th>
                    <td className="text-neutral-700">{plano.matriculaEstudante}</td>
                    <td className="text-neutral-700">{plano.idEstudoCaso}</td>
                    <td className="text-neutral-700">{plano.periodoLetivo}</td>
                    <td className="text-neutral-700">{plano.dataEmissao}</td>
                    <td>
                      <div className="flex items-center gap-3 whitespace-nowrap">
                        <Link
                          to={`/planos-acao/${plano.idPlanoAcao}/editar`}
                          aria-label={`Editar plano ${plano.idPlanoAcao}`}
                          className="clai-link-action"
                        >
                          Editar
                        </Link>
                        <span className="text-neutral-400" aria-hidden="true">
                          |
                        </span>
                        <AlertDialog.Root
                          open={idExclusao === plano.idPlanoAcao}
                          onOpenChange={(aberto) => {
                            if (exclusao.isPending) return
                            exclusao.reset()
                            setIdExclusao(aberto ? plano.idPlanoAcao : null)
                          }}
                        >
                          <AlertDialog.Trigger asChild>
                            <button
                              type="button"
                              aria-label={`Excluir plano ${plano.idPlanoAcao}`}
                              className="clai-link-action text-red-700"
                            >
                              Excluir
                            </button>
                          </AlertDialog.Trigger>
                          <AlertDialog.Portal>
                            <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
                            <AlertDialog.Content
                              className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-xl border border-clai-card-border bg-clai-panel p-6 text-clai-ink shadow-lg"
                              onEscapeKeyDown={(event) => {
                                if (exclusao.isPending) event.preventDefault()
                              }}
                              onCloseAutoFocus={(event) => {
                                const planos = queryClient.getQueryData(planosAcaoQuery.queryKey)
                                if (
                                  !planos?.some((item) => item.idPlanoAcao === plano.idPlanoAcao)
                                ) {
                                  event.preventDefault()
                                  linkCriar.current?.focus()
                                }
                              }}
                            >
                              <AlertDialog.Title className="text-lg font-semibold">
                                Excluir plano {plano.idPlanoAcao}?
                              </AlertDialog.Title>
                              <AlertDialog.Description className="text-sm text-clai-text">
                                A exclusão é definitiva.
                              </AlertDialog.Description>
                              {exclusao.error && (
                                <StateMessage kind="error" message={exclusao.error.message} />
                              )}
                              <div className="flex flex-wrap justify-end gap-2">
                                <AlertDialog.Cancel asChild>
                                  <Button variant="clai-outline" disabled={exclusao.isPending}>
                                    Cancelar
                                  </Button>
                                </AlertDialog.Cancel>
                                {statusErro === 404 || statusErro === 409 ? (
                                  <Button
                                    variant="clai-outline"
                                    onClick={async () => {
                                      const resultado = await consulta.refetch()
                                      if (resultado.isSuccess) {
                                        exclusao.reset()
                                        setIdExclusao(null)
                                      }
                                    }}
                                  >
                                    Atualizar lista
                                  </Button>
                                ) : (
                                  <Button
                                    variant="destructive"
                                    disabled={exclusao.isPending}
                                    onClick={() => exclusao.mutate(plano.idPlanoAcao)}
                                  >
                                    {exclusao.isPending ? 'Excluindo…' : 'Confirmar exclusão'}
                                  </Button>
                                )}
                              </div>
                            </AlertDialog.Content>
                          </AlertDialog.Portal>
                        </AlertDialog.Root>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardSecao>
    </div>
  )
}
