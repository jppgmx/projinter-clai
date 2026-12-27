import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { ApiError } from '@/services/apiError'
import { estudantesApi } from '@/services/estudantesService'

const naoInformado = (valor) => (valor == null || valor === '' ? 'Não informado' : String(valor))

/** Lista de pares rótulo/valor (dl) usada em todos os blocos da página. */
function Dados({ itens, colunas = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <dl className={`grid gap-3 ${colunas}`}>
      {itens.map(([rotulo, valor]) => (
        <div key={rotulo} className="min-w-0">
          <dt className="text-xs font-medium text-clai-text">{rotulo}</dt>
          <dd className="mt-1 text-sm wrap-anywhere text-clai-ink">{naoInformado(valor)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function EstudanteDetailsPage() {
  const { matricula = '' } = useParams()
  const consulta = useQuery({
    queryKey: ['estudante', matricula],
    queryFn: () => estudantesApi.detalhar(matricula),
    enabled: Boolean(matricula.trim()),
  })
  const naoEncontrado = consulta.error instanceof ApiError && consulta.error.status === 404
  const dados = consulta.data
  const codificada = encodeURIComponent(matricula)

  const acoes = matricula.trim() ? (
    <div className="flex flex-wrap gap-3">
      <Link to={`/estudos-caso/novo?matricula=${codificada}`} className="clai-btn-secondary">
        Abrir estudo de caso
      </Link>
      <Link to={`/peis?matricula=${codificada}`} className="clai-btn-secondary">
        Consultar PEIs
      </Link>
      <Link to={`/estudantes/${codificada}/editar`} className="clai-btn-primary">
        Editar cadastro
      </Link>
    </div>
  ) : undefined

  const secoes = dados
    ? [
        [
          'Identificação',
          [
            ['Matrícula', dados.matricula],
            ['Nome completo', dados.nomeEstudante],
            ['Curso', dados.curso?.nomeCurso],
            ['Turma', dados.turma],
            ['Período de ingresso', dados.periodoIngresso],
            ['Data de nascimento / idade', dados.dataNascimentoIdade],
          ],
        ],
        [
          'Contato do estudante',
          [
            ['Telefone do estudante', dados.telefoneEstudante],
            ['E-mail do estudante', dados.emailEstudante],
          ],
        ],
        [
          'Responsável',
          [
            ['Nome do responsável', dados.nomeResponsavel],
            ['Grau de parentesco', dados.grauParentesco],
            ['Telefone do responsável', dados.telefoneResponsavel],
            ['E-mail do responsável', dados.emailResponsavel],
          ],
        ],
      ]
    : []

  return (
    <div className="clai-page">
      <PageHeader titulo="Dados do estudante" acao={acoes} />

      {!matricula.trim() ? (
        <CardSecao titulo="Estudante">
          <StateMessage kind="empty" message="Selecione um estudante na página de consulta." />
        </CardSecao>
      ) : consulta.isPending ? (
        <CardSecao titulo="Estudante">
          <StateMessage kind="loading" message="Carregando dados…" />
        </CardSecao>
      ) : consulta.isError ? (
        <CardSecao titulo="Estudante">
          {naoEncontrado ? (
            <StateMessage kind="error" message="Estudante não encontrado." />
          ) : (
            <ErroComTentativa
              mensagem={
                consulta.error instanceof Error
                  ? consulta.error.message
                  : 'Não foi possível carregar os dados do estudante.'
              }
              onTentar={() => void consulta.refetch()}
            />
          )}
        </CardSecao>
      ) : (
        <>
          {secoes.map(([titulo, itens]) => (
            <CardSecao key={titulo} titulo={titulo}>
              <Dados itens={itens} />
            </CardSecao>
          ))}

          <CardSecao titulo="Histórico de estudos de caso">
            {dados.estudosDeCaso.length === 0 ? (
              <StateMessage
                kind="empty"
                message="Nenhum estudo de caso registrado para este estudante."
              />
            ) : (
              <div className="space-y-3">
                {dados.estudosDeCaso.map((estudo) => (
                  <details
                    key={estudo.idEstudoCaso}
                    className="rounded-lg border border-clai-card-border bg-clai-panel p-4"
                  >
                    <summary className="cursor-pointer font-semibold text-clai-ink">
                      Estudo de caso {estudo.idEstudoCaso} — {estudo.periodoLetivo}
                    </summary>
                    <div className="mt-4">
                      <Dados
                        colunas="sm:grid-cols-2"
                        itens={[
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
                        ]}
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-clai-card-border pt-3">
                      {[
                        [`/estudos-caso/${estudo.idEstudoCaso}`, 'Ver / atualizar estudo'],
                        [`/estudos-caso/${estudo.idEstudoCaso}/documentos`, 'Laudos e documentos'],
                        [
                          `/estudos-caso/${estudo.idEstudoCaso}/situacao`,
                          'Arquivamento e trancamento',
                        ],
                      ].map(([para, rotulo], indice) => (
                        <span key={para} className="flex items-center gap-3">
                          {indice > 0 && (
                            <span className="text-neutral-400" aria-hidden="true">
                              |
                            </span>
                          )}
                          <Link to={para} className="clai-link-action">
                            {rotulo}
                          </Link>
                        </span>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </CardSecao>
        </>
      )}
    </div>
  )
}
