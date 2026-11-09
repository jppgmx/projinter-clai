import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { criarLogout } from './auth-api'

export function LogoutButton() {
  const queryClient = useQueryClient()
  const [ocupado, setOcupado] = useState(false)
  const [sair] = useState(() => criarLogout(
    () => queryClient.clear(),
    (url) => window.location.replace(url),
  ))

  return (
    <button
      type="button"
      disabled={ocupado}
      className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-white/10 disabled:opacity-60"
      onClick={() => {
        setOcupado(true)
        void sair()
      }}
    >
      Sair
    </button>
  )
}
