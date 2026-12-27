import { useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { sair } from '@/services/authService'
export function useSair() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const saindo = useRef(false)

  return async function executarSaida() {
    if (saindo.current) return
    saindo.current = true
    const confirmado = await sair()
    await navigate(confirmado ? '/login' : '/login?logout=incerto', { replace: true })
    queryClient.clear()
  }
}
