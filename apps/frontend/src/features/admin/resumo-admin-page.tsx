import { type ReactNode } from 'react'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { useResumoAdmin } from './resumo-api'

const numeros = new Intl.NumberFormat('pt-BR')
const situacoes: Record<string, string> = {
  ARQUIVADO: 'Arquivados',
  TRANCADO: 'Trancados',
  FINALIZADO: 'Finalizados',
  EM_ANDAMENTO: 'Em andamento',
}

function CartaoResumo({ titulo, total, children }: { titulo: string; total: number; children?: ReactNode }) {
  return (
    <Card className="space-y-3 p-5">
      <h2 className="font-semibold">{titulo}</h2>
      <p className="text-3xl font-semibold tabular-nums">{numeros.format(total)}</p>
      {children}
    </Card>
  )
}

function ItemResumo({ rotulo, total }: { rotulo: string; total: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="font-medium tabular-nums">{numeros.format(total)}</dd>
    </div>
  )
}

export function ResumoAdminPage() {
  const consulta = useResumoAdmin()
  const resumo = consulta.data

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Visão geral</h1>
      {consulta.isPending ? (
        <StateMessage kind="loading" message="Carregando resumo…" />
      ) : consulta.isError ? (
        <div>
          <StateMessage kind="error" message={consulta.error.message} />
          <Button variant="outline" onClick={() => void consulta.refetch()}>Tentar novamente</Button>
        </div>
      ) : resumo && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <CartaoResumo titulo="Contas" total={resumo.contas.total}>
            <dl className="space-y-2 text-sm">
              <ItemResumo rotulo="Ativas" total={resumo.contas.ativas} />
              <ItemResumo rotulo="Inativas" total={resumo.contas.inativas} />
              <ItemResumo rotulo="Administradores (ativos e inativos)" total={resumo.contas.administradores} />
            </dl>
          </CartaoResumo>
          <CartaoResumo titulo="Sessões ativas" total={resumo.sessoesAtivas} />
          <CartaoResumo titulo="Estudantes" total={resumo.estudantes.total} />
          <CartaoResumo titulo="Estudos de caso" total={resumo.estudosCaso.total}>
            {resumo.estudosCaso.porSituacao.length ? (
              <dl className="space-y-2 text-sm">
                {resumo.estudosCaso.porSituacao.map(({ situacao, total }) => (
                  <ItemResumo key={situacao} rotulo={situacoes[situacao] ?? situacao} total={total} />
                ))}
              </dl>
            ) : (
              <StateMessage kind="empty" message="Nenhum estudo de caso registrado." />
            )}
          </CartaoResumo>
          <CartaoResumo titulo="Planos de ação" total={resumo.planosAcao.total} />
        </div>
      )}
    </div>
  )
}
