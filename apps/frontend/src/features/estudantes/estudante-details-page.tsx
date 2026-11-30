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
      <Card className="p-6">
        <StateMessage kind="empty" message="Selecione um estudante na página de consulta." />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/estudantes" className="text-xs font-medium text-indigo-700 hover:underline">
            ← Voltar à consulta de estudantes
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Dados do estudante</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/estudos-caso/novo?matricula=${encodeURIComponent(matricula)}`}
            className="rounded-md border border-indigo-700 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
          >
            Abrir estudo de caso
          </Link>
          <Link
            to={`/estudantes/${encodeURIComponent(matricula)}/editar`}
            className="rounded-md bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800"
          >
            Editar cadastro do estudante
          </Link>
        </div>
      </div>

      {consulta.isPending ? (
        <Card className="p-6">
          <StateMessage kind="loading" message="Carregando dados…" />
        </Card>
      ) : consulta.isError ? (
        <Card className="p-6 space-y-3">
          <StateMessage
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
              className="text-sm font-medium text-indigo-700 underline"
            >
              Tentar novamente
            </button>
          )}
        </Card>
      ) : (
        <>
          <Card aria-labelledby="titulo-cadastro" className="p-6">
            <h2 id="titulo-cadastro" className="text-lg font-semibold text-gray-900">
              Dados cadastrais
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Matrícula', consulta.data.matricula],
                ['Nome completo', consulta.data.nomeEstudante],
                ['Curso', consulta.data.curso?.nomeCurso],
                ['Turma', consulta.data.turma],
                ['Período de ingresso', consulta.data.periodoIngresso],
                ['Data de nascimento / idade', consulta.data.dataNascimentoIdade],
                ['Telefone do estudante', consulta.data.telefoneEstudante],
                ['E-mail do estudante', consulta.data.emailEstudante],
                ['Nome do responsável', consulta.data.nomeResponsavel],
                ['Grau de parentesco', consulta.data.grauParentesco],
                ['Telefone do responsável', consulta.data.telefoneResponsavel],
                ['E-mail do responsável', consulta.data.emailResponsavel],
              ].map(([titulo, valor]) => (
                <div key={titulo} className="rounded-md bg-gray-50 p-3">
                  <dt className="text-xs font-medium text-gray-500">{titulo}</dt>
                  <dd className="mt-1 text-sm font-medium text-gray-900">{formatarValor(valor)}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card aria-labelledby="titulo-historico" className="p-6">
            <h2 id="titulo-historico" className="text-lg font-semibold text-gray-900">
              Histórico de estudos de caso
            </h2>
            {consulta.data.estudosDeCaso.length === 0 ? (
              <p className="mt-3 text-sm text-gray-600">
                Nenhum estudo de caso registrado para este estudante.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {consulta.data.estudosDeCaso.map((estudo) => (
                  <details
                    key={estudo.idEstudoCaso}
                    className="rounded-lg border border-gray-200 bg-white p-4"
                  >
                    <summary className="cursor-pointer font-semibold text-gray-900">
                      Estudo de caso {estudo.idEstudoCaso} — {estudo.periodoLetivo}
                    </summary>
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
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
                          <dt className="text-xs font-medium text-gray-500">{rotulo}</dt>
                          <dd className="mt-0.5 text-sm text-gray-900">{formatarValor(valor)}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-100 pt-3 text-sm">
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}`}
                        className="font-medium text-indigo-700 hover:underline"
                      >
                        Ver / atualizar estudo
                      </Link>
                      <span className="text-gray-300" aria-hidden="true">|</span>
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}/documentos`}
                        className="font-medium text-indigo-700 hover:underline"
                      >
                        Laudos e documentos
                      </Link>
                      <span className="text-gray-300" aria-hidden="true">|</span>
                      <Link
                        to={`/estudos-caso/${estudo.idEstudoCaso}/situacao`}
                        className="font-medium text-indigo-700 hover:underline"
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
