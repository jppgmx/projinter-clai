import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AdminNavegacao } from '@/components/admin/admin-navegacao'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, tentarNovamente, tituloSecao } from '@/styles/clai'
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

function CartaoResumo<T>({ titulo, consulta, erroMensagem = (erro) => erro.message, children }: {
  titulo: string
  consulta: UseQueryResult<T>
  erroMensagem?: (erro: Error) => string
  children: (dados: T) => ReactNode
}) {
  return (
    <Card variant="admin" className="min-w-0 p-4 sm:p-6">
      <h2 className={tituloSecao}>{titulo}</h2>
      {consulta.isPending && <StateMessage kind="loading" compact />}
      {consulta.isError && (
        <>
          <StateMessage kind="error" compact message={erroMensagem(consulta.error)} />
          <button type="button" className={tentarNovamente} onClick={() => void consulta.refetch()}>Tentar novamente</button>
        </>
      )}
      {consulta.isSuccess && children(consulta.data)}
    </Card>
  )
}

function Numero({ valor }: { valor: number }) {
  return <span className="text-3xl leading-none font-bold tabular-nums text-admin-texto">{valor}</span>
}

function TotalContas({ titulo, filtros }: (typeof contagens)[number]) {
  const consulta = useQuery(consultaContas({ ...filtros, tamanho: 1 }))
  return <CartaoResumo titulo={titulo} consulta={consulta} erroMensagem={mensagemAdmin}>{({ total }) => <Numero valor={total} />}</CartaoResumo>
}

export function AdminVisaoGeral() {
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
    <div className="clai-page">
      <AdminNavegacao />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="clai-title">Visão geral</h1>
        <Link to="/admin/contas" className={botaoPrimario}>Gerenciar contas</Link>
      </div>
      <div className="@container grid gap-4 sm:gap-6">
        <div className="grid gap-4 sm:gap-6 @3xl:grid-cols-2">
          {contagens.map((item) => <TotalContas key={item.titulo} {...item} />)}
          <CartaoResumo titulo="Estudantes" consulta={estudantes}>{(dados) => <Numero valor={dados.length} />}</CartaoResumo>
          <CartaoResumo titulo="Planos de ação" consulta={planos}>{(dados) => <Numero valor={dados.length} />}</CartaoResumo>
          <CartaoResumo titulo="Estudos de caso por situação" consulta={estudos}>
            {(dados) => (
              <dl className="space-y-2">
                {Object.entries(situacoes).map(([status, rotulo]) => (
                  <div key={status} className="flex flex-wrap items-center justify-between gap-4">
                    <dt>{rotulo}</dt>
                    <dd>{dados.filter((estudo) => estudo.status === status).length}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CartaoResumo>
        </div>
      </div>
    </div>
  )
}
