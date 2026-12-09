import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { criarLogout } from '@/utils/auth'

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
      className="flex min-h-11 shrink-0 items-center gap-2 rounded-[6px] px-2.5 text-left text-[13px] font-semibold text-[#FF383C] hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE68A] disabled:cursor-wait md:min-h-8"
    >
      <LogOut aria-hidden="true" className="size-4 shrink-0" />
      <span>{ocupado ? 'Saindo…' : 'Sair'}</span>
    </button>
  )
}
