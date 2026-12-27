import { Navigate, Outlet } from 'react-router-dom'
import { useSessao } from '@/services/authService'

/** Só deixa passar quem entrou como ADMIN; os demais voltam para o início. */
export function RequireAdmin() {
  return useSessao()?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}
