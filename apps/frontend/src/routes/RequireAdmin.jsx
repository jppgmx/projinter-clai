import { Navigate, Outlet } from 'react-router-dom'
import { sessaoAtual } from '@/services/authFake'

/** Só deixa passar quem entrou como ADMIN; os demais voltam para o início. */
export function RequireAdmin() {
  return sessaoAtual()?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}
