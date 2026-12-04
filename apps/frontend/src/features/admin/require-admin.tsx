import { useQueryClient } from '@tanstack/react-query'
import { Navigate, Outlet } from 'react-router-dom'
import { sessaoQueryKey, type Identidade } from '@/features/auth/auth-api'

export function RequireAdmin() {
  const identidade = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  return identidade?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}
