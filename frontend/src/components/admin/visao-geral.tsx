import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { StateMessage } from '@/components/state-message'
import { tentarNovamente, tituloSecao } from '@/styles/clai'
import type { FiltrosContas } from '@/types/admin'
import { consultaContas, mensagemAdmin } from '@/utils/consulta-admin'
import { consultaPlanos } from '@/utils/consulta-planos-acao'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { listarEstudos } from '@/utils/estudos-caso'

const contagens: { titulo: string; filtros: FiltrosContas }[] = [
  { titulo: 'Contas totais', filtros: {} },
  { titulo: 'Contas ativas', filtros: { ativa: true } },
  { titulo: 'Contas inativas', filtros: { ativa: false } },
  { titulo: 'Administradores', filtros: { role: 'ADMIN' } },
]

const situacoes = {
  EM_ANDAMENTO: 'Em andamento',
  ARQUIVADO: 'Arquivado',
  TRANCADO: 'Trancado',
  FINALIZADO: 'Finalizado',
}

function IndicadorResumo<T>({ titulo, consulta, erroMensagem = (erro) => erro.message, children }: {
  titulo: string
  consulta: UseQueryResult<T>
  erroMensagem?: (erro: Error) => string
  children: (dados: T) => ReactNode
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4">
      <h3 className="text-sm font-medium">{titulo}</h3>
      {consulta.isPending && <StateMessage kind="loading" compact />}
      {consulta.isError && (
        <>
          <StateMessage kind="error" compact message={erroMensagem(consulta.error)} />
          <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
        </>
      )}
      {consulta.isSuccess && children(consulta.data)}
    </li>
  )
}

function Numero({ valor }: { valor: number }) {
  return <span className="text-sm tabular-nums text-admin-texto-suave">{valor}</span>
}

function TotalContas({ titulo, filtros }: (typeof contagens)[number]) {
  const consulta = useQuery(consultaContas({ ...filtros, tamanho: 1 }))
  return <IndicadorResumo titulo={titulo} consulta={consulta} erroMensagem={mensagemAdmin}>{({ total }) => <Numero valor={total} />}</IndicadorResumo>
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
    <section aria-labelledby="admin-visao-geral" className="space-y-2">
      <h2 id="admin-visao-geral" className={tituloSecao}>Visão geral</h2>
      <ul className="space-y-2">
        {contagens.map((item) => <TotalContas key={item.titulo} {...item} />)}
        <IndicadorResumo titulo="Estudantes" consulta={estudantes}>{(dados) => <Numero valor={dados.length} />}</IndicadorResumo>
        <IndicadorResumo titulo="Planos de ação" consulta={planos}>{(dados) => <Numero valor={dados.length} />}</IndicadorResumo>
        <IndicadorResumo titulo="Estudos de caso por situação" consulta={estudos}>
          {(dados) => (
            <dl className="space-y-2">
              {Object.entries(situacoes).map(([status, rotulo]) => (
                <div key={status} className="flex flex-wrap items-center justify-between gap-4">
                  <dt className="text-sm">{rotulo}</dt>
                  <dd><Numero valor={dados.filter((estudo) => estudo.status === status).length} /></dd>
                </div>
              ))}
            </dl>
          )}
        </IndicadorResumo>
      </ul>
    </section>
  )
}
