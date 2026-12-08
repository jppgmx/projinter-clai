import { Navigate, useParams, useSearchParams } from 'react-router-dom'

export function RedirecionarEdicaoEstudante() {
  const { matricula = '' } = useParams()
  return <Navigate to={`/estudantes/${encodeURIComponent(matricula)}`} replace />
}

export function RedirecionarEstudo() {
  const { id } = useParams()
  const [busca] = useSearchParams()
  const destino = id ?? busca.get('id')
  const idValido = destino && /^\d+$/.test(destino)
  return <Navigate to={idValido ? `/estudos-caso/${encodeURIComponent(destino)}` : '/estudos-caso'} replace />
}

export function RedirecionarEdicaoPlano() {
  const { id = '' } = useParams()
  return <Navigate to={`/planos-acao/${encodeURIComponent(id)}`} replace />
}

export function RedirecionarAdminContas() {
  return <Navigate to="/admin" replace />
}
