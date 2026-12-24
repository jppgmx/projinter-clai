import { CardSecao } from '@/components/shared/CardSecao'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { useResumoAdmin } from '@/services/resumoService'

const numeros = new Intl.NumberFormat('pt-BR')
const situacoes = {
  ARQUIVADO: 'Arquivados',
  TRANCADO: 'Trancados',
  FINALIZADO: 'Finalizados',
  EM_ANDAMENTO: 'Em andamento',
}

function CartaoResumo({ titulo, total, itens, vazio }) {
  return (
    <CardSecao titulo={titulo} className="space-y-3">
      <p className="text-3xl font-semibold tabular-nums text-clai-ink">{numeros.format(total)}</p>
      {itens ? (
        itens.length ? (
          <dl className="space-y-2 text-sm">
            {itens.map(([rotulo, valor]) => (
              <div key={rotulo} className="flex items-baseline justify-between gap-3">
                <dt className="text-clai-text">{rotulo}</dt>
                <dd className="font-medium tabular-nums text-clai-ink">{numeros.format(valor)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <StateMessage kind="empty" message={vazio} />
        )
      ) : null}
    </CardSecao>
  )
}

export function ResumoAdminPage() {
  const consulta = useResumoAdmin()
  const resumo = consulta.data

  return (
    <div className="clai-page">
      <PageHeader
        titulo="Visão geral"
        descricao="Números atuais de contas, sessões e registros do sistema."
      />
      {consulta.isPending ? (
        <StateMessage kind="loading" message="Carregando resumo…" />
      ) : consulta.isError ? (
        <ErroComTentativa
          mensagem={consulta.error.message}
          onTentar={() => void consulta.refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          <CartaoResumo
            titulo="Contas"
            total={resumo.contas.total}
            itens={[
              ['Ativas', resumo.contas.ativas],
              ['Inativas', resumo.contas.inativas],
              ['Administradores (ativos e inativos)', resumo.contas.administradores],
            ]}
          />
          <CartaoResumo titulo="Sessões ativas" total={resumo.sessoesAtivas} />
          <CartaoResumo titulo="Estudantes" total={resumo.estudantes.total} />
          <CartaoResumo
            titulo="Estudos de caso"
            total={resumo.estudosCaso.total}
            itens={resumo.estudosCaso.porSituacao.map(({ situacao, total }) => [
              situacoes[situacao] ?? situacao,
              total,
            ])}
            vazio="Nenhum estudo de caso registrado."
          />
          <CartaoResumo titulo="Planos de ação" total={resumo.planosAcao.total} />
        </div>
      )}
    </div>
  )
}
