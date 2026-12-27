import { ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
const CHAVE_MENU = 'clai.menu-recolhido'

function lerMenuRecolhido() {
  try {
    return localStorage.getItem(CHAVE_MENU) === '1'
  } catch {
    return false
  }
}
export function DashboardLayout() {
  const [recolhida, setRecolhida] = useState(lerMenuRecolhido)
  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_MENU, recolhida ? '1' : '0')
    } catch {
      // sem acesso ao armazenamento: a preferência só vale nesta sessão
    }
  }, [recolhida])
  return (
    <div
      className={`flex min-h-dvh flex-col bg-neutral-100 text-neutral-950 md:pl-(--sidebar-width) md:transition-[padding] md:duration-300 motion-reduce:transition-none ${
        recolhida ? 'md:[--sidebar-width:5rem]' : 'md:[--sidebar-width:18rem]'
      }`}
    >
      <Sidebar recolhida={recolhida} onAlternar={() => setRecolhida((valor) => !valor)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-7xl px-4 pb-5 text-xs leading-relaxed text-neutral-700 sm:px-6 lg:px-8">
          <p className="flex items-start gap-2 py-3">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            <span>
              Trate os dados dos estudantes com responsabilidade e compartilhe somente com a equipe
              responsável.
            </span>
          </p>
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-neutral-300 pt-3">
            <span>CLAI · Sistema de Acompanhamento Inclusivo</span>
            <span>Inclusão se constrói em conjunto.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}