import { isRouteErrorResponse, Navigate, useRouteError } from 'react-router-dom'
import { ErroGlobal } from '@/pages/ErroGlobal'
import { acessoNegado } from '@/utils/api-client'

export function RouteErrorBoundary() {
  const erro = useRouteError()

  return acessoNegado(erro) || (isRouteErrorResponse(erro) && erro.status === 403)
    ? <Navigate to="/403" replace />
    : <ErroGlobal />
}
