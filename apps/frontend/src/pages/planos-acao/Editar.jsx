import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '@/services/apiError'
import { CardSecao } from '@/components/shared/CardSecao'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { Button } from '@/components/ui/button'
import { PlanoAcaoForm } from '@/components/planos-acao/PlanoAcaoForm'
import { planosAcaoApi, planosAcaoQuery } from '@/services/planosAcaoService'
export function PlanoAcaoEditPage() {
  const { id = '' } = useParams()
  const idValido = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))
  const consulta = useQuery({ ...planosAcaoQuery, enabled: idValido })
  const plano = consulta.data?.find((item) => item.idPlanoAcao === Number(id))
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const edicao = useMutation({
    retry: false,
    mutationFn: (dados) => planosAcaoApi.editar(Number(id), dados),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: planosAcaoQuery.queryKey, exact: true })
      void navigate('/planos-acao')
    },
  })
  const statusErro = edicao.error instanceof ApiError ? edicao.error.status : undefined
  return (
    <div className="clai-page">
      <PageHeader
        titulo="Editar plano de ação"
        descricao="O vínculo do plano não muda; altere os demais campos e salve."
      />
      {plano ? (
        <PlanoAcaoForm
          key={plano.idPlanoAcao}
          titulo={`Plano de ação ${plano.idPlanoAcao}`}
          dadosIniciais={plano}
          vinculo={
            <dl className="grid gap-3 sm:grid-cols-3">
              {[
                ['Matrícula', plano.matriculaEstudante],
                ['Estudo de caso', plano.idEstudoCaso],
                ['Data de emissão', plano.dataEmissao?.split('-').reverse().join('/')],
              ].map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt className="text-xs font-medium text-clai-text">{rotulo}</dt>
                  <dd className="mt-1 text-sm text-clai-ink">{valor}</dd>
                </div>
              ))}
            </dl>
          }
          pendente={edicao.isPending}
          bloqueado={
            consulta.isFetching || consulta.isError || statusErro === 404 || statusErro === 409
          }
          erro={edicao.error}
          recuperar={
            statusErro === 409 && (
              <Button
                type="button"
                variant="clai-outline"
                onClick={async () => {
                  const resultado = await consulta.refetch()
                  if (resultado.isSuccess) edicao.reset()
                }}
              >
                Atualizar plano antes de salvar novamente
              </Button>
            )
          }
          salvar={edicao.mutate}
        />
      ) : (
        <CardSecao titulo="Plano de ação" className="space-y-4">
          {idValido && consulta.isPending && (
            <StateMessage kind="loading" message="Carregando plano…" />
          )}
          {idValido && consulta.isError && (
            <ErroComTentativa
              mensagem={consulta.error.message}
              onTentar={() => void consulta.refetch()}
            />
          )}
          {(!idValido || (consulta.isSuccess && !plano)) && (
            <StateMessage kind="empty" message="Plano de ação não encontrado." />
          )}
          <Link to="/planos-acao" className="clai-btn-secondary w-fit">
            Voltar aos planos
          </Link>
        </CardSecao>
      )}
    </div>
  )
}
