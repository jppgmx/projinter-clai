import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { Fragment, type ReactNode } from 'react'
import { StateMessage } from '@/components/state-message'
import { tentarNovamente } from '@/styles/clai'
import type { FiltrosContas } from '@/types/admin'
import { consultaContas, mensagemAdmin } from '@/utils/consulta-admin'
import { consultaPlanos } from '@/utils/consulta-planos-acao'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { listarEstudos } from '@/utils/estudos-caso'

const contagens: { titulo: string; rotulo: [string, string]; filtros: FiltrosContas }[] = [
  { titulo: 'Contas totais', rotulo: ['total', 'totais'], filtros: {} },
  { titulo: 'Contas ativas', rotulo: ['ativa', 'ativas'], filtros: { ativa: true } },
  { titulo: 'Contas inativas', rotulo: ['inativa', 'inativas'], filtros: { ativa: false } },
  { titulo: 'Administradores', rotulo: ['administrador', 'administradores'], filtros: { role: 'ADMIN' } },
]

const situacoes = {
  EM_ANDAMENTO: 'em andamento',
  ARQUIVADO: 'arquivado',
  TRANCADO: 'trancado',
  FINALIZADO: 'finalizado',
}

function IndicadorResumo<T>({ titulo, ocultarTitulo = false, consulta, erroMensagem = (erro) => erro.message, children }: {
  titulo: string
  ocultarTitulo?: boolean
  consulta: UseQueryResult<T>
  erroMensagem?: (erro: Error) => string
  children: (dados: T) => ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h3 className={ocultarTitulo ? 'sr-only' : 'text-sm font-medium'}>
        {titulo}{!ocultarTitulo && <span aria-hidden="true">:</span>}
      </h3>
      {consulta.isPending && <StateMessage kind="loading" compact />}
      {consulta.isError && (
        <>
          <StateMessage kind="error" compact message={erroMensagem(consulta.error)} />
          <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
        </>
      )}
      {consulta.isSuccess && children(consulta.data)}
    </div>
  )
}

function TotalContas({ titulo, rotulo, filtros }: (typeof contagens)[number]) {
  const consulta = useQuery(consultaContas({ ...filtros, tamanho: 1 }))
  return (
    <IndicadorResumo titulo={titulo} ocultarTitulo consulta={consulta} erroMensagem={mensagemAdmin}>
      {({ total }) => <span>{total} {rotulo[total === 1 ? 0 : 1]}</span>}
    </IndicadorResumo>
  )
}

export function VisaoGeralAdmin() {
  const estudantes = useQuery({
    queryKey: ['estudantes', ''],
    queryFn: () => listarResumosEstudantes(),
    throwOnError: false,
  })
  const estudos = useQuery({
    queryKey: ['estudos-caso'],
    queryFn: listarEstudos,
    throwOnError: false,
  })
  const planos = useQuery({ ...consultaPlanos, throwOnError: false })

  return (
    <section aria-labelledby="admin-visao-geral" className="space-y-2 text-sm tabular-nums">
      <h2 id="admin-visao-geral" className="sr-only">Visão geral</h2>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">Contas:</span>
        {contagens.map((item, indice) => (
          <Fragment key={item.titulo}>
            {indice > 0 && <span aria-hidden="true">·</span>}
            <TotalContas {...item} />
          </Fragment>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <IndicadorResumo titulo="Estudantes" consulta={estudantes}>{(dados) => dados.length}</IndicadorResumo>
        <span aria-hidden="true">·</span>
        <IndicadorResumo titulo="Planos de ação" consulta={planos}>{(dados) => dados.length}</IndicadorResumo>
      </div>
      <IndicadorResumo titulo="Estudos de caso" consulta={estudos}>
        {(dados) => Object.entries(situacoes).map(([status, rotulo], indice) => (
          <Fragment key={status}>
            {indice > 0 && <span aria-hidden="true">·</span>}
            <span>{dados.filter((estudo) => estudo.status === status).length} <span>{rotulo}</span></span>
          </Fragment>
        ))}
      </IndicadorResumo>
    </section>
  )
}
