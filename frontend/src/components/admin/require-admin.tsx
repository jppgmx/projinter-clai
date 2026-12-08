import { Navigate, Outlet } from 'react-router-dom'
import { useSessao } from '@/utils/auth'

export function RequireAdmin() {
  return useSessao()?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/403" replace />
}
