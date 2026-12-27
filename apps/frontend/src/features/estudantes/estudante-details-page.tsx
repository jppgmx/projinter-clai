import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { estudantesApi } from './estudantes-api'

function formatarValor(valor: string | number | null | undefined): string {
  return valor == null || valor === '' ? 'Não informado' : String(valor)
}

export function EstudanteDetailsPage() {
  const { matricula = '' } = useParams<{ matricula: string }>()

  const consulta = useQuery({
    queryKey: ['estudante', matricula],
    queryFn: () => estudantesApi.detalhar(matricula),
    enabled: Boolean(matricula.trim()),
  })

  if (!matricula.trim()) {
    return (
      <Card variant="clai" className="p-3">
        <StateMessage compact kind="empty" message="Selecione um estudante na página de consulta." />
      </Card>
    )
  }

  return (
    <div className="clai-page @container">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/estudantes" className="text-xs font-medium text-clai-active hover:underline">
            ← Voltar à consulta de estudantes
          </Link>
          <h1 className="clai-title">Dados do estudante</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/estudos-caso/novo?matricula=${encodeURIComponent(matricula)}`}
            className="rounded-clai-control border border-clai-control bg-clai-panel px-4 py-2.5 text-sm font-semibold text-clai-ink hover:bg-clai-subtle"
          >
            Abrir estudo de caso
          </Link>
          <Link
            to={`/peis?matricula=${encodeURIComponent(matricula)}`}
            className="rounded-clai-control border border-clai-control bg-clai-panel px-4 py-2.5 text-sm font-semibold text-clai-ink hover:bg-clai-subtle"
          >
            Consultar PEIs
          </Link>
          <Link
            to={`/estudantes/${encodeURIComponent(matricula)}/editar`}
            className="rounded-clai-control bg-clai-ink px-4 py-2.5 text-sm font-semibold text-clai-panel hover:bg-clai-text"
          >
            Editar cadastro do estudante
          </Link>
        </div>
      </div>

      {consulta.isPending ? (
        <Card variant="clai" className="p-3">
          <StateMessage compact kind="loading" message="Carregando dados…" />
        </Card>
      ) : consulta.isError ? (
        <Card variant="clai" className="p-4 space-y-3">
          <StateMessage
            compact
            kind="error"
            message={
              consulta.error instanceof ApiError && consulta.error.status === 404
                ? 'Estudante não encontrado.'
                : consulta.error instanceof Error
                  ? consulta.error.message
                  : 'Não foi possível carregar os dados do estudante.'
            }
          />
          {!(consulta.error instanceof ApiError && consulta.error.status === 404) && (
            <button
              type="button"
              onClick={() => void consulta.refetch()}
              className="text-xs font-medium text-clai-active underline"
            >
              Tentar novamente
            </button>
          )}
        </Card>
      ) : (
        <>
          {[
            {
              id: 'titulo-cadastro',
              titulo: 'Identificação',
              campos: [
                ['Matrícula', consulta.data.matricula],
                ['Nome completo', consulta.data.nomeEstudante],
                ['Curso', consulta.data.curso?.nomeCurso],
                ['Turma', consulta.data.turma],
                ['Período de ingresso', consulta.data.periodoIngresso],
                [
                  'Data de nascimento',
                  consulta.data.dataNascimentoIdade?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1'),
                ],
              ],
            },
            {
              id: 'titulo-contato',
              titulo: 'Contato do estudante',
              campos: [
                ['Telefone do estudante', consulta.data.telefoneEstudante],
                ['E-mail do estudante', consulta.data.emailEstudante],
              ],
            },
            {
              id: 'titulo-responsavel',
              titulo: 'Responsável',
              campos: [
                ['Nome do responsável', consulta.data.nomeResponsavel],
                ['Grau de parentesco', consulta.data.grauParentesco],
                ['Telefone do responsável', consulta.data.telefoneResponsavel],
                ['E-mail do responsável', consulta.data.emailResponsavel],
              ],
            },
          ].map(({ id, titulo, campos }) => (
            <Card key={id} variant="clai" aria-labelledby={id} className="p-3">
              <h2 id={id} className="clai-section-title">{titulo}</h2>
              <dl className="mt-2 grid gap-2 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
                {campos.map(([rotulo, valor]) => (
                  <div key={rotulo} className="min-w-0">
                    <dt className="text-xs font-medium text-clai-text">{rotulo}</dt>
                    <dd className="mt-1 wrap-anywhere text-base text-clai-ink">{formatarValor(valor)}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}

          <Card variant="clai" aria-labelledby="titulo-historico" className="p-3">
            <h2 id="titulo-historico" className="clai-section-title">
              Histórico de estudos de caso
            </h2>
            {consulta.data.estudosDeCaso.length === 0 ? (
              <p className="mt-3 text-sm text-gray-600">
                Nenhum estudo de caso registrado para este estudante.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {consulta.data.estudosDeCaso.map((estudo) => (
                  <details
                    key={estudo.idEstudoCaso}
                    className="rounded-lg border border-gray-200 bg-white p-4"
                  >
                    <summary className="cursor-pointer rounded-md font-semibold text-gray-900">
                      Estudo de caso {estudo.idEstudoCaso} — {estudo.periodoLetivo}
                    </summary>
                    <dl className="mt-4 grid gap-3 @lg:grid-cols-2">
                      {[
                        ['Identificador', estudo.idEstudoCaso],
                        ['Período letivo', estudo.periodoLetivo],
                        ['Datas de atendimento / anamnese', estudo.datasAtendimentoAnamnese],
                        ['Origem do encaminhamento', estudo.origemEncaminhamento],
                        ['Outra origem', estudo.origemEncaminhamentoOutro],
                        ['Motivo principal', estudo.motivoPrincipal],
                        ['Demanda do estudante', estudo.demandaEstudante],
                        ['Demanda da família / responsável', estudo.demandaFamiliaResponsavel],
                        ['Demanda da equipe escolar', estudo.demandaEquipeEscolar],
                        [
                          'Data de fechamento',
                          estudo.dataFechamento?.split('-').reverse().join('/'),
                        ],
                      ].map(([rotulo, valor]) => (
                        <div key={String(rotulo)}>
                          <dt className="text-sm font-medium text-clai-text">{rotulo}</dt>
                          <dd className="mt-0.5 text-sm text-gray-900">{formatarValor(valor)}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-100 pt-3 text-sm">
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}`}
                        className="font-medium text-clai-active hover:underline"
                      >
                        Ver / atualizar estudo
                      </Link>
                      <span className="text-gray-300" aria-hidden="true">|</span>
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}/documentos`}
                        className="font-medium text-clai-active hover:underline"
                      >
                        Laudos e documentos
                      </Link>
                      <span className="text-gray-300" aria-hidden="true">|</span>
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}/situacao`}
                        className="font-medium text-clai-active hover:underline"
                      >
                        Arquivamento e trancamento
                      </Link>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
