import { queryOptions, type QueryClient } from '@tanstack/react-query'
import type { PlanoAcao } from '@/types/planos-acao'
import { formatDate } from '@/utils/format-date'
import { listarPlanos } from '@/utils/planos-acao'

export const consultaPlanos = queryOptions({ queryKey: ['planos-acao'], queryFn: listarPlanos })

export async function guardarPlanoNaLista(cliente: QueryClient, plano: PlanoAcao) {
  await cliente.cancelQueries(consultaPlanos)
  cliente.setQueryData(consultaPlanos.queryKey, (lista) => {
    const anterior = lista ?? []
    return anterior.some((item) => item.idPlanoAcao === plano.idPlanoAcao)
      ? anterior.map((item) => item.idPlanoAcao === plano.idPlanoAcao ? plano : item)
      : [plano, ...anterior]
  })
  void cliente.invalidateQueries(consultaPlanos)
}

export function formatarEmissao(iso: string) {
  return formatDate(new Date(`${iso}T00:00:00`))
}
