import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { AcessoNegadoPage } from '@/features/errors/acesso-negado-page'
import { ErroGlobalPage } from '@/features/errors/erro-global-page'
import { acessoNegado } from '@/shared/api/api-error'

export function RouteErrorBoundary() {
  const erro = useRouteError()

  return acessoNegado(erro) || (isRouteErrorResponse(erro) && erro.status === 403)
    ? <AcessoNegadoPage />
    : <ErroGlobalPage />
}
