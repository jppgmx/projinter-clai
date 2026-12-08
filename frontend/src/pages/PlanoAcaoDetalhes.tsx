import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { FormularioPlano } from '@/components/plano-acao/formulario-plano'
import { StateMessage } from '@/components/state-message'
import { linkVoltar, tentarNovamente, tituloSecao } from '@/styles/clai'
import { consultaPlanos, formatarEmissao, guardarPlanoNaLista } from '@/utils/consulta-planos-acao'
import { atualizarPlano } from '@/utils/planos-acao'

export function PlanoAcaoDetalhes() {
  const { id = '' } = useParams()
  const idValido = /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0
  const consulta = useQuery({ ...consultaPlanos, enabled: idValido })
  const cliente = useQueryClient()
  const plano = idValido ? consulta.data?.find((item) => item.idPlanoAcao === Number(id)) : undefined

  return (
    <div className="clai-page">
      <div>
        <Link to="/planos-acao" className={linkVoltar}>← Voltar aos planos de ação</Link>
        <h1 className="clai-title">{plano ? `Plano de ação #${plano.idPlanoAcao}` : 'Plano de ação'}</h1>
      </div>

      {idValido && !plano && (consulta.isPending || consulta.isFetching) ? (
        <StateMessage kind="loading" />
      ) : idValido && consulta.isError && !plano ? (
        <>
          <StateMessage kind="error" message={consulta.error.message} />
          <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
        </>
      ) : !plano ? (
        <StateMessage kind="error" message="404 · Plano de ação não encontrado." />
      ) : (
        <>
          <Card variant="admin" className="p-4">
            <h2 className={tituloSecao}>Identificação</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['Nº do plano', plano.idPlanoAcao],
                ['Matrícula', plano.matriculaEstudante],
                ['Nº do estudo', plano.idEstudoCaso],
                ['Emissão', formatarEmissao(plano.dataEmissao)],
              ].map(([rotulo, valor]) => (
                <div key={rotulo} className="min-w-0">
                  <dt className="text-xs font-medium">{rotulo}</dt>
                  <dd className="text-sm text-admin-texto-suave">{valor}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <FormularioPlano key={plano.idPlanoAcao} inicial={plano} rotulo="Salvar alterações"
            aoSalvar={async (dados) => {
              const atualizado = await atualizarPlano(plano.idPlanoAcao, dados)
              await guardarPlanoNaLista(cliente, atualizado)
            }} />
        </>
      )}
    </div>
  )
}
