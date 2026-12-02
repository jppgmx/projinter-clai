import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { criarLogout } from './auth-api'

export function LogoutButton() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [ocupado, setOcupado] = useState(false)

  const executarLogout = useMemo(
    () =>
      criarLogout(
        () => queryClient.clear(),
        (url) => {
          setOcupado(false)
          void navigate(url, { replace: true })
        },
      ),
    [queryClient, navigate],
  )

  return (
    <button
      type="button"
      disabled={ocupado}
      onClick={() => {
        if (ocupado) return
        setOcupado(true)
        void executarLogout()
      }}
      className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold text-[#FCA5A5] hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] disabled:cursor-wait"
    >
      <LogOut aria-hidden="true" className="size-5 shrink-0" />
      <span>{ocupado ? 'Saindo…' : 'Sair'}</span>
    </button>
  )
}
