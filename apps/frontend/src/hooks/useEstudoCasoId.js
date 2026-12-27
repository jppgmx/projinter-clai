import { useParams, useSearchParams } from 'react-router-dom'
export function useEstudoCasoId() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const numero = Number(id ?? params.get('id') ?? '')
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : null
}
