import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertDialog } from 'radix-ui'
import { ApiError } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { planosAcaoApi, planosAcaoQuery } from './planos-acao-api'

export function PlanosAcaoListPage() {
  const consulta = useQuery(planosAcaoQuery)
  const queryClient = useQueryClient()
  const [idExclusao, setIdExclusao] = useState<number | null>(null)
  const linkCriar = useRef<HTMLAnchorElement>(null)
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
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Planos de ação</h1>
        <Button asChild><Link ref={linkCriar} to="/planos-acao/novo">Criar plano</Link></Button>
      </div>
      <Card className="overflow-x-auto">
        {consulta.isPending && <StateMessage kind="loading" message="Carregando planos…" />}
        {consulta.isError && (
          <div className="pb-4">
            <StateMessage kind="error" message={consulta.error.message} />
            <Button className="ml-4" variant="outline" onClick={() => void consulta.refetch()}>
              Tentar novamente
            </Button>
          </div>
        )}
        {consulta.isSuccess && consulta.data.length === 0 && (
          <StateMessage kind="empty" message="Nenhum plano de ação cadastrado." />
        )}
        {consulta.data && consulta.data.length > 0 && (
          <table aria-label="Planos de ação" className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Plano', 'Matrícula', 'Estudo de caso', 'Período letivo', 'Data de emissão', 'Ações'].map(
                  (titulo) => <th key={titulo} scope="col" className="px-4 py-3">{titulo}</th>,
                )}
              </tr>
            </thead>
            <tbody>
              {consulta.data.map((plano) => (
                <tr key={plano.idPlanoAcao} className="border-t border-slate-200">
                  <th scope="row" className="px-4 py-3">{plano.idPlanoAcao}</th>
                  <td className="px-4 py-3">{plano.matriculaEstudante}</td>
                  <td className="px-4 py-3">{plano.idEstudoCaso}</td>
                  <td className="px-4 py-3">{plano.periodoLetivo}</td>
                  <td className="px-4 py-3">{plano.dataEmissao}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button variant="outline" asChild>
                        <Link to={`/planos-acao/${plano.idPlanoAcao}/editar`} aria-label={`Editar plano ${plano.idPlanoAcao}`}>
                          Editar
                        </Link>
                      </Button>
                      <AlertDialog.Root
                        open={idExclusao === plano.idPlanoAcao}
                        onOpenChange={(aberto) => {
                          if (exclusao.isPending) return
                          exclusao.reset()
                          setIdExclusao(aberto ? plano.idPlanoAcao : null)
                        }}
                      >
                        <AlertDialog.Trigger asChild>
                          <Button variant="destructive" aria-label={`Excluir plano ${plano.idPlanoAcao}`}>Excluir</Button>
                        </AlertDialog.Trigger>
                        <AlertDialog.Portal>
                          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
                          <AlertDialog.Content
                            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-lg bg-white p-6 shadow-lg"
                            onEscapeKeyDown={(event) => { if (exclusao.isPending) event.preventDefault() }}
                            onCloseAutoFocus={(event) => {
                              const planos = queryClient.getQueryData(planosAcaoQuery.queryKey)
                              if (!planos?.some((item) => item.idPlanoAcao === plano.idPlanoAcao)) {
                                event.preventDefault()
                                linkCriar.current?.focus()
                              }
                            }}
                          >
                            <AlertDialog.Title className="text-lg font-bold">
                              Excluir plano {plano.idPlanoAcao}?
                            </AlertDialog.Title>
                            <AlertDialog.Description className="text-sm">
                              A exclusão é definitiva.
                            </AlertDialog.Description>
                            {exclusao.error && <StateMessage kind="error" message={exclusao.error.message} />}
                            <div className="flex flex-wrap justify-end gap-2">
                              <AlertDialog.Cancel asChild>
                                <Button variant="outline" disabled={exclusao.isPending}>Cancelar</Button>
                              </AlertDialog.Cancel>
                              {statusErro === 404 || statusErro === 409 ? (
                                <Button variant="outline" onClick={async () => {
                                  const resultado = await consulta.refetch()
                                  if (resultado.isSuccess) {
                                    exclusao.reset()
                                    setIdExclusao(null)
                                  }
                                }}>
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
        )}
      </Card>
    </section>
  )
}
