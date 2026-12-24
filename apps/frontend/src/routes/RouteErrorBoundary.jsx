import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { AcessoNegadoPage } from '@/pages/errors/AcessoNegado'
import { ErroGlobalPage } from '@/pages/errors/ErroGlobal'
import { acessoNegado } from '@/services/apiError'
export function RouteErrorBoundary() {
  const erro = useRouteError()
  return acessoNegado(erro) || (isRouteErrorResponse(erro) && erro.status === 403) ? (
    <AcessoNegadoPage />
  ) : (
    <ErroGlobalPage />
  )
}
