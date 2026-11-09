import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { StateMessage } from '@/shared/components/state-message'
import { consultarSessao, sessaoQueryKey } from './auth-api'

export function RequireAuth() {
  const sessao = useQuery({
    queryKey: sessaoQueryKey,
    queryFn: consultarSessao,
    staleTime: Infinity,
    retry: false,
  })

  if (sessao.isPending) return <StateMessage kind="loading" message="Verificando sessão…" />
  if (sessao.isError) {
    if (sessao.error instanceof ApiError && sessao.error.status === 401) {
      return <Navigate to="/login" replace />
    }
    return (
      <main className="mx-auto max-w-md space-y-4 p-6">
        <StateMessage kind="error" message={sessao.error.message} />
        <button className="underline" type="button" onClick={() => void sessao.refetch()}>
          Tentar novamente
        </button>
      </main>
    )
  }
  return <Outlet />
}
