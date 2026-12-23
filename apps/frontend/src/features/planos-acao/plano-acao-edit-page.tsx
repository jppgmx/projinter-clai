import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { PlanoAcaoForm } from './components/plano-acao-form'
import { planosAcaoApi, planosAcaoQuery } from './planos-acao-api'
import type { DadosPlanoAcao } from './types'

export function PlanoAcaoEditPage() {
  const { id = '' } = useParams()
  const idValido = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))
  const consulta = useQuery({ ...planosAcaoQuery, enabled: idValido })
  const plano = consulta.data?.find((item) => item.idPlanoAcao === Number(id))
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const edicao = useMutation({
    retry: false,
    mutationFn: (dados: DadosPlanoAcao) => planosAcaoApi.editar(Number(id), dados),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: planosAcaoQuery.queryKey, exact: true })
      void navigate('/planos-acao')
    },
  })
  const statusErro = edicao.error instanceof ApiError ? edicao.error.status : undefined

  return (
    <section className="clai-page @container">
      <h1 className="clai-title">Editar plano de ação</h1>
      {idValido && consulta.isPending && <StateMessage kind="loading" message="Carregando plano…" />}
      {idValido && consulta.isError && (
        <>
          <StateMessage kind="error" message={consulta.error.message} />
          <Button type="button" variant="outline" onClick={() => void consulta.refetch()}>
            Tentar novamente
          </Button>
        </>
      )}
      {(!idValido || (consulta.isSuccess && !plano)) && (
        <StateMessage kind="empty" message="Plano de ação não encontrado." />
      )}
      {plano ? (
        <PlanoAcaoForm
          key={plano.idPlanoAcao}
          dadosIniciais={plano}
          vinculo={
            <dl className="grid items-center gap-3 @xl:grid-cols-3">
              <div><dt className="font-semibold">Matrícula</dt><dd>{plano.matriculaEstudante}</dd></div>
              <div><dt className="font-semibold">Estudo de caso</dt><dd>{plano.idEstudoCaso}</dd></div>
              <div><dt className="font-semibold">Data de emissão</dt><dd>{plano.dataEmissao}</dd></div>
            </dl>
          }
          pendente={edicao.isPending}
          bloqueado={consulta.isFetching || consulta.isError || statusErro === 404 || statusErro === 409}
          erro={edicao.error}
          recuperar={statusErro === 409 && (
            <Button type="button" variant="outline" onClick={async () => {
              const resultado = await consulta.refetch()
              if (resultado.isSuccess) edicao.reset()
            }}>
              Atualizar plano antes de salvar novamente
            </Button>
          )}
          salvar={edicao.mutate}
        />
      ) : (
        <Button variant="outline" asChild><Link to="/planos-acao">Voltar aos planos</Link></Button>
      )}
    </section>
  )
}
