import { ShieldCheck } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './sidebar'

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-100 text-neutral-950 md:[--sidebar-width:16rem] md:pl-(--sidebar-width)">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-7xl px-4 pb-5 text-xs leading-relaxed text-neutral-700 sm:px-6 lg:px-8">
          <p className="flex items-start gap-2 py-3">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            <span>
              Trate os dados dos estudantes com responsabilidade e compartilhe somente com a equipe responsável.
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
