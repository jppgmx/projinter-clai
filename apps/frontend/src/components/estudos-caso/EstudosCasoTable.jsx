import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { Campo } from '@/components/shared/Campo'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { SITUACOES_LABEL } from '@/lib/camposEstudoCaso'
import { mensagemDeErro } from '@/lib/erros'
import { estudosCasoApi } from '@/services/estudosCasoService'

const MODOS = {
  edicao: {
    busca: 'Buscar estudo de caso',
    resultados: 'Resultados',
    botao: 'Buscar',
    selecionar: (estudo) => (estudo.editavel ? 'Editar' : 'Visualizar'),
  },
  documentos: {
    busca: 'Selecionar estudo',
    resultados: 'Resultados',
    botao: 'Buscar',
    selecionar: () => 'Ver documentos',
  },
  situacao: {
    busca: 'Filtrar estudos',
    resultados: 'Situação dos estudos',
    botao: 'Filtrar por matrícula',
    selecionar: () => 'Selecionar estudo',
  },
}

// Links para as outras telas; o da tela atual não aparece.
const ACOES = [
  {
    modo: 'edicao',
    para: (estudo) => `/estudos-caso/${estudo.idEstudoCaso}`,
    rotulo: (estudo) => (estudo.editavel ? 'Atualizar estudo' : 'Visualizar estudo'),
  },
  {
    modo: 'situacao',
    para: (estudo) => `/estudos-caso/${estudo.idEstudoCaso}/situacao`,
    rotulo: () => 'Arquivamento e trancamento',
  },
  {
    modo: 'documentos',
    para: (estudo) => `/estudos-caso/${estudo.idEstudoCaso}/documentos`,
    rotulo: () => 'Laudos e documentos',
  },
]

export function EstudosCasoTable({ modo, idSelecionado, onSelecionarEstudo }) {
  const textos = MODOS[modo]
  const [digitada, setDigitada] = useState('')
  const [filtro, setFiltro] = useState('')
  const consulta = useQuery({
    queryKey: ['estudos-caso', 'lista', filtro],
    queryFn: () => estudosCasoApi.listar(filtro),
  })
  const estudos = consulta.data ?? []
  const limpa = filtro.trim()

  const mensagem = consulta.isPending
    ? 'Carregando estudos de caso…'
    : consulta.isError
      ? mensagemDeErro(
          consulta.error,
          'Não foi possível consultar os estudos de caso. Tente novamente.',
        )
      : estudos.length > 0
        ? `${estudos.length} estudo(s) encontrado(s).${limpa ? ` Matrícula: ${limpa}.` : ' Exibindo todos.'}`
        : limpa
          ? 'Nenhum estudo encontrado para essa matrícula.'
          : 'Nenhum estudo de caso cadastrado.'

  return (
    <>
      <CardSecao titulo={textos.busca}>
        <form
          onSubmit={(evento) => {
            evento.preventDefault()
            setFiltro(digitada)
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="min-w-0 sm:w-64">
            <Campo
              id="matricula-filtro"
              label="Matrícula completa do estudante"
              value={digitada}
              onChange={(evento) => setDigitada(evento.target.value)}
              placeholder="Ex.: 2026123456"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" variant="clai" disabled={consulta.isFetching}>
              {textos.botao}
            </Button>
            <Button
              type="button"
              variant="clai-outline"
              disabled={consulta.isFetching}
              onClick={() => {
                setDigitada('')
                setFiltro('')
              }}
            >
              Limpar
            </Button>
          </div>
        </form>
      </CardSecao>

      <CardSecao titulo={textos.resultados}>
        <p role="status" aria-live="polite" className="clai-list-text mb-3">
          {mensagem}
        </p>

        {estudos.length > 0 ? (
          <div className="overflow-x-auto" role="region" aria-label="Estudos de caso encontrados">
            <table className="clai-table">
              <caption className="sr-only">Estudos de caso cadastrados</caption>
              <thead>
                <tr>
                  {['Número', 'Matrícula', 'Estudante', 'Período letivo', 'Situação', 'Ação'].map(
                    (titulo) => (
                      <th key={titulo} scope="col">
                        {titulo}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {estudos.map((estudo) => (
                  <tr
                    key={estudo.idEstudoCaso}
                    className={`hover:bg-clai-subtle ${
                      idSelecionado === estudo.idEstudoCaso ? 'bg-clai-link-soft' : ''
                    }`}
                  >
                    <td className="font-medium text-neutral-950">#{estudo.idEstudoCaso}</td>
                    <td className="text-neutral-700">
                      {estudo.matriculaEstudante ?? 'Não informado'}
                    </td>
                    <td className="text-neutral-950">{estudo.nomeEstudante ?? 'Não informado'}</td>
                    <td className="text-neutral-700">{estudo.periodoLetivo ?? 'Não informado'}</td>
                    <td>
                      <StatusBadge
                        variant={estudo.status === 'EM_ANDAMENTO' ? 'progress' : 'neutral'}
                        label={SITUACOES_LABEL[estudo.status] ?? estudo.status}
                      />
                    </td>
                    <td>
                      <div className="flex w-max items-center gap-2 whitespace-nowrap">
                        {onSelecionarEstudo ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelecionarEstudo(estudo.idEstudoCaso)}
                              className="clai-link-action"
                            >
                              {textos.selecionar(estudo)}
                            </button>
                            <span className="text-neutral-400" aria-hidden="true">
                              |
                            </span>
                          </>
                        ) : null}
                        {ACOES.filter((acao) => acao.modo !== modo).map((acao, indice) => (
                          <span key={acao.modo} className="flex items-center gap-2">
                            {indice > 0 ? (
                              <span className="text-neutral-400" aria-hidden="true">
                                |
                              </span>
                            ) : null}
                            <Link to={acao.para(estudo)} className="clai-link-action">
                              {acao.rotulo(estudo)}
                            </Link>
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </CardSecao>
    </>
  )
}
