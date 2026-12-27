import { LogOut } from 'lucide-react'
import { useSair } from '@/hooks/useSair'
export function LogoutButton({ recolhida = false }){const sair = useSair()
  return (
    <button
      type="button"
      title={recolhida ? 'Sair' : undefined}
      onClick={() => void sair()}
      className={`clai-nav-item text-red-300 hover:bg-red-500/10 hover:text-red-200 ${
        recolhida ? 'justify-center px-0' : ''
      }`}
    >
      <LogOut aria-hidden="true" className="size-[1.125rem] shrink-0" />
      <span className={recolhida ? 'sr-only' : ''}>Sair</span>
    </button>
  )
}